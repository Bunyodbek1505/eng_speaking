export function DashboardSection() {
  return (
    <div className="flex h-full flex-col bg-slate-950 text-white">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Welcome back! Here's a summary of your progress.
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Lessons Completed', value: '—' },
            { label: 'Total Practice Time', value: '—' },
            { label: 'Current Level', value: '—' },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm"
            >
              <h3 className="text-sm font-medium text-slate-400">{card.label}</h3>
              <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
