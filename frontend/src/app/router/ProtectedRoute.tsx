import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '../../features/auth';
import { ROUTES } from './routes';

export function ProtectedRoute() {
    const accessToken = useAuthStore((s) => s.accessToken);
    const isInitializing = useAuthStore((s) => s.isInitializing);
    const session = useAuthStore((s) => s.session);

    const isAuthenticated = Boolean(accessToken || session?.type === 'demo');

    if (isInitializing) {
        return null;
    }

    if (!isAuthenticated) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    return <Outlet />;
}

export function PublicOnlyRoute() {
    const accessToken = useAuthStore((s) => s.accessToken);
    const isInitializing = useAuthStore((s) => s.isInitializing);

    if (isInitializing) {
        return null;
    }

    if (accessToken) {
        return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return <Outlet />;
}
