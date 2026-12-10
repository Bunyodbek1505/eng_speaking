import type { LanguageCode } from '../constants/languages';
import { useState, useCallback } from 'react';
import { AI_GENERATED_TOPICS, LEVEL_CODES } from '../constants/lesson';
import type { LessonConfig } from '../types/lesson';

function validateTopicSelection(config: Partial<LessonConfig>): boolean {
  return (
    !!config.level &&
    LEVEL_CODES.includes(config.level) &&
    !!config.topic?.trim() &&
    config.topic.trim().length >= 2 &&
    !!config.duration &&
    config.duration >= 1
  );
}

export function useTopicSelection() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [helpLanguage, setHelpLanguage] = useState<LanguageCode>('uz');
  const [selectedLevel, setSelectedLevel] = useState('A2');
  const [duration, setDuration] = useState(5);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const activeTopic = selectedTopic || customTopic;

  const selectTopic = useCallback((topic: string) => {
    setSelectedTopic(topic);
    setCustomTopic('');
  }, []);

  const updateCustomTopic = useCallback((topic: string) => {
    setCustomTopic(topic);
    setSelectedTopic('');
  }, []);

  const generateTopic = useCallback(() => {
    setIsGenerating(true);
    // TODO: replace with real API call
    setTimeout(() => {
      const randomTopic =
        AI_GENERATED_TOPICS[Math.floor(Math.random() * AI_GENERATED_TOPICS.length)];
      setCustomTopic(randomTopic);
      setSelectedTopic('');
      setIsGenerating(false);
    }, 1_500);
  }, []);

  const startLesson = useCallback(
    (onStart: (config: LessonConfig) => void) => {
      if (!validateTopicSelection({ level: selectedLevel, topic: activeTopic, duration })) return;
      onStart({ language, helpLanguage, level: selectedLevel, topic: activeTopic, duration });
    },
    [selectedLevel, activeTopic, duration, language, helpLanguage],
  );

  return {
    language, helpLanguage, setLanguage, setHelpLanguage,
    selectedLevel,
    duration,
    selectedTopic,
    customTopic,
    expandedCategory,
    isGenerating,
    activeTopic,
    setSelectedLevel,
    setDuration,
    setExpandedCategory,
    selectTopic,
    updateCustomTopic,
    generateTopic,
    startLesson,
  } as const;
}
