import { createBrowserRouter, Navigate } from 'react-router';

import { AuthGuard } from '../../features/auth';
import { DashboardPage, LoginPage, NotFoundPage } from '../../pages';
import { AuthLayout, MainLayout } from '../../shared/widgets';
import { ROUTES } from './routes';

export const router = createBrowserRouter([
    {
        path: '/login',
        element: <AuthLayout />,
        children: [
            {
                path: '',
                element: <LoginPage />,
            },
        ],
    },
    {
        element: <AuthGuard />,
        children: [
            {
                element: <MainLayout />,
                children: [
                    {
                        path: '/',
                        element: <Navigate to={ROUTES.DASHBOARD} replace />,
                    },
                    {
                        path: 'dashboard',
                        element: <DashboardPage />,
                    },
                ],
            },
        ],
    },
    {
        path: '*',
        element: <NotFoundPage />,
    },
]);
