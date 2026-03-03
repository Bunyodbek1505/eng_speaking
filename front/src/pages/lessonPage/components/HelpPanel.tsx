import { X } from 'lucide-react';
import type { VocabularyItem } from '../types/lesson';

interface HelpPanelProps {
  open: boolean;
  onClose: () => void;
  suggestions: string[];
  vocabulary: VocabularyItem[];
  tip: string;
}

export function HelpPanel({ open, onClose, suggestions, vocabulary, tip }: HelpPanelProps) {
  if (!open) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-white/10 bg-slate-800/95 shadow-2xl backdrop-blur lg:static lg:z-auto lg:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-emerald-400">
            <span className="text-lg">💡</span> HELP
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {/* Suggestions */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-200">You can say:</h3>
            <div className="space-y-2">
              {suggestions.map((s, i) => (
                <p key={i} className="rounded-lg bg-white/5 px-3 py-2 text-sm text-sky-200 italic">
                  {s}
                </p>
              ))}
            </div>
          </div>

          {/* Vocabulary */}
          {vocabulary.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-200">Vocabulary hints:</h3>
              <div className="space-y-1.5">
                {vocabulary.map((v, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-sky-400">►</span>
                    <span className="font-bold text-white">{v.word}</span>
                    <span className="text-slate-400">=</span>
                    <span className="text-slate-300">{v.translation}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tip */}
          {tip && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-200">Tip:</h3>
              <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                {tip}
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
