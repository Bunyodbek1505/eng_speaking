import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { BotAvatar } from './BotAvatar';
import { Waveform } from './Waveform';
import { cn } from '@/lib/utils';
import { speakText } from '../utils/speech';
import type { ChatMessage } from '../types/lesson';

import type { CoachingRequest } from '../api/lesson';
import { languages, type LanguageCode } from '../constants/languages';

interface ChatAreaProps {
  helpLanguage: LanguageCode;
  onCoach: (request: CoachingRequest) => void;
  locale: string;
  messages: ChatMessage[];
  isListening: boolean;
}

export function ChatArea({ messages, isListening, locale, helpLanguage, onCoach }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSpeak = async (msg: ChatMessage) => {
    setPlayingId(msg.id);
    try {
      await speakText(msg.text, locale);
    } finally {
      setPlayingId(null);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-slate-950">
      {/* Scrollable messages */}
      <div className="overflow-y-auto px-5 py-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'mb-4 flex items-start gap-3',
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row',
            )}
          >
            {msg.role === 'ai' && <BotAvatar size="sm" />}
            <div className={cn(msg.role === 'user' && 'flex flex-col items-end')}>
              {msg.role === 'ai' && (
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-200">AI Tutor</span>
                  <span className="text-xs text-slate-500">Just now</span>
                </div>
              )}
              <div
                className={cn(
                  'max-w-sm rounded-2xl px-4 py-3 text-sm leading-relaxed lg:max-w-lg',
                  msg.role === 'ai'
                    ? 'rounded-tl-sm bg-slate-800 text-slate-100'
                    : 'rounded-tr-sm bg-blue-600 text-white',
                )}
                style={{ whiteSpace: 'pre-line' }}
              >
                {msg.text}
              </div>
              {msg.role === 'ai' && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleSpeak(msg)}
                    disabled={playingId === msg.id}
                    className={cn(
                      'flex items-center gap-1 rounded-md border border-slate-600 bg-transparent px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-sky-500 hover:text-sky-400',
                      playingId === msg.id && 'animate-pulse border-sky-500 text-sky-400',
                    )}
                  >
                    <Volume2 className="h-3 w-3" />
                    {playingId === msg.id ? 'Speaking…' : 'Listen'}
                  </button>
                  <button onClick={() => onCoach({ action: 'translate', text: msg.text })} className="rounded-md border border-slate-600 bg-transparent px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white">
                    {languages[helpLanguage].translate}
                  </button>
                  <button onClick={() => onCoach({ action: 'explain', text: msg.text })} className="rounded-md border border-slate-600 bg-transparent px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white">
                    {languages[helpLanguage].explain}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Waveform centered in remaining space */}
      <div className="flex flex-1 items-center justify-center">
        <Waveform
          barCount={5}
          size="lg"
          className={cn(
            'transition-opacity duration-300',
            isListening ? 'opacity-100' : 'opacity-40',
          )}
        />
      </div>
    </div>
  );
}
