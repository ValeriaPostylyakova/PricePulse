import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/use-auth-store';

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const BASE_URL = 'http://localhost:8000/api/v1';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh'];

export const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

function extractErrorMessage(error: unknown): string {
    if (isAxiosError(error)) {
        const data = error.response?.data;

        if (typeof data?.detail === 'string') return data.detail;
        if (Array.isArray(data?.detail)) {
            return data.detail[0]?.msg || 'Ошибка валидации данных';
        }
        if (typeof data?.message === 'string') return data.message;
        if (!error.response) return 'Нет соединения с сервером';
    }

    return error instanceof Error ? error.message : 'Произошла непредвиденная ошибка';
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as CustomAxiosRequestConfig | undefined;

        const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) =>
            originalRequest?.url?.includes(endpoint),
        );

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !isAuthEndpoint
        ) {
            originalRequest._retry = true;

            try {
                const { data } = await axios.post<{ access_token: string }>(
                    `${BASE_URL}/auth/refresh`,
                    {},
                    { withCredentials: true },
                );

                useAuthStore.getState().setAccessToken(data.access_token);

                originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
                return api(originalRequest);
            } catch (refreshError) {
                useAuthStore.getState().setAccessToken(null);
                return Promise.reject(new Error(extractErrorMessage(refreshError)));
            }
        }

        return Promise.reject(new Error(extractErrorMessage(error)));
    },
);
