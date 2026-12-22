import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface AuthState {
    accessToken: string | null;
    setAccessToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
    devtools(
        (set) => ({
            accessToken: null,
            setAccessToken: (token) => set({ accessToken: token }, false, 'auth/setAccessToken'), // 3-й аргумент — имя экшена в девтулзах
        }),
        { name: 'AuthStore' },
    ),
);
