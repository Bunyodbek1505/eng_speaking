import { useState, useCallback, useRef, useEffect } from 'react';
import { useLessonState } from './useLessonState';
import { useTimer } from './useTimer';
import { speakText, cancelSpeech, preloadVoices, unlockTTS } from '../utils/speech';
import type { LessonConfig } from '../types/lesson';

// Preload TTS voices as early as possible
preloadVoices();

export type Section = 'dashboard' | 'lessons' | 'tutors';

const SPEED_MAP: Record<string, number> = {
  slow: 0.7,
  normal: 1.0,
  fast: 1.3,
};

export function useLessonPage() {
  const [activeSection, setActiveSection] = useState<Section>('lessons');
  const [isStarting, setIsStarting] = useState(false);
  const lesson = useLessonState();
  const timer = useTimer({ initialSeconds: 0, autoStart: false });

  // ── Refs for speech coordination (avoid stale closures) ─────
  const recRef = useRef<any>(null);
  const processingRef = useRef(false);
  const listeningRef = useRef(false);
  const sendRef = useRef(lesson.sendMessage);
  const rateRef = useRef(1.0);

  listeningRef.current = lesson.isListening;
  sendRef.current = lesson.sendMessage;
  rateRef.current = SPEED_MAP[lesson.settings.speed] ?? 1.0;

  // ── Speech Recognition Lifecycle ────────────────────────────
  useEffect(() => {
    if (!lesson.isListening || lesson.phase !== 'lesson') {
      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          /* ignore */
        }
        recRef.current = null;
      }
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    recRef.current = rec;

    rec.onresult = async (e: any) => {
      // Ignore while processing a previous result or while TTS is speaking
      if (processingRef.current) return;

      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue;
        const text = e.results[i][0].transcript.trim();
        if (!text) continue;

        processingRef.current = true;

        // Send to AI and speak reply.
        // Do NOT call rec.stop() here — on mobile that triggers a new
        // permission dialog on every turn. Keep the session alive.
        const reply = await sendRef.current(text);
        if (reply) {
          await speakText(reply, 'en-US', rateRef.current);
        }

        processingRef.current = false;
        break;
      }
    };

    rec.onend = () => {
      // Recognition ended unexpectedly (network, battery saver, etc.).
      // Restart only if we're still supposed to be listening and not processing.
      if (listeningRef.current && !processingRef.current) {
        setTimeout(() => {
          if (listeningRef.current && !processingRef.current && recRef.current === rec) {
            try {
              rec.start();
            } catch {
              /* ignore */
            }
          }
        }, 300);
      }
    };

    rec.onerror = (ev: any) => {
      if (ev.error === 'not-allowed') {
        // User denied mic permission — stop trying
        console.warn('[SpeechRecognition] Microphone permission denied');
        return;
      }
      if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
        console.warn('[SpeechRecognition]', ev.error);
      }
    };

    try {
      rec.start();
    } catch {
      /* ignore */
    }

    return () => {
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
      recRef.current = null;
    };
  }, [lesson.isListening, lesson.phase]);

  // ── Speak initial AI greeting ───────────────────────────────
  const greetingSpoken = useRef(false);

  useEffect(() => {
    if (lesson.phase !== 'lesson' || lesson.messages.length === 0 || greetingSpoken.current) return;
    const last = lesson.messages[lesson.messages.length - 1];
    if (last.role === 'ai') {
      greetingSpoken.current = true;
      speakText(last.text, 'en-US', rateRef.current);
    }
  }, [lesson.phase, lesson.messages]);

  useEffect(() => {
    if (lesson.phase === 'select') greetingSpoken.current = false;
  }, [lesson.phase]);

  // ── Handlers ────────────────────────────────────────────────

  const handleStartLesson = useCallback(
    async (config: LessonConfig) => {
      // ⚡ Unlock TTS synchronously inside the user gesture.
      // Mobile browsers (iOS Safari, Android Chrome) block speechSynthesis
      // unless the very first speak() call happens within a user gesture.
      // This silent utterance "unlocks" audio for the entire session.
      unlockTTS();
      cancelSpeech();
      setIsStarting(true);
      try {
        const seconds = await lesson.startLesson(config);
        timer.reset(seconds);
        timer.resume();
      } catch (err) {
        console.error('Failed to start lesson:', err);
      } finally {
        setIsStarting(false);
      }
    },
    [lesson, timer],
  );

  const handleEndLesson = useCallback(async () => {
    cancelSpeech();
    processingRef.current = false;
    if (recRef.current) {
      try {
        recRef.current.abort();
      } catch {
        /* ignore */
      }
      recRef.current = null;
    }
    await lesson.endLesson();
    timer.reset(0);
    timer.pause();
  }, [lesson, timer]);

  const handleSendText = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      // Pause recognition while sending
      processingRef.current = true;
      if (recRef.current) {
        try {
          recRef.current.stop();
        } catch {
          /* ignore */
        }
      }

      const reply = await lesson.sendMessage(text);
      if (reply) {
        await speakText(reply, 'en-US', rateRef.current);
      }

      processingRef.current = false;

      // Restart recognition if listening
      if (listeningRef.current && recRef.current) {
        try {
          recRef.current.start();
        } catch {
          /* ignore */
        }
      }
    },
    [lesson],
  );

  return {
    activeSection,
    setActiveSection,
    isStarting,
    phase: lesson.phase,
    lesson,
    timer,
    handleStartLesson,
    handleEndLesson,
    handleSendText,
  } as const;
}
