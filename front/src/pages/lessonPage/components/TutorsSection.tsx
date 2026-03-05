import { Search, Filter, Star, Clock, ChevronRight, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTutors } from '../hooks/useTutors';
import { LESSON_HISTORY } from '../constants/tutors';

interface TutorsSectionProps {
  onStartAiLesson: () => void;
}

export function TutorsSection({ onStartAiLesson }: TutorsSectionProps) {
  const {
    search,
    setSearch,
    activeTag,
    setActiveTag,
    activeLevel,
    setActiveLevel,
    showFilters,
    toggleFilters,
    filteredTutors,
    filterTags,
    filterLevels,
  } = useTutors();

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6">
      {/* AI Tutor Banner */}
      <button
        onClick={onStartAiLesson}
        className="group flex w-full items-center gap-4 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 p-5 text-left transition hover:border-blue-500/50"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600">
          <Bot className="h-6 w-6 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-white">Practice with AI Tutor</h3>
          <p className="text-sm text-slate-400">
            Free, unlimited conversations powered by AI — available 24/7
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-slate-500 transition group-hover:text-white" />
      </button>

      {/* Search & Filter Bar */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search tutors by name or specialty…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800/60 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={toggleFilters}
            className={cn(
              'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition',
              showFilters
                ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-white',
            )}
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="space-y-3 rounded-xl border border-slate-700/50 bg-slate-800/40 p-4">
            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {filterTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    activeTag === tag
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700/60 text-slate-400 hover:text-white',
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
            {/* Levels */}
            <div className="flex flex-wrap gap-2">
              {filterLevels.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setActiveLevel(lvl)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    activeLevel === lvl
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-700/60 text-slate-400 hover:text-white',
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tutor Cards */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Available Tutors
          <span className="ml-2 text-sm font-normal text-slate-500">({filteredTutors.length})</span>
        </h2>

        {filteredTutors.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No tutors match your search.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredTutors.map((t) => (
              <div
                key={t.id}
                className="flex gap-4 rounded-2xl border border-slate-700/50 bg-slate-800/40 p-4 transition hover:border-slate-600"
              >
                {/* Avatar */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
                  {t.avatar ? (
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    t.initials
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-white">{t.name}</h3>
                      <p className="text-xs text-slate-400">{t.specialty}</p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                        t.available
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-700/60 text-slate-500',
                      )}
                    >
                      {t.available ? 'Online' : 'Offline'}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      {t.rating} ({t.reviews})
                    </span>
                    <span>${t.price}/hr</span>
                    <span className="rounded bg-slate-700/60 px-1.5 py-0.5 text-[10px]">
                      {t.level}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {t.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-700/50 px-2 py-0.5 text-[10px] text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lesson History */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Lesson History</h2>
        <div className="space-y-3">
          {LESSON_HISTORY.map((h) => (
            <div
              key={h.id}
              className="flex items-start gap-4 rounded-xl border border-slate-700/50 bg-slate-800/40 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
                {h.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-white">{h.topic}</h4>
                  <span className="shrink-0 text-xs text-slate-500">{h.date}</span>
                </div>
                <p className="text-xs text-slate-400">with {h.tutor}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="h-3 w-3" />
                  {h.duration}
                </div>
                {h.note && <p className="mt-1.5 text-xs text-slate-500 italic">{h.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
