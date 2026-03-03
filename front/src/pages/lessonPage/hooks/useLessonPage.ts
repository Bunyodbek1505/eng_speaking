import { useState, useCallback } from 'react';
import { useLessonState } from './useLessonState';
import { useTimer } from './useTimer';
import type { LessonConfig } from '../types/lesson';

export type Section = 'dashboard' | 'lessons' | 'tutors';

export function useLessonPage() {
  const [activeSection, setActiveSection] = useState<Section>('lessons');
  const lesson = useLessonState();
  const timer = useTimer({ initialSeconds: 0, autoStart: false });

  const handleStartLesson = useCallback(
    (config: LessonConfig) => {
      const seconds = lesson.startLesson(config);
      timer.reset(seconds);
      timer.resume();
    },
    [lesson, timer],
  );

  const handleEndLesson = useCallback(() => {
    lesson.endLesson();
    timer.reset(0);
    timer.pause();
  }, [lesson, timer]);

  return {
    // section navigation
    activeSection,
    setActiveSection,
    // lesson phase & state
    phase: lesson.phase,
    lesson,
    // timer state
    timer,
    // callbacks
    handleStartLesson,
    handleEndLesson,
  } as const;
}
