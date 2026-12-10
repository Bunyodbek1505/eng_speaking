import { languages } from '../constants/languages';
import { useState, useCallback, useRef, useEffect } from 'react';
import { useLessonState } from './useLessonState';
import { useTimer } from './useTimer';
import {
  speakText,
  cancelSpeech,
  preloadVoices,
  unlockTTS,
  requestMicrophonePermission
} from '../utils/speech';
import { checkBrowserSupport, getFeatureErrorMessage, logBrowserInfo } from '../utils/browserCheck';
import type { LessonConfig } from '../types/lesson';
import type { ApiError } from '@/types/api';
import type { SpeechRecognitionInstance, SpeechRecognitionWindow } from '../types/speechRecognition';

// Preload TTS voices as early as possible
preloadVoices();
// Log browser compatibility info
logBrowserInfo();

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
  const voiceLocale = languages[lesson.lessonConfig?.language ?? 'en'].voice;
  const timer = useTimer({ initialSeconds: 0, autoStart: false });

  // ── Refs for speech coordination (avoid stale closures) ─────
  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const processingRef = useRef(false);
  const speakingRef = useRef(false);          // ← NEW: true while TTS is playing
  const listeningRef = useRef(false);
  const sendRef = useRef(lesson.sendMessage);
  const rateRef = useRef(1.0);

  listeningRef.current = lesson.isListening;
  sendRef.current = lesson.sendMessage;
  rateRef.current = SPEED_MAP[lesson.settings.speed] ?? 1.0;
  const { setIsListening, setShowTextInput } = lesson;

  const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof (error as ApiError).message === 'string'
    ) {
      return (error as ApiError).message;
    }

    return 'Lesson could not be started';
  };

  /** Stop recognition to prevent TTS feedback loop */
  const stopRecognition = () => {
    if (recRef.current) {
      try {
        console.log('[Speech] Stopping recognition (TTS about to play)');
        recRef.current.stop();
      } catch {
        /* ignore */
      }
    }
  };

  /** Restart recognition after TTS is done */
  const restartRecognition = () => {
    // Check current ref values (not stale closure)
    const canRestart = listeningRef.current &&
      recRef.current &&
      !speakingRef.current &&
      !processingRef.current;

    console.log('[Speech] Restart check:', {
      listening: listeningRef.current,
      hasRec: !!recRef.current,
      speaking: speakingRef.current,
      processing: processingRef.current,
      canRestart,
    });

    if (canRestart) {
      try {
        console.log('[Speech] Restarting recognition');
        recRef.current?.start();
      } catch (err) {
        console.warn('[Speech] Failed to restart:', err);
      }
    }
  };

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

    const speechWindow = window as SpeechRecognitionWindow;
    const SR = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SR) {
      console.error('[SpeechRecognition] Brauzer Speech Recognition ni qo\'llab-quvvatlamaydi!');
      alert('❌ Sizning brauzeringiz ovozli tanishni qo\'llab-quvvatlamaydi. Chrome, Edge yoki Safari ishlatishga harakat qiling.');
      setIsListening(false);
      return;
    }

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = voiceLocale;
    recRef.current = rec;

    rec.onresult = async (e) => {
      // Block results while processing a previous turn OR while TTS is playing
      if (processingRef.current || speakingRef.current) {
        console.log('[Speech] Blocked result - processing:', processingRef.current, 'speaking:', speakingRef.current);
        return;
      }

      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue;
        const text = e.results[i][0].transcript.trim();
        if (!text) continue;

        console.log('[Speech] 🎤 User said:', text);
        processingRef.current = true;

        // ⛔ STOP mic immediately so it doesn't pick up TTS audio
        stopRecognition();

        // Send to AI and speak reply.
        const reply = await sendRef.current(text);
        if (reply) {
          console.log('[Speech] 🤖 AI replied:', reply);
          speakingRef.current = true;
          await speakText(reply, voiceLocale, rateRef.current);
          // Buffer: wait for lingering speaker audio to dissipate + allow echoes to fade
          await new Promise((r) => setTimeout(r, 800));
          speakingRef.current = false;
        }

        processingRef.current = false;

        // ✅ Restart mic AFTER TTS is fully done + buffer
        restartRecognition();
        break;
      }
    };

    rec.onend = () => {
      // Restart only if NOT processing and NOT speaking TTS
      if (listeningRef.current && !processingRef.current && !speakingRef.current) {
        setTimeout(() => {
          if (listeningRef.current && !processingRef.current && !speakingRef.current && recRef.current === rec) {
            try {
              rec.start();
            } catch {
              /* ignore */
            }
          }
        }, 300);
      }
    };

    rec.onerror = (ev) => {
      if (['not-allowed', 'audio-capture', 'language-not-supported', 'network'].includes(ev.error)) {
        listeningRef.current = false;
        setIsListening(false);
        setShowTextInput(true);
        return;
      }
      if (ev.error === 'no-speech') return;
      if (ev.error !== 'aborted') {
        console.warn('[SpeechRecognition] Xatolik:', ev.error, ev.message);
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
  }, [lesson.isListening, lesson.phase, setIsListening, setShowTextInput, voiceLocale]);

  // ── Speak initial AI greeting ───────────────────────────────
  const greetingSpoken = useRef(false);

  useEffect(() => {
    if (lesson.phase !== 'lesson' || lesson.messages.length === 0 || greetingSpoken.current) return;
    const last = lesson.messages[lesson.messages.length - 1];
    if (last.role === 'ai') {
      greetingSpoken.current = true;

      // ⛔ Stop mic BEFORE speaking the greeting to prevent feedback loop
      console.log('[Speech] 🎙️ Playing AI greeting');
      speakingRef.current = true;
      stopRecognition();

      speakText(last.text, voiceLocale, rateRef.current)
        .then(() => new Promise((r) => setTimeout(r, 800))) // buffer for echo dissipation
        .then(() => {
          speakingRef.current = false;
          console.log('[Speech] ✅ Greeting done, ready to listen');
          // ✅ Now it's safe to start listening
          restartRecognition();
        });
    }
  }, [lesson.phase, lesson.messages, voiceLocale]);

  useEffect(() => {
    if (lesson.phase === 'select') greetingSpoken.current = false;
  }, [lesson.phase]);

  // ── Handlers ────────────────────────────────────────────────

  const handleStartLesson = useCallback(
    async (config: LessonConfig) => {
      const support = checkBrowserSupport();
      const supportsVoice = !getFeatureErrorMessage(support);
      setIsStarting(true);
      try {
        if (supportsVoice) {
          unlockTTS();
          cancelSpeech();
        }
        const useVoice = supportsVoice && await requestMicrophonePermission();
        const seconds = await lesson.startLesson(config, useVoice);
        timer.reset(seconds);
        timer.resume();
      } catch (err) {
        console.error('Failed to start lesson:', err);
        alert(getErrorMessage(err));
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

      console.log('[Speech] 💬 Text input sent:', text);
      // ⛔ Stop recognition while sending + TTS
      processingRef.current = true;
      stopRecognition();

      const reply = await lesson.sendMessage(text);
      if (reply) {
        console.log('[Speech] 🤖 AI replied to text:', reply);
        speakingRef.current = true;
        await speakText(reply, voiceLocale, rateRef.current);
        // Buffer: wait for lingering speaker audio to dissipate + echoes
        await new Promise((r) => setTimeout(r, 800));
        speakingRef.current = false;
      }

      processingRef.current = false;

      // ✅ Restart recognition after TTS is done
      restartRecognition();
    },
    [lesson, voiceLocale],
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
