import { useState, useCallback } from 'react';
import { DEFAULT_SETTINGS } from '../constants/lesson';
import type { ChatMessage, LessonConfig, LessonSettings } from '../types/lesson';

export function useLessonState() {
  const [phase, setPhase] = useState<'select' | 'lesson'>('select');
  const [lessonConfig, setLessonConfig] = useState<LessonConfig | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<LessonSettings>(DEFAULT_SETTINGS);

  /** Returns initial countdown in seconds for useTimer */
  const startLesson = useCallback((config: LessonConfig): number => {
    setLessonConfig(config);
    setIsListening(true);
    setMessages([
      {
        id: '1',
        role: 'ai',
        text: `Let's practice "${config.topic}". Let's begin!\nCan I take your order?`,
      },
    ]);
    setPhase('lesson');
    return config.duration * 60;
  }, []);

  const endLesson = useCallback(() => {
    setPhase('select');
    setLessonConfig(null);
    setMessages([]);
    setIsListening(false);
    setHelpOpen(false);
  }, []);

  const toggleMic = useCallback(() => setIsListening((v) => !v), []);
  const toggleHelp = useCallback(() => setHelpOpen((v) => !v), []);

  return {
    phase,
    lessonConfig,
    messages,
    isListening,
    helpOpen,
    settingsOpen,
    settings,
    setSettingsOpen,
    setSettings,
    setHelpOpen,
    startLesson,
    endLesson,
    toggleMic,
    toggleHelp,
  } as const;
}
