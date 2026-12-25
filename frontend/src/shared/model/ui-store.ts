import { create } from 'zustand';

interface UIStore {
    mobileNav: boolean;
    setMobileNav: (value: boolean | ((prev: boolean) => boolean)) => void;
}

export const useUIStore = create<UIStore>((set) => ({
    mobileNav: false,
    setMobileNav: (value) =>
        set((state) => ({
            mobileNav: typeof value === 'function' ? value(state.mobileNav) : value,
        })),
}));
