import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type DemoSession = { email: string; samples: boolean };
interface AuthState {
    accessToken: string | null;
    setAccessToken: (token: string | null) => void;

    session: DemoSession | null;
    setSession: (session: DemoSession | null) => void;
}

export const useAuthStore = create<AuthState>()(
    devtools(
        (set) => ({
            accessToken: null,
            setAccessToken: (token) => set({ accessToken: token }, false, 'auth/setAccessToken'),
            session: null,
            setSession: (session) => set({ session }, false, 'auth/setSession'),
        }),
        { name: 'AuthStore' },
    ),
);
