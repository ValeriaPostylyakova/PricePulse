import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { UserSession } from '../model';
import { useAuthStore } from '../model/authStore';
import { authApi } from './authApi';

export const AUTH_KEYS = {
    me: ['auth/me'] as const,
};

export function useMe() {
    const accessToken = useAuthStore((s) => s.accessToken);
    const setAuth = useAuthStore((s) => s.setAuth);

    const query = useQuery({
        queryKey: AUTH_KEYS.me,
        queryFn: authApi.getMe,
        enabled: Boolean(accessToken),
        retry: false,
        staleTime: 1000 * 60 * 10,
    });

    useEffect(() => {
        if (query.data && accessToken) {
            const user: UserSession = {
                type: 'user',
                id: query.data.id,
                email: query.data.email,
                telegramChatId: query.data.telegram_chat_id,
            };

            setAuth(accessToken, user);
        }
    }, [query.data, accessToken, setAuth]);

    return query;
}

export function useLogin() {
    const setAuth = useAuthStore((s) => s.setAuth);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: async (data) => {
            setAuth(data.access_token, null);
            await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}

export function useRegister() {
    const setAuth = useAuthStore((s) => s.setAuth);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.register,
        onSuccess: async (data) => {
            setAuth(data.access_token, null);
            await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}

export function useLogout() {
    const setAuth = useAuthStore((s) => s.setAuth);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.logout,
        onSettled: () => {
            setAuth(null, null);
            queryClient.removeQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}

export function useRefresh() {
    const setAccessToken = useAuthStore((s) => s.setAccessToken);
    const finishInitializing = useAuthStore((s) => s.finishInitializing);
    const clearAuth = useAuthStore((s) => s.clearAuth);

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.refresh,
        onSuccess: (data) => {
            setAccessToken(data.access_token);
            finishInitializing();
        },
        onError: () => {
            clearAuth();
            queryClient.removeQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}
