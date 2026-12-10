import { languages, type LanguageCode } from '../constants/languages';
import { X, Loader2 } from 'lucide-react';

interface HelpPanelProps {
  language: LanguageCode;
  open: boolean;
  onClose: () => void;
  helpText?: string | null;
  isLoading?: boolean;
}

export function HelpPanel({ open, onClose, helpText, isLoading, language }: HelpPanelProps) {
  if (!open) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />

      <aside className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-white/10 bg-slate-800/95 shadow-2xl backdrop-blur lg:static lg:z-auto lg:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-emerald-400">
            {languages[language].helpTitle}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
              <p className="text-xs text-slate-500">{languages[language].loading}</p>
            </div>
          ) : helpText ? (
            <div
              className="text-sm leading-relaxed text-slate-200"
              style={{ whiteSpace: 'pre-line' }}
            >
              {helpText}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">
              {languages[language].helpTitle}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
