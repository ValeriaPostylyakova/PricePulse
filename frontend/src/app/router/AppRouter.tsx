import { createBrowserRouter, Navigate } from 'react-router';

import { AuthGuard } from '../../features/auth';
import { LoginPage, NotFoundPage } from '../../pages';
import { AuthLayout, MainLayout } from '../../widgets';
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
                    // {
                    //     path: 'dashboard',
                    //     element: <DashboardPage />,
                    // },
                    // {
                    //     path: 'alerts',
                    //     element: <AlertsPage />,
                    // },
                    // {
                    //     path: 'insights',
                    //     element: <InsightsPage />,
                    // },
                    // {
                    //     path: 'collections',
                    //     element: <CollectionsPage />,
                    // },

                    // {
                    //     path: 'settings',
                    //     element: <SettingsPage />,
                    // },
                ],
            },
        ],
    },
    {
        path: '*',
        element: <NotFoundPage />,
    },
]);
