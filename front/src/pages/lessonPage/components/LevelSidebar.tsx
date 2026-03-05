import { Check, ChevronDown, Globe, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LEVELS } from '../constants/lesson';

interface LevelSidebarProps {
  selectedLevel: string;
  topic: string;
  onLevelChange: (code: string) => void;
  onGenerateTopic: () => void;
  onRemoveTopic?: () => void;
}

export function LevelSidebar({
  selectedLevel,
  topic,
  onLevelChange,
  onGenerateTopic,
  onRemoveTopic,
}: LevelSidebarProps) {
  return (
    <aside className="hidden w-70 shrink-0 flex-col overflow-hidden border-r border-slate-700/50 bg-slate-900 xl:flex">
      {/* Logo */}
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-slate-700/50 px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
          <Globe className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-bold text-white">AI Language</span>
      </div>

      {/* Scrollable content */}
      <div className="flex flex-1 flex-col overflow-y-auto p-4">
        {/* Proficiency Levels */}
        <p className="mb-3 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
          Proficiency Levels
        </p>
        <div className="mb-6 space-y-0.5">
          {LEVELS.map((level) => {
            const isSelected = selectedLevel === level.code;
            return (
              <button
                key={level.code}
                onClick={() => onLevelChange(level.code)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-all',
                  isSelected
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-300',
                )}
              >
                <span
                  className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    isSelected ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent',
                  )}
                >
                  {isSelected && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                </span>
                <span className="text-sm">
                  <span className={cn('font-semibold', isSelected && 'text-white')}>
                    {level.code}
                  </span>{' '}
                  <span className={cn('text-xs', isSelected ? 'text-slate-300' : 'text-slate-500')}>
                    {level.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Topic */}
        <p className="mb-2 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
          Active Topic
        </p>
        {topic ? (
          <div className="mb-3 flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-blue-300">
              {topic}
            </span>
            {onRemoveTopic && (
              <button
                onClick={onRemoveTopic}
                className="shrink-0 rounded p-0.5 text-blue-400/60 transition-colors hover:text-blue-300"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="mb-3 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2">
            <span className="text-xs text-slate-500">No topic selected</span>
          </div>
        )}

        <button
          onClick={onGenerateTopic}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500 active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Generate Topic by AI
        </button>
      </div>

      {/* User profile */}
      <div className="border-t border-slate-700/50 p-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 shrink-0 rounded-full bg-linear-to-br from-blue-500 to-indigo-600" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Alex Johnson</p>
            <p className="text-xs text-slate-500">Premium Member</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileLevelSelect({
  selectedLevel,
  onLevelChange,
}: {
  selectedLevel: string;
  onLevelChange: (code: string) => void;
}) {
  return (
    <div className="relative xl:hidden">
      <select
        value={selectedLevel}
        onChange={(e) => onLevelChange(e.target.value)}
        className="appearance-none rounded-lg border border-blue-400/30 bg-blue-500/20 py-1.5 pr-8 pl-3 text-sm font-semibold text-blue-300 focus:ring-2 focus:ring-blue-400/50 focus:outline-none"
      >
        {LEVELS.map((l) => (
          <option key={l.code} value={l.code} className="bg-slate-800 text-white">
            {l.code} {l.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-blue-400" />
    </div>
  );
}
