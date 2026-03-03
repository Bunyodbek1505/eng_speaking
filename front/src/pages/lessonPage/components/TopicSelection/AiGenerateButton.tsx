import { ArrowRight, Loader2, Sparkles } from 'lucide-react';

interface AiGenerateButtonProps {
  isGenerating: boolean;
  onGenerate: () => void;
}

export function AiGenerateButton({ isGenerating, onGenerate }: AiGenerateButtonProps) {
  return (
    <button
      onClick={onGenerate}
      disabled={isGenerating}
      className="mb-4 flex w-full items-center gap-4 rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-4 text-left transition-all hover:border-blue-500/50 hover:bg-slate-800 disabled:opacity-60"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600">
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin text-white" />
        ) : (
          <Sparkles className="h-5 w-5 text-white" />
        )}
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-white">
          {isGenerating ? 'Generating your topic...' : 'Generate Topic by AI'}
        </div>
        <div className="mt-0.5 text-xs text-slate-400">
          Let our AI craft a unique roleplay scenario tailored for you
        </div>
      </div>
      <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
    </button>
  );
}
