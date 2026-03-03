import { X, Volume2, Mic, Clock, Globe } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { LessonSettings } from '../types/lesson';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  settings: LessonSettings;
  onSettingsChange: (settings: LessonSettings) => void;
}

export function SettingsPanel({ open, onClose, settings, onSettingsChange }: SettingsPanelProps) {
  const [local, setLocal] = useState<LessonSettings>(settings);

  const update = <K extends keyof LessonSettings>(key: K, value: LessonSettings[K]) => {
    const next = { ...local, [key]: value };
    setLocal(next);
    onSettingsChange(next);
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 z-50 flex w-80 flex-col border-l border-white/10 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-base font-bold text-white">⚙️ Settings</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {/* AI Speech Speed */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Volume2 className="h-4 w-4 text-sky-400" />
              AI Speech Speed
            </div>
            <div className="flex gap-2">
              {(['slow', 'normal', 'fast'] as const).map((speed) => (
                <button
                  key={speed}
                  onClick={() => update('speed', speed)}
                  className={cn(
                    'flex-1 rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-all',
                    local.speed === speed
                      ? 'border-sky-500 bg-sky-500/15 text-sky-400'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20',
                  )}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>

          {/* Auto Listen */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Mic className="h-4 w-4 text-sky-400" />
              Auto Listen
            </div>
            <p className="mb-2 text-xs text-slate-500">
              Automatically start listening after AI speaks
            </p>
            <button
              onClick={() => update('autoListen', !local.autoListen)}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors',
                local.autoListen ? 'bg-sky-500' : 'bg-slate-600',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                  local.autoListen && 'translate-x-5',
                )}
              />
            </button>
          </div>

          {/* Show Translation */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Globe className="h-4 w-4 text-sky-400" />
              Show Translation
            </div>
            <p className="mb-2 text-xs text-slate-500">Display translation hints for vocabulary</p>
            <button
              onClick={() => update('showTranslation', !local.showTranslation)}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors',
                local.showTranslation ? 'bg-sky-500' : 'bg-slate-600',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                  local.showTranslation && 'translate-x-5',
                )}
              />
            </button>
          </div>

          {/* Native Language */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Clock className="h-4 w-4 text-sky-400" />
              Native Language
            </div>
            <select
              value={local.language}
              onChange={(e) => update('language', e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
            >
              <option value="uz" className="bg-slate-800">
                O'zbek
              </option>
              <option value="ru" className="bg-slate-800">
                Русский
              </option>
              <option value="tr" className="bg-slate-800">
                Türkçe
              </option>
              <option value="ko" className="bg-slate-800">
                한국어
              </option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
}
