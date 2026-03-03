import { cn } from '@/lib/utils';
import { EXAMPLE_TOPICS } from '../../constants/lesson';

interface TopicListProps {
  selectedTopic: string;
  expandedCategory: string | null;
  onTopicSelect: (topic: string) => void;
  onCategoryToggle: (category: string | null) => void;
}

export function TopicList({
  selectedTopic,
  expandedCategory,
  onTopicSelect,
  onCategoryToggle,
}: TopicListProps) {
  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {EXAMPLE_TOPICS.map((category) => {
        const isExpanded = expandedCategory === category.category;
        const isTopicFromHere = category.topics.includes(selectedTopic);
        const Icon = category.icon;
        return (
          <div key={category.category} className="overflow-hidden rounded-xl">
            <button
              onClick={() => onCategoryToggle(isExpanded ? null : category.category)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all',
                isTopicFromHere
                  ? 'border-blue-500/60 bg-slate-800'
                  : 'border-slate-700 bg-slate-800/60 hover:border-slate-600 hover:bg-slate-800',
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  isTopicFromHere ? 'bg-blue-500/20' : 'bg-slate-700',
                )}
              >
                <Icon
                  className={cn('h-4 w-4', isTopicFromHere ? 'text-blue-400' : 'text-slate-300')}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white">{category.category}</div>
                <div className="truncate text-xs text-slate-400">{category.subtitle}</div>
              </div>
            </button>
            {isExpanded && (
              <div className="mt-1 space-y-1 rounded-xl border border-slate-700 bg-slate-800/40 p-2">
                {category.topics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => onTopicSelect(topic)}
                    className={cn(
                      'w-full rounded-lg px-3 py-2 text-left text-sm transition-all',
                      selectedTopic === topic
                        ? 'bg-blue-600 font-medium text-white'
                        : 'text-slate-300 hover:bg-slate-700/60',
                    )}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
