import { Settings } from 'lucide-react';

interface LessonHeaderProps {
  confidence: number;
  currentLevel: string;
  onSettingsOpen?: () => void;
}

export function LessonHeader({ confidence, currentLevel, onSettingsOpen }: LessonHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-700/50 bg-slate-900/80 px-3 lg:px-5">
      {/* Current Session */}
      <div className="flex items-center gap-1 text-xs text-slate-400 sm:gap-1.5 sm:text-sm">
        <span className="hidden sm:inline">Current Session:</span>
        <span className="font-semibold text-white">{currentLevel} Level</span>
      </div>

      {/* Right: Confidence + Settings */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 sm:gap-1.5 sm:px-3">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold text-emerald-400">
            {confidence}%<span className="hidden sm:inline"> Confidence</span>
          </span>
        </div>
        {onSettingsOpen && (
          <button
            onClick={onSettingsOpen}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
