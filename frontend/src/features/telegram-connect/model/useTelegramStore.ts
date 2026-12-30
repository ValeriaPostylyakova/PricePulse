import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface TelegramState {
    status: 'off' | 'pending' | 'connected';
    connectUrl: string | null;
    expiresAt: number;

    initStatus: (isConnected: boolean) => void;
    setPending: (url: string, expiresInSeconds: number) => void;
    confirmConnected: () => void;
    reset: () => void;
}

export const useTelegramStore = create<TelegramState>()(
    devtools(
        (set) => ({
            status: 'off',
            connectUrl: null,
            expiresAt: 0,

            initStatus: (isConnected) =>
                set(
                    (state) => ({
                        status: isConnected
                            ? 'connected'
                            : state.status === 'pending'
                              ? 'pending'
                              : 'off',
                    }),
                    false,
                    'telegram/initStatus',
                ),

            setPending: (url, expiresInSeconds) =>
                set(
                    {
                        status: 'pending',
                        connectUrl: url,
                        expiresAt: Date.now() + expiresInSeconds * 1000,
                    },
                    false,
                    'telegram/setPending',
                ),

            confirmConnected: () =>
                set(
                    { status: 'connected', connectUrl: null, expiresAt: 0 },
                    false,
                    'telegram/confirmConnected',
                ),

            reset: () =>
                set({ status: 'off', connectUrl: null, expiresAt: 0 }, false, 'telegram/reset'),
        }),
        {
            name: 'TelegramStore',
        },
    ),
);
