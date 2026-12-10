import { languages } from '../constants/languages';
import { LessonHeader } from './LessonHeader';
import { LevelSidebar, MobileLevelSelect } from './LevelSidebar';
import { ChatArea } from './ChatArea';
import { HelpPanel } from './HelpPanel';
import { BottomControls } from './BottomControls';
import { SettingsPanel } from './SettingsPanel';
import type { useLessonState } from '../hooks/useLessonState';
import type { useTimer } from '../hooks/useTimer';

interface LessonViewProps {
  lesson: ReturnType<typeof useLessonState>;
  timer: ReturnType<typeof useTimer>;
  onEndLesson: () => void;
  onSendText: (text: string) => void;
}

export function LessonView({ lesson, timer, onEndLesson, onSendText }: LessonViewProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* ── Left Sidebar ── */}
      {lesson.lessonConfig && (
        <LevelSidebar
          selectedLevel={lesson.lessonConfig.level}
          topic={lesson.lessonConfig.topic}
          onLevelChange={() => {}}
          onGenerateTopic={() => {}}
          onRemoveTopic={() => {}}
        />
      )}

      {/* ── Right Column ── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile level selector */}
        {lesson.lessonConfig && (
          <div className="flex items-center gap-3 border-b border-white/5 bg-slate-900/60 px-4 py-2 xl:hidden">
            <MobileLevelSelect selectedLevel={lesson.lessonConfig.level} onLevelChange={() => {}} />
          </div>
        )}

        {/* Top bar */}
        <LessonHeader
          practiceLanguage={languages[lesson.lessonConfig?.language ?? 'en'].label}
          currentLevel={lesson.lessonConfig?.level ?? 'A2'}
          onSettingsOpen={() => lesson.setSettingsOpen(true)}
        />

        {/* Chat + Help Panel */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <ChatArea helpLanguage={lesson.lessonConfig?.helpLanguage ?? 'uz'} onCoach={lesson.requestHelp} locale={languages[lesson.lessonConfig?.language ?? 'en'].voice} messages={lesson.messages} isListening={lesson.isListening} />
          <HelpPanel
            language={lesson.lessonConfig?.helpLanguage ?? 'uz'}
            open={lesson.helpOpen}
            onClose={() => lesson.setHelpOpen(false)}
            helpText={lesson.helpText}
            isLoading={lesson.helpLoading}
          />
        </div>

        {/* Bottom controls */}
        <BottomControls
          isListening={lesson.isListening}
          isSending={lesson.isSending}
          isPaused={timer.isPaused}
          timeLeft={timer.formatted}
          showTextInput={lesson.showTextInput}
          onMicToggle={lesson.toggleMic}
          onPauseToggle={timer.toggle}
          onHelpToggle={lesson.toggleHelp}
          onEndLesson={onEndLesson}
          onToggleTextInput={lesson.toggleTextInput}
          onSendText={onSendText}
        />
      </div>

      {/* Settings overlay */}
      <SettingsPanel
        open={lesson.settingsOpen}
        onClose={() => lesson.setSettingsOpen(false)}
        settings={lesson.settings}
        onSettingsChange={lesson.setSettings}
      />
    </div>
  );
}
