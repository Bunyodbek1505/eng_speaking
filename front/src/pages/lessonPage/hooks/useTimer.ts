import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTimerOptions {
  initialSeconds: number;
  autoStart?: boolean;
}

interface UseTimerReturn {
  seconds: number;
  isPaused: boolean;
  isRunning: boolean;
  formatted: string;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  reset: (newSeconds?: number) => void;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

export function useTimer({ initialSeconds, autoStart = true }: UseTimerOptions): UseTimerReturn {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isPaused, setIsPaused] = useState(!autoStart);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isPaused && seconds > 0) {
      timerRef.current = setInterval(() => {
        setSeconds((s) => Math.max(0, s - 1));
      }, 1_000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, seconds]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);
  const toggle = useCallback(() => setIsPaused((v) => !v), []);
  const reset = useCallback(
    (newSeconds?: number) => setSeconds(newSeconds ?? initialSeconds),
    [initialSeconds],
  );

  return {
    seconds,
    isPaused,
    isRunning: !isPaused && seconds > 0,
    formatted: formatTime(seconds),
    pause,
    resume,
    toggle,
    reset,
  };
}
