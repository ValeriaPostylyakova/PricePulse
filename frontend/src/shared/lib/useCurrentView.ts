import { useMatches } from 'react-router';
import type { View } from '../constants';

interface RouteHandle {
    view?: View;
}

export function useCurrentView(): View | null {
    const matches = useMatches();
    const match = [...matches].reverse().find((m) => (m.handle as RouteHandle | undefined)?.view);

    return (match?.handle as RouteHandle | undefined)?.view ?? null;
}
