import { useLessonPage } from './hooks/useLessonPage';
import { TopicSelection } from './components/TopicSelection';
import { LessonView } from './components/LessonView';

export default function LessonPage() {
  const {
    activeSection,
    setActiveSection,
    phase,
    lesson,
    timer,
    handleStartLesson,
    handleEndLesson,
    handleSendText,
  } = useLessonPage();

  if (phase === 'select') {
    return (
      <TopicSelection
        onStart={handleStartLesson}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
    );
  }

  return (
    <LessonView
      lesson={lesson}
      timer={timer}
      onEndLesson={handleEndLesson}
      onSendText={handleSendText}
    />
  );
}
