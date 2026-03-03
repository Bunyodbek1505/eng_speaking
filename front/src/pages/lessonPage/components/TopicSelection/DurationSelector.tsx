import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DURATIONS } from '../../constants/lesson';

interface DurationSelectorProps {
  duration: number;
  onDurationChange: (duration: number) => void;
}

export function DurationSelector({ duration, onDurationChange }: DurationSelectorProps) {
  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-500/20">
            <Clock className="h-4 w-4 text-orange-400" />
          </div>
          <h3 className="text-base font-semibold text-white">Lesson Duration</h3>
        </div>
        <span className="text-xs font-medium tracking-widest text-slate-500 uppercase">
          Step 2 of 3
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {DURATIONS.map((min) => (
          <button
            key={min}
            onClick={() => onDurationChange(min)}
            className={cn(
              'rounded-full border px-5 py-1.5 text-sm font-medium transition-all',
              duration === min
                ? 'border-blue-500 bg-blue-500 text-white'
                : 'border-slate-600 bg-transparent text-slate-300 hover:border-slate-500 hover:text-white',
            )}
          >
            {min} min
          </button>
        ))}
      </div>
    </div>
  );
}
