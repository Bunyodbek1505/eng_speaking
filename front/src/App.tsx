import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/providers/AppProviders';
import { FullPageLoader } from '@/components/FullPageLoader';
import { router } from '@/app/router';

function App() {
  return (
    <AppProviders>
      <Suspense fallback={<FullPageLoader />}>
        <RouterProvider router={router} />
      </Suspense>
    </AppProviders>
  );
}

export default App;
