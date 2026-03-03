import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { FullPageLoader } from '@/components/FullPageLoader';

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
  // Auth routes (login, register, etc.)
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

  // Redirect root to lesson
  {
    index: true,
    element: <Navigate to="/lesson" replace />,
  },

  // Lesson — full-screen page (no sidebar layout)
  {
    path: '/lesson',
    element: wrap(LessonPage),
    errorElement: <ErrorPage />,
  },

  // 404
  {
    path: '*',
    element: wrap(NotFoundPage),
  },
];
