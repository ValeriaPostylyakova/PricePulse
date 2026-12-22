import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/use-auth-store';

export const AUTH_KEYS = {
    me: ['me'] as const,
};

export function useMe() {
    return useQuery({
        queryKey: AUTH_KEYS.me,
        queryFn: authApi.getMe,
        retry: false,
        staleTime: 1000 * 60 * 10,
    });
}

export function useLogin() {
    const queryClient = useQueryClient();
    const setAccessToken = useAuthStore((s) => s.setAccessToken);

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: (data) => {
            setAccessToken(data.access_token);
            queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}

export function useRegister() {
    const queryClient = useQueryClient();
    const setAccessToken = useAuthStore((s) => s.setAccessToken);

    return useMutation({
        mutationFn: authApi.register,
        onSuccess: (data) => {
            setAccessToken(data.access_token);
            queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
        },
    });
}

export function useLogout() {
    const queryClient = useQueryClient();
    const setAccessToken = useAuthStore((s) => s.setAccessToken);

    return useMutation({
        mutationFn: authApi.logout,
        onSuccess: () => {
            setAccessToken(null);
            queryClient.setQueryData(AUTH_KEYS.me, null);
            queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
        },
    });
}
