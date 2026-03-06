import { useState, useCallback, useRef } from 'react';
import { DEFAULT_SETTINGS } from '../constants/lesson';
import type { ChatMessage, LessonConfig, LessonSettings } from '../types/lesson';
import {
  startLessonApi,
  sendMessageApi,
  sendHelpApi,
  endLessonApi,
} from '../api/lesson';

let _msgId = 0;
const nextId = () => String(++_msgId);

export function useLessonState() {
  const [phase, setPhase] = useState<'select' | 'lesson'>('select');
  const [lessonConfig, setLessonConfig] = useState<LessonConfig | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpText, setHelpText] = useState<string | null>(null);
  const [helpLoading, setHelpLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<LessonSettings>(DEFAULT_SETTINGS);
  const [showTextInput, setShowTextInput] = useState(false);

  const sessionIdRef = useRef<string | null>(null);
  const isSendingRef = useRef(false);
  const isStartingRef = useRef(false);

  // ── Start Lesson ──────────────────────────────────────────────
  const startLesson = useCallback(async (config: LessonConfig): Promise<number> => {
    if (isStartingRef.current) return 0;
    isStartingRef.current = true;

    try {
      const result = await startLessonApi({
        language: 'en',
        level: config.level,
        role: 'teacher',
        topic: config.topic,
        durationMin: config.duration,
      });

      sessionIdRef.current = result.sessionId;
      setLessonConfig(config);
      setMessages([]);
      setPhase('lesson');

      // Get initial AI greeting — short, natural opening
      try {
        setIsSending(true);
        isSendingRef.current = true;
        const greeting = await sendMessageApi(
          result.sessionId,
          "Hi!",
        );
        setMessages([
          { id: nextId(), role: 'user', text: 'Hi!' },
          { id: nextId(), role: 'ai', text: greeting.reply },
        ]);
      } catch {
        setMessages([
          {
            id: nextId(),
            role: 'ai',
            text: `Let's practice "${config.topic}". Say something to begin!`,
          },
        ]);
      } finally {
        setIsSending(false);
        isSendingRef.current = false;
        setIsListening(true);
      }

      return config.duration * 60;
    } finally {
      isStartingRef.current = false;
    }
  }, []);

  // ── Send Message ──────────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string): Promise<string | null> => {
      if (!sessionIdRef.current || isSendingRef.current) return null;

      isSendingRef.current = true;
      setIsSending(true);
      setMessages((prev) => [...prev, { id: nextId(), role: 'user', text }]);

      try {
        const res = await sendMessageApi(sessionIdRef.current, text);
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: 'ai', text: res.reply },
        ]);
        return res.reply;
      } catch (err) {
        console.error('[LessonState] Message send failed:', err);
        const errorMsg = err instanceof Error ? err.message : 'Connection error';
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: 'ai',
            text: `⚠️ ${errorMsg}. Please try again.`,
          },
        ]);
        return null;
      } finally {
        isSendingRef.current = false;
        setIsSending(false);
      }
    },
    [],
  );

  // ── Request Help ──────────────────────────────────────────────
  const requestHelp = useCallback(async () => {
    if (!sessionIdRef.current) return;

    setHelpLoading(true);
    setHelpOpen(true);

    try {
      const res = await sendHelpApi(sessionIdRef.current);
      setHelpText(res.helpText);
    } catch {
      setHelpText('Unable to get help right now. Try again.');
    } finally {
      setHelpLoading(false);
    }
  }, []);

  // ── End Lesson ────────────────────────────────────────────────
  const endLesson = useCallback(async () => {
    if (sessionIdRef.current) {
      try {
        await endLessonApi(sessionIdRef.current);
      } catch {
        /* fire & forget */
      }
    }
    sessionIdRef.current = null;
    setPhase('select');
    setLessonConfig(null);
    setMessages([]);
    setIsListening(false);
    setIsSending(false);
    setHelpOpen(false);
    setHelpText(null);
    setShowTextInput(false);
  }, []);

  // ── Toggles ───────────────────────────────────────────────────
  const toggleMic = useCallback(() => setIsListening((v) => !v), []);

  const toggleHelp = useCallback(() => {
    if (!helpOpen) {
      requestHelp();
    } else {
      setHelpOpen(false);
    }
  }, [helpOpen, requestHelp]);

  const toggleTextInput = useCallback(() => setShowTextInput((v) => !v), []);

  return {
    phase,
    lessonConfig,
    messages,
    isListening,
    isSending,
    helpOpen,
    helpText,
    helpLoading,
    settingsOpen,
    settings,
    showTextInput,
    setIsListening,
    setSettingsOpen,
    setSettings,
    setHelpOpen,
    startLesson,
    endLesson,
    sendMessage,
    requestHelp,
    toggleMic,
    toggleHelp,
    toggleTextInput,
  } as const;
}
