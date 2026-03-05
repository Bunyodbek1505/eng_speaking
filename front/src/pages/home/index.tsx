import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Mic,
  Brain,
  Zap,
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { authStore } from '@/store/auth.store';
import { useMe } from '@/hooks/api/useMe';

const FEATURES = [
  {
    icon: Mic,
    title: 'Voice Practice',
    desc: 'Speak freely — browser handles audio, AI evaluates fluency.',
  },
  {
    icon: Brain,
    title: 'AI Tutor',
    desc: 'Your level-aware conversation partner: teacher, friend, or interviewer.',
  },
  {
    icon: Zap,
    title: 'Instant Feedback',
    desc: 'Gentle corrections and vocabulary hints after every reply.',
  },
];

const NAV_LINKS = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/lesson' },
  { label: 'Lessons', icon: BookOpen, path: '/lesson' },
  { label: 'Tutors', icon: Users, path: '/lesson' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const isLoggedIn = authStore.isAuthenticated();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { data: me } = useMe();

  const storedUser = authStore.getUser();
  const displayName = me?.name ?? storedUser?.name ?? 'User';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    authStore.clearAuth();
    navigate('/');
    // force page refresh to reset all state
    window.location.reload();
  };

  const handleStart = () => {
    if (isLoggedIn) {
      navigate('/lesson');
    } else {
      navigate('/login?redirect=/lesson');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      {/* ── Navbar ── */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
          {/* Logo — click → home */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 font-bold transition-opacity hover:opacity-80"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
              <span className="text-xs font-black">LA</span>
            </div>
            <span className="text-sm text-white">SpeakingAI</span>
          </button>

          {/* Nav links — only when logged in, hidden on mobile */}
          {isLoggedIn && (
            <nav className="hidden items-center gap-4 sm:flex">
              {NAV_LINKS.map(({ label, path }) => (
                <button
                  key={label}
                  onClick={() => navigate(path)}
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  {label}
                </button>
              ))}
            </nav>
          )}

          {/* Right */}
          <div className="ml-auto">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-800"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-slate-200">{displayName}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {dropdownOpen && (
                  <>
                    {/* backdrop */}
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                    <div className="absolute top-full right-0 z-20 mt-1.5 w-44 rounded-xl border border-slate-700 bg-slate-900 py-1 shadow-xl">
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate('/lesson');
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        <BookOpen className="h-4 w-4 text-blue-400" />
                        Go to Lesson
                      </button>
                      <div className="my-1 h-px bg-slate-800" />
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 transition-colors hover:bg-slate-800 hover:text-red-300"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="rounded-lg border border-slate-700 px-4 py-1.5 text-sm text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        {/* Badge */}
        <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
          AI-Powered English Speaking Practice
        </span>

        {/* Headline */}
        <h1 className="max-w-2xl text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Speak English
          <br />
          <span className="bg-linear-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            with Confidence
          </span>
        </h1>

        <p className="mt-5 max-w-lg text-base text-slate-400 sm:text-lg">
          Practice real conversations with an AI tutor tailored to your level — A1 to C2. No
          judgment, just progress.
        </p>

        {/* CTA */}
        <button
          onClick={handleStart}
          className="mt-9 flex items-center gap-2.5 rounded-xl bg-blue-600 px-8 py-3.5 text-base font-bold shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-500 hover:shadow-blue-500/40 active:scale-95"
        >
          Start Lesson
          <Play className="h-4 w-4" />
        </button>

        <p className="mt-3 text-xs text-slate-500">No credit card required · Free to start</p>
      </main>

      {/* ── Feature cards ── */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20">
                <Icon className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="mb-1 text-sm font-semibold text-white">{title}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} SpeakingAI — English Speaking Practice
      </footer>
    </div>
  );
}
