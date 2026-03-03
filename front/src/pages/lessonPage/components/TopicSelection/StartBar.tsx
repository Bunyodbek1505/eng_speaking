import { Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LEVELS } from '../../constants/lesson';

interface StartBarProps {
  activeTopic: string;
  selectedLevel: string;
  duration: number;
  onStart: () => void;
  onCancel?: () => void;
}

export function StartBar({
  activeTopic,
  selectedLevel,
  duration,
  onStart,
  onCancel,
}: StartBarProps) {
  const level = LEVELS.find((l) => l.code === selectedLevel);

  return (
    <div className="sticky bottom-0 border-t border-slate-700/60 bg-slate-900/95 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Session summary */}
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-widest text-slate-500 uppercase">
              Session Summary
            </span>
            {level && (
              <span className="rounded-full border border-blue-500/30 bg-blue-600/20 px-2.5 py-0.5 text-xs font-semibold text-blue-400">
                {level.label} {level.code}
              </span>
            )}
            <span className="rounded-full bg-slate-700/60 px-2.5 py-0.5 text-xs font-medium text-slate-300">
              {duration} Minutes
            </span>
            <span className={cn('text-xs', activeTopic ? 'text-slate-300' : 'text-slate-500')}>
              {activeTopic ? activeTopic : 'Topic pending...'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {onCancel && (
              <button
                onClick={onCancel}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white"
              >
                Cancel
              </button>
            )}
            <button
              onClick={onStart}
              disabled={!activeTopic}
              className={cn(
                'flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold transition-all',
                activeTopic
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500'
                  : 'cursor-not-allowed bg-slate-700 text-slate-500',
              )}
            >
              Start Lesson
              <Play className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
