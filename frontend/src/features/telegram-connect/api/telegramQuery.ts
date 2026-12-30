import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AUTH_KEYS } from '../../auth/api/authQuery';
import { telegramApi } from '../api/telegramApi';
import { useTelegramStore } from '../model/useTelegramStore';

export const TELEGRAM_KEYS = {
    status: ['auth/telegram-status'],
};

export const useConnectTelegram = () => {
    const setPending = useTelegramStore((s) => s.setPending);

    return useMutation({
        mutationFn: telegramApi.connect,
        onSuccess: ({ url, expires_in }) => {
            setPending(url, expires_in);
            window.open(url, '_blank', 'noopener,noreferrer');
        },
    });
};

export const useDisconnectTelegram = () => {
    const reset = useTelegramStore((s) => s.reset);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: telegramApi.disconnect,
        onSuccess: () => {
            reset();
            queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
        },
    });
};

export const useTelegramStatusPoll = () => {
    const status = useTelegramStore((s) => s.status);
    const expiresAt = useTelegramStore((s) => s.expiresAt);
    const confirmConnected = useTelegramStore((s) => s.confirmConnected);
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: TELEGRAM_KEYS.status,
        queryFn: async () => {
            const data = await telegramApi.getStatus();
            if (data.is_linked) {
                confirmConnected();
                queryClient.invalidateQueries({ queryKey: ['me'] });
            }
            return data;
        },
        enabled: status === 'pending' && Date.now() < expiresAt,
        refetchInterval: 3000,
    });
};
