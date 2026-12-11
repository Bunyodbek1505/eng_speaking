import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import { FullPageLoader } from '@/components/FullPageLoader';
import { Navigate } from 'react-router-dom';

const HomePage = lazy(() => import('@/pages/home'));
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

  { path: '/login', element: <Navigate to='/lesson' replace /> },

  // Guest lesson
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
