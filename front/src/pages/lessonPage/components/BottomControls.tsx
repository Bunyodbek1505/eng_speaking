import { useState } from 'react';
import {
  Keyboard,
  LogOut,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  Send,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomControlsProps {
  isListening: boolean;
  isSending: boolean;
  isPaused: boolean;
  timeLeft: string;
  showTextInput: boolean;
  onMicToggle: () => void;
  onPauseToggle: () => void;
  onHelpToggle: () => void;
  onEndLesson: () => void;
  onToggleTextInput: () => void;
  onSendText: (text: string) => void;
}

export function BottomControls({
  isListening,
  isSending,
  isPaused,
  timeLeft,
  showTextInput,
  onMicToggle,
  onPauseToggle,
  onEndLesson,
  onHelpToggle,
  onToggleTextInput,
  onSendText,
}: BottomControlsProps) {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    onSendText(trimmed);
    setText('');
  };

  return (
    <div className="flex w-full shrink-0 flex-col items-center bg-slate-950 px-3 pb-3 sm:px-6 sm:pb-4">
      {/* ── Text input (when keyboard mode active) ── */}
      {showTextInput && (
        <div className="mb-3 flex w-full max-w-lg gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Type your message…"
            disabled={isSending}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 transition outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || isSending}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      )}

      {/* ── Single pill container ── */}
      <div className="flex w-full items-center justify-between gap-1 rounded-2xl border border-slate-700/60 bg-slate-900 px-3 py-2 sm:w-auto sm:justify-start sm:gap-1 sm:px-5 sm:py-2.5">
        {/* Session timer */}
        <div className="flex flex-col pr-2 sm:pr-3">
          <span className="hidden text-[10px] font-semibold tracking-widest text-slate-500 uppercase sm:block">
            Session
          </span>
          <span className="text-lg font-bold tracking-wide text-blue-400 sm:text-xl">
            {timeLeft}
          </span>
        </div>

        {/* Pause/Play */}
        <button
          onClick={onPauseToggle}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-800 hover:text-white sm:h-9 sm:w-9"
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>

        {/* Main mic button — blue when on, red-strikethrough when off */}
        <button
          onClick={onMicToggle}
          disabled={isSending}
          title={isListening ? 'Mute microphone' : 'Unmute microphone'}
          className={cn(
            'relative mx-0.5 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-all sm:mx-1 sm:h-12 sm:w-12',
            isSending
              ? 'bg-slate-700 text-slate-400'
              : isListening
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.65)]'
                : 'bg-slate-800 text-red-400 ring-1 ring-red-500/50 hover:bg-slate-700',
          )}
        >
          {isSending ? (
            <Loader2 className="relative z-10 h-5 w-5 animate-spin" />
          ) : isListening ? (
            <>
              <span className="absolute inset-0 animate-ping rounded-full bg-blue-400/30" />
              <Mic className="relative z-10 h-5 w-5" />
            </>
          ) : (
            <MicOff className="relative z-10 h-5 w-5" />
          )}
        </button>

        {/* Keyboard toggle */}
        <button
          onClick={onToggleTextInput}
          title="Type a message"
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-slate-800 hover:text-white sm:h-9 sm:w-9',
            showTextInput ? 'text-blue-400' : 'text-slate-400',
          )}
        >
          <Keyboard className="h-4 w-4" />
        </button>

        {/* Help — icon only on mobile, icon+label on desktop */}
        <button
          onClick={onHelpToggle}
          title="Get help"
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-2 text-sm font-medium text-white shadow-md transition-all duration-200 hover:bg-blue-500 hover:shadow-lg active:scale-95 sm:gap-2 sm:px-4"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Help</span>
        </button>

        {/* Divider */}
        <div className="mx-1 h-6 w-px bg-slate-700 sm:mx-2" />

        {/* End Lesson — icon only on mobile, icon+label on desktop */}
        <button
          onClick={onEndLesson}
          className="flex items-center gap-1 rounded-xl border border-red-900/50 bg-red-950/40 px-2.5 py-2 text-sm font-medium text-red-400 transition-colors hover:border-red-700/60 hover:bg-red-900/40 hover:text-red-300 sm:gap-1.5 sm:px-4"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">End Lesson</span>
        </button>
      </div>
    </div>
  );
}
