import { createBrowserRouter } from 'react-router';

import { LoginPage, NotFoundPage, SettingsPage } from '../../pages';
import type { View } from '../../shared/constants';
import { AuthLayout, MainLayout } from '../../widgets';
import App from '../App';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import { ROUTES } from './routes';

export interface RouteHandle {
    view?: View;
}

export const router = createBrowserRouter([
    {
        element: <PublicOnlyRoute />,
        children: [
            {
                path: ROUTES.LOGIN,
                element: <AuthLayout />,
                children: [
                    {
                        path: '',
                        element: <LoginPage />,
                    },
                ],
            },
        ],
    },
    {
        path: '/',
        element: <ProtectedRoute />,
        children: [
            {
                path: '',
                element: <MainLayout />,
                children: [
                    {
                        path: 'dashboard',
                        element: <App />,
                        handle: { view: 'Dashboard' } satisfies RouteHandle,
                    },
                    {
                        path: 'settings',
                        element: <SettingsPage />,
                        handle: { view: 'Settings' } satisfies RouteHandle,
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
