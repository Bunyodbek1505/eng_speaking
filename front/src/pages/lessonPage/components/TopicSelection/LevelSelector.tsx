import { BarChart2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LEVELS } from '../../constants/lesson';

interface LevelSelectorProps {
  selectedLevel: string;
  onLevelChange: (level: string) => void;
}

export function LevelSelector({ selectedLevel, onLevelChange }: LevelSelectorProps) {
  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-500/20">
            <BarChart2 className="h-4 w-4 text-blue-400" />
          </div>
          <h3 className="text-base font-semibold text-white">Select Your Level</h3>
        </div>
        <span className="text-xs font-medium tracking-widest text-slate-500 uppercase">
          Step 1 of 3
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {LEVELS.map((level) => {
          const isSelected = selectedLevel === level.code;
          return (
            <button
              key={level.code}
              onClick={() => onLevelChange(level.code)}
              className={cn(
                'relative rounded-xl border p-4 text-left transition-all',
                isSelected
                  ? 'border-blue-500 bg-slate-800'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800',
              )}
            >
              {isSelected && (
                <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500">
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                </span>
              )}
              <div
                className={cn(
                  'mb-1 text-xl font-bold',
                  isSelected ? 'text-blue-400' : 'text-white',
                )}
              >
                {level.code}
              </div>
              <div className="mb-1 text-sm font-semibold text-white">{level.label}</div>
              <div className="text-xs leading-tight text-slate-400">{level.description}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
