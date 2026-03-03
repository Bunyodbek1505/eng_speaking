import { useTopicSelection } from '../../hooks/useTopicSelection';
import type { LessonConfig } from '../../types/lesson';
import type { Section } from '../../hooks/useLessonPage';
import { AppNavbar } from '../AppNavbar';
import { DashboardSection } from '../DashboardSection';
import { TutorsSection } from '../TutorsSection';
import { LessonContent } from './LessonContent';

interface TopicSelectionProps {
  onStart: (config: LessonConfig) => void;
  activeSection: Section;
  onSectionChange: (section: Section) => void;
}

export function TopicSelection({ onStart, activeSection, onSectionChange }: TopicSelectionProps) {
  const topicSelection = useTopicSelection();

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-white">
      <AppNavbar activeSection={activeSection} onSectionChange={onSectionChange} />

      {activeSection === 'dashboard' && (
        <div className="flex-1 overflow-y-auto">
          <DashboardSection />
        </div>
      )}

      {activeSection === 'tutors' && (
        <div className="flex-1 overflow-y-auto">
          <TutorsSection onStartAiLesson={() => onSectionChange('lessons')} />
        </div>
      )}

      {activeSection === 'lessons' && <LessonContent {...topicSelection} onStart={onStart} />}
    </div>
  );
}
