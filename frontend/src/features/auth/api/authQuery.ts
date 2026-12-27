import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../model/authStore';
import { authApi } from './authApi';

export const AUTH_KEYS = {
    me: ['me'] as const,
};

export function useMe() {
    const access_token = useAuthStore((s) => s.accessToken);

    return useQuery({
        queryKey: AUTH_KEYS.me,
        queryFn: authApi.getMe,
        enabled: Boolean(access_token),
        retry: false,
        staleTime: 1000 * 60 * 10,
    });
}

export function useLogin() {
    const setAuth = useAuthStore((s) => s.setAuth);

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: (data, variables) => {
            setAuth(data.access_token, { email: variables.username, samples: false });
        },
    });
}

export function useRegister() {
    const setAuth = useAuthStore((s) => s.setAuth);

    return useMutation({
        mutationFn: authApi.register,
        onSuccess: (data, variables) => {
            setAuth(data.access_token, { email: variables.email, samples: false });
        },
    });
}

export function useLogout() {
    const setAuth = useAuthStore((s) => s.setAuth);

    return useMutation({
        mutationFn: authApi.logout,
        onSettled: () => {
            setAuth(null, null);
        },
    });
}

export function useRefresh() {
    const setAccessToken = useAuthStore((s) => s.setAccessToken);
    const finishInitializing = useAuthStore((s) => s.finishInitializing);
    const clearAuth = useAuthStore((s) => s.clearAuth);

    return useMutation({
        mutationFn: authApi.refresh,
        onSuccess: (data) => {
            setAccessToken(data.access_token);
            finishInitializing();
        },
        onError: () => {
            clearAuth();
        },
    });
}
