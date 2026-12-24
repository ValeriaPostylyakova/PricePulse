import { Navigate, Outlet } from 'react-router';
import { ROUTES } from '../../../app/router/routes';
import { EntryScreenHeader, EntryScreenRight, useAuthStore } from '../../../features/auth';

export default function AuthLayout() {
    const accessToken = useAuthStore((s) => s.accessToken);

    if (accessToken) {
        return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return (
        <main lang="ru" className="min-h-dvh bg-[#090909] text-[#f6f3fa]">
            <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col px-5 pt-5 pb-5 sm:px-8">
                <EntryScreenHeader />

                <div className="grid flex-1 items-center gap-5 lg:grid-cols-[1fr_1.1fr]">
                    <Outlet />

                    <EntryScreenRight />
                </div>
            </div>
        </main>
    );
}
