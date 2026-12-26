import ReactDOM from 'react-dom/client';

import './index.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { RouterProvider } from 'react-router';
import { AuthInitializer } from './app/providers/AuthInitializer';
import { queryClient } from './app/providers/QueryProvider';
import { router } from './app/router/AppRouter';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
        <AuthInitializer>
            <RouterProvider router={router} />
            <ReactQueryDevtools initialIsOpen={false} />
        </AuthInitializer>
    </QueryClientProvider>,
);
