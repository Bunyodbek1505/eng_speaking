import { Keyboard, LogOut, Mic, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomControlsProps {
  isListening: boolean;
  isPaused: boolean;
  timeLeft: string;
  onMicToggle: () => void;
  onPauseToggle: () => void;
  onHelpToggle: () => void;
  onEndLesson: () => void;
}

export function BottomControls({
  isListening,
  isPaused,
  timeLeft,
  onMicToggle,
  onPauseToggle,
  onEndLesson,
}: BottomControlsProps) {
  return (
    <div className="flex w-full shrink-0 items-center justify-center bg-slate-950 px-6 py-4">
      {/* Single pill container */}
      <div className="flex items-center gap-1 rounded-2xl border border-slate-700/60 bg-slate-900 px-6 py-2.5">
        {/* Session timer */}
        <div className="flex flex-col pr-3">
          <span className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Session
          </span>
          <span className="text-xl font-bold tracking-wide text-blue-400">{timeLeft}</span>
        </div>

        {/* Pause/Play */}
        <button
          onClick={onPauseToggle}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>

        {/* Small mic */}
        <button
          onClick={onMicToggle}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <Mic className="h-4 w-4" />
        </button>

        {/* Large center mic */}
        <button
          onClick={onMicToggle}
          className={cn(
            'relative mx-1 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full transition-all',
            isListening
              ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.65)]'
              : 'bg-blue-600 text-white hover:bg-blue-500',
          )}
        >
          {isListening && (
            <span className="absolute inset-0 animate-ping rounded-full bg-blue-400/30" />
          )}
          <Mic className="relative z-10 h-5 w-5" />
        </button>

        {/* Keyboard */}
        <button className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-800 hover:text-white">
          <Keyboard className="h-4 w-4" />
        </button>

        {/* Divider */}
        <div className="mx-2 h-6 w-px bg-slate-700" />

        {/* End Lesson */}
        <button
          onClick={onEndLesson}
          className="flex items-center gap-1.5 rounded-xl border border-red-900/50 bg-red-950/40 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:border-red-700/60 hover:bg-red-900/40 hover:text-red-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>End Lesson</span>
        </button>
      </div>
    </div>
  );
}
