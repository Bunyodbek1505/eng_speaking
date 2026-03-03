import { useMe } from '@/hooks/api/useMe';
import { InlineLoader } from '@/components/InlineLoader';

export default function DashboardPage() {
  const { data: user, isLoading } = useMe();

  if (isLoading) return <InlineLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back{user?.name ? `, ${user.name}` : ''}!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-medium text-gray-500">Card {i}</h3>
            <p className="mt-2 text-2xl font-bold text-gray-900">—</p>
          </div>
        ))}
      </div>
    </div>
  );
}
