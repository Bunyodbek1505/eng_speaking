import { useState, useCallback, useRef } from 'react';
import { DEFAULT_SETTINGS } from '../constants/lesson';
import type { ChatMessage, LessonConfig, LessonSettings } from '../types/lesson';
import {
  type CoachingRequest,
  startLessonApi,
  sendMessageApi,
  sendHelpApi,
  endLessonApi,
} from '../api/lesson';
import type { ApiError } from '@/types/api';

let _msgId = 0;
const nextId = () => String(++_msgId);

function getErrorMessage(error: unknown): string {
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

  return 'Connection error';
}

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

  const tokenRef = useRef('');
  const sessionIdRef = useRef<string | null>(null);
  const isSendingRef = useRef(false);
  const helpRequestId = useRef(0);
  const isStartingRef = useRef(false);

  // ── Start Lesson ──────────────────────────────────────────────
  const startLesson = useCallback(async (config: LessonConfig, useVoice: boolean): Promise<number> => {
    if (isStartingRef.current) return 0;
    isStartingRef.current = true;

    try {
      const result = await startLessonApi({
        language: config.language,
        helpLanguage: config.helpLanguage,
        level: config.level,
        role: 'teacher',
        topic: config.topic,
        durationMin: config.duration,
      });

      tokenRef.current = result.lessonToken;
      sessionIdRef.current = result.sessionId;
      setLessonConfig(config);
      setMessages([{ id: nextId(), role: 'ai', text: result.opener }]);
      setPhase('lesson');
      setIsSending(false);
      isSendingRef.current = false;
      setIsListening(useVoice);
      setShowTextInput(!useVoice);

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
        const res = await sendMessageApi(sessionIdRef.current, tokenRef.current, text);
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: 'ai', text: res.reply },
        ]);
        return res.reply;
      } catch (err) {
        console.error('[LessonState] Message send failed:', err);
        const errorMsg = getErrorMessage(err);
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
  const requestHelp = useCallback(async (request?: CoachingRequest) => {
    if (!sessionIdRef.current) return;

    const id = ++helpRequestId.current;
    setHelpLoading(true);
    setHelpOpen(true);

    try {
      const res = await sendHelpApi(sessionIdRef.current, tokenRef.current, request);
      if (id === helpRequestId.current) setHelpText(res.helpText);
    } catch (err) {
      if (id === helpRequestId.current) setHelpText(`${getErrorMessage(err)}. Try again.`);
    } finally {
      if (id === helpRequestId.current) setHelpLoading(false);
    }
  }, []);

  // ── End Lesson ────────────────────────────────────────────────
  const endLesson = useCallback(async () => {
    if (sessionIdRef.current) {
      try {
        await endLessonApi(sessionIdRef.current, tokenRef.current);
      } catch {
        /* fire & forget */
      }
    }
    ++helpRequestId.current;
    setHelpLoading(false);
    tokenRef.current = '';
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
    setShowTextInput,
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
