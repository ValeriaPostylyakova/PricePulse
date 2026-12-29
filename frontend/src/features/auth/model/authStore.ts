import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Session } from './authTypes';

interface AuthState {
    accessToken: string | null;
    session: Session;
    isInitializing: boolean;
    setAccessToken: (token: string | null) => void;
    setAuth: (accessToken: string | null, session: Session) => void;
    clearAuth: () => void;
    finishInitializing: () => void;
}

export const useAuthStore = create<AuthState>()(
    devtools(
        (set) => ({
            accessToken: null,
            session: null,
            isInitializing: true,
            setAccessToken: (token) => set({ accessToken: token }, false, 'auth/setAccessToken'),
            setAuth: (accessToken, session) =>
                set({ accessToken, session, isInitializing: false }, false, 'auth/setAuth'),
            clearAuth: () =>
                set(
                    { accessToken: null, session: null, isInitializing: false },
                    false,
                    'auth/clearAuth',
                ),

            finishInitializing: () =>
                set({ isInitializing: false }, false, 'auth/finishInitializing'),
        }),
        { name: 'AuthStore' },
    ),
);
