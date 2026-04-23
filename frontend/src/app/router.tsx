'use client';

import { AdminHomePage } from '@/_pages/admin';
import { HomePage } from '@/_pages/home';
import { LoginPage } from '@/_pages/login';
import { RegisterPage } from '@/_pages/register';
import { decodePayload } from '@/features/auth/lib/utils';
import { useAuthStore } from '@/features/auth/model/auth.store';
import { LOCAL_STORAGE_KEYS } from '@/shared/config';
import { Spinner } from '@/shared/ui/spinner';
import { ThemeProvider } from '@/shared/ui/theme-provider';
import { Toaster } from '@/shared/ui/sonner';
import { TooltipProvider } from '@/shared/ui/tooltip';
import { AppHeader } from '@/widgets/app-header';
import { AppSidebar } from '@/widgets/app-sidebar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useMemo } from 'react';
import {
  Navigate,
  Outlet,
  createBrowserRouter,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { SidebarInset, SidebarProvider } from '@/shared/ui/sidebar';
import { getMe } from '@/entities/user/api/get-me.api';

function hasToken() {
  return Boolean(localStorage.getItem(LOCAL_STORAGE_KEYS.ACCESS_TOKEN));
}

function AppProviders() {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: false,
          },
        },
      }),
    []
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Outlet />
        </TooltipProvider>
        <Toaster />
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

function ProtectedLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore(s => s.setUser);
  const reset = useAuthStore(s => s.reset);

  const token = hasToken();

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
      return;
    }

    let mounted = true;
    getMe()
      .then(user => {
        if (mounted) {
          setUser(user);
        }
      })
      .catch(() => {
        if (mounted) {
          reset();
          localStorage.removeItem(LOCAL_STORAGE_KEYS.ACCESS_TOKEN);
          navigate('/login', { replace: true });
        }
      });

    return () => {
      mounted = false;
    };
  }, [location.pathname, navigate, reset, setUser, token]);

  if (!token) {
    return <Spinner />;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className='@container/main flex flex-1 flex-col gap-10 p-6'>
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function PublicRoute() {
  const token = localStorage.getItem(LOCAL_STORAGE_KEYS.ACCESS_TOKEN);
  if (!token) {
    return <Outlet />;
  }

  const payload = decodePayload(token);
  if (payload?.role === 'admin' || payload?.role === 'user') {
    return <Navigate to='/admin' replace />;
  }

  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <AppProviders />,
    children: [
      {
        element: <PublicRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        path: '/',
        element: <HomePage />,
      },
      {
        element: <ProtectedLayout />,
        children: [{ path: '/admin', element: <AdminHomePage /> }],
      },
      { path: '*', element: <Navigate to='/' replace /> },
    ],
  },
]);
