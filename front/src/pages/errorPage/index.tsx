import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function ErrorPage() {
  const error = useRouteError();

  let title = 'Unexpected error';
  let description = 'Something went wrong. Please try again later.';

  if (isRouteErrorResponse(error)) {
    title = `${error.status} — ${error.statusText}`;
    description = error.data?.message ?? description;
  } else if (error instanceof Error) {
    description = error.message;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="rounded-full bg-red-100 p-4">
        <svg
          className="h-8 w-8 text-red-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="max-w-md text-sm text-gray-500">{description}</p>
      <div className="mt-2 flex gap-3">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Refresh
        </Button>
        <Button asChild>
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
