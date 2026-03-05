import { Outlet, useNavigate } from 'react-router-dom';

export function AuthLayout() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      {/* Header with clickable logo */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 font-bold transition-opacity hover:opacity-80"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
              <span className="text-xs font-black text-white">SA</span>
            </div>
            <span className="text-sm font-bold text-white">SpeakingAI</span>
          </button>
        </div>
      </header>

      {/* Card */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
