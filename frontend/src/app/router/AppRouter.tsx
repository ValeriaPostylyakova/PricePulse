import { createBrowserRouter } from 'react-router';

import { LoginPage, NotFoundPage } from '../../pages';
import { AuthLayout, MainLayout } from '../../widgets';
import App from '../App';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import { ROUTES } from './routes';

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
