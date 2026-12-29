import { useEffect, useRef, type ReactNode } from 'react';
import { useAuthStore, useRefresh } from '../../features/auth';

interface AuthInitializerProps {
    children: ReactNode;
}

export function AuthInitializer({ children }: AuthInitializerProps) {
    const session = useAuthStore((s) => s.session);
    const finishInitializing = useAuthStore((s) => s.finishInitializing);

    const { mutate: refresh } = useRefresh();

    const startedRef = useRef(false);

    useEffect(() => {
        if (startedRef.current) return;
        startedRef.current = true;

        if (!session) {
            finishInitializing();
            return;
        }

        refresh();
    }, [finishInitializing, refresh]);

    return <>{children}</>;
}
