import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { FullPageLoader } from '@/components/FullPageLoader';
import { ProtectedRoute } from './ProtectedRoute';

const HomePage = lazy(() => import('@/pages/home'));
const LoginPage = lazy(() => import('@/pages/login'));
const LessonPage = lazy(() => import('@/pages/lessonPage'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));
const ErrorPage = lazy(() => import('@/pages/errorPage'));

const wrap = (Component: React.ComponentType) => (
  <Suspense fallback={<FullPageLoader />}>
    <Component />
  </Suspense>
);

export const routes: RouteObject[] = [
  // Public home
  {
    index: true,
    element: wrap(HomePage),
  },

  // Auth routes
  {
    element: <AuthLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/login',
        element: wrap(LoginPage),
      },
    ],
  },

  // Lesson — protected
  {
    path: '/lesson',
    element: <ProtectedRoute>{wrap(LessonPage)}</ProtectedRoute>,
    errorElement: <ErrorPage />,
  },

  // 404
  {
    path: '*',
    element: wrap(NotFoundPage),
  },
];
