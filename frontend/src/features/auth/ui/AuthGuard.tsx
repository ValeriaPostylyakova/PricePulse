import { Navigate, Outlet, useLocation } from 'react-router';
import { ROUTES } from '../../../app/router/routes';
import { useMe } from '../api/authQuery';
import { useAuthStore } from '../model/authStore';

interface AuthGuardProps {
    redirectTo?: string;
}

export const AuthGuard = ({ redirectTo = ROUTES.LOGIN }: AuthGuardProps) => {
    const location = useLocation();
    const accessToken = useAuthStore((state) => state.accessToken);

    const { data: user, isLoading, isError } = useMe();

    if (!accessToken) {
        return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <span className="text-sm text-gray-500">Загрузка профиля...</span>
            </div>
        );
    }

    if (isError || !user) {
        return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }

    return <Outlet />;
};
