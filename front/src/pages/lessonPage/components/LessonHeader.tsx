import { Settings } from 'lucide-react';

interface LessonHeaderProps {
  confidence: number;
  currentLevel: string;
  onSettingsOpen?: () => void;
}

export function LessonHeader({ confidence, currentLevel, onSettingsOpen }: LessonHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-700/50 bg-slate-900/80 px-4 lg:px-5">
      {/* Current Session */}
      <div className="flex items-center gap-1.5 text-sm text-slate-400">
        Current Session:
        <span className="font-semibold text-white">{currentLevel} Level</span>
      </div>

      {/* Right: Confidence + Settings */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold text-emerald-400">{confidence}% Confidence</span>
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
