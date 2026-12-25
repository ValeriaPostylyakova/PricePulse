import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '../../features/auth';
import { ROUTES } from './routes';

export function ProtectedRoute() {
    const session = useAuthStore((s) => s.session);

    if (!session) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    return <Outlet />;
}

export function PublicOnlyRoute() {
    const session = useAuthStore((s) => s.session);

    if (session) {
        return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return <Outlet />;
}
