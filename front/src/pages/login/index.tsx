import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authStore } from '@/store/auth.store';
import type { ApiError } from '@/types/api';
import { useLogin, useRegister } from './api/login';
import { Eye, EyeOff } from 'lucide-react';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  // Already logged in → go to lesson
  useEffect(() => {
    if (authStore.isAuthenticated()) {
      navigate('/lesson', { replace: true });
    }
  }, [navigate]);

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  // Detect 401: wrong credentials
  const loginErr = loginMutation.error as ApiError | null;
  const loginErrStatus = loginErr?.status;
  const loginErrMsg = loginErr?.message ?? null;

  // Detect 409: email already taken on register
  const registerErr = registerMutation.error as ApiError | null;
  const registerErrMsg =
    registerErr?.status === 409
      ? "Bu email allaqachon ro'yxatdan o'tgan. Iltimos, kiring."
      : (registerErr?.message ?? null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      loginMutation.reset();
      loginMutation.mutate({ email, password });
    } else {
      registerMutation.reset();
      registerMutation.mutate({ name, email, password });
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setName('');
    loginMutation.reset();
    registerMutation.reset();
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {mode === 'login'
            ? 'Sign in to continue your Speaking practice'
            : 'Start your Lenguage speaking journey'}
        </p>
      </div>

      {/* Mode tabs */}
      <div className="flex rounded-xl border border-slate-700 bg-slate-800/50 p-1">
        {(['login', 'register'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === m ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {m === 'login' ? 'Sign in' : 'Register'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name — register only */}
        {mode === 'register' && (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-300">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder-slate-500 transition outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Alex Johnson"
            />
          </div>
        )}

        {/* Email */}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder-slate-500 transition outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="you@example.com"
          />
        </div>

        {/* Password */}
        <div className="relative">
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-300">
            Password
          </label>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 pr-10 text-sm text-white placeholder-slate-500 transition outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="••••••••"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-9 right-3 flex h-6 w-6 items-center justify-center text-slate-400 hover:text-white focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>

        {/* 401: wrong credentials */}
        {mode === 'login' && loginErrStatus === 401 && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-3 text-sm">
            <p className="font-medium text-red-300">Email yoki parol noto'g'ri.</p>
            <p className="mt-0.5 text-red-400/70">
              Akkauntingiz yo'qmi?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="font-semibold text-red-300 underline underline-offset-2 hover:text-white"
              >
                Ro'yxatdan o'tish →
              </button>
            </p>
          </div>
        )}

        {/* Login errors (non-401) */}
        {mode === 'login' && loginMutation.isError && loginErrStatus !== 401 && (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {loginErrMsg ?? "Xatolik yuz berdi. Qayta urinib ko'ring."}
          </p>
        )}

        {/* Register errors */}
        {mode === 'register' && registerMutation.isError && (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {registerErrMsg ?? 'Registration failed. Try again.'}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
    </div>
  );
}
