import { languages, languageCodes, type LanguageCode } from '../../constants/languages';
import { BookOpen, ChevronRight, LayoutDashboard } from 'lucide-react';
import { LevelSelector } from './LevelSelector';
import { DurationSelector } from './DurationSelector';
import { AiGenerateButton } from './AiGenerateButton';
import { TopicList } from './TopicList';
import { CustomTopicInput } from './CustomTopicInput';
import { StartBar } from './StartBar';
import type { useTopicSelection } from '../../hooks/useTopicSelection';
import type { LessonConfig } from '../../types/lesson';

type TopicSelectionState = ReturnType<typeof useTopicSelection>;

interface LessonContentProps extends Pick<
  TopicSelectionState,
  | 'language' | 'helpLanguage' | 'setLanguage' | 'setHelpLanguage'
  | 'selectedLevel'
  | 'duration'
  | 'selectedTopic'
  | 'customTopic'
  | 'expandedCategory'
  | 'isGenerating'
  | 'activeTopic'
  | 'setSelectedLevel'
  | 'setDuration'
  | 'setExpandedCategory'
  | 'selectTopic'
  | 'updateCustomTopic'
  | 'generateTopic'
  | 'startLesson'
> {
  onStart: (config: LessonConfig) => void;
}

export function LessonContent({
  selectedLevel,
  language, helpLanguage, setLanguage, setHelpLanguage,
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
  onStart,
}: LessonContentProps) {
  return (
    <>
      {/* ── Scrollable form ── */}
      <div className="scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent hover:scrollbar-thumb-white/40 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-6">
          {/* Breadcrumb */}
          <div className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Dashboard</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-300">New Lesson</span>
          </div>

          {/* Page title */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Ready for your next challenge?
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Configure your custom AI-powered language session below.
            </p>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            {(['practice', 'help'] as const).map(kind => (
              <label key={kind} className="grid gap-2">
                {languages[helpLanguage][kind]}
                <select className="rounded bg-slate-800 p-2"
                  value={kind === 'practice' ? language : helpLanguage}
                  onChange={event => (kind === 'practice' ? setLanguage : setHelpLanguage)(event.target.value as LanguageCode)}>
                  {languageCodes.map(code => <option key={code} value={code} lang={code}>{languages[code].label}</option>)}
                </select>
              </label>
            ))}
          </div>

          {/* Step 1 */}
          <LevelSelector selectedLevel={selectedLevel} onLevelChange={setSelectedLevel} />

          <div className="my-6 border-t border-slate-800" />

          {/* Step 2 */}
          <DurationSelector duration={duration} onDurationChange={setDuration} />

          <div className="my-6 border-t border-slate-800" />

          {/* Step 3 */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-green-500/20">
                <BookOpen className="h-4 w-4 text-green-400" />
              </div>
              <h3 className="text-base font-semibold text-white">Choose Your Topic</h3>
            </div>
            <span className="text-xs font-medium tracking-widest text-slate-500 uppercase">
              Step 3 of 3
            </span>
          </div>

          <AiGenerateButton isGenerating={isGenerating} onGenerate={generateTopic} />

          {/* AI-generated topic badge */}
          {customTopic && !selectedTopic && (
            <div className="mb-4 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3">
              <div className="mb-0.5 text-xs font-semibold tracking-wide text-blue-400 uppercase">
                AI Generated Topic
              </div>
              <p className="text-sm font-semibold text-white">{customTopic}</p>
            </div>
          )}

          <TopicList
            selectedTopic={selectedTopic}
            expandedCategory={expandedCategory}
            onTopicSelect={selectTopic}
            onCategoryToggle={setExpandedCategory}
          />

          <CustomTopicInput value={customTopic} onChange={updateCustomTopic} />

          {/* Spacer so content doesn't hide behind sticky bar */}
          <div className="h-4" />
        </div>
      </div>

      {/* ── Sticky bottom bar ── */}
      <StartBar
        activeTopic={activeTopic}
        selectedLevel={selectedLevel}
        duration={duration}
        onStart={() => startLesson(onStart)}
      />
    </>
  );
}
