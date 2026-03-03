import { Bot, ChevronRight, Filter, Search } from 'lucide-react';
import { useTutors } from '../../hooks/useTutors';
import { TutorCard } from './TutorCard';
import { LessonHistory } from './LessonHistory';

interface TutorsSectionProps {
  onStartAiLesson?: () => void;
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
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      {/* ── AI Tutor CTA ── */}
      <div className="mb-8 flex flex-col items-start gap-4 rounded-2xl border border-blue-500/30 bg-linear-to-r from-blue-600/20 to-indigo-600/10 p-5 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600/30">
          <Bot className="h-6 w-6 text-blue-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">AI Tutor — 24/7 mavjud</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Real tutor bo'lmagan vaqtda AI bilan amaliyot qiling. Xuddi tirik tutordek gaplashadi.
          </p>
        </div>
        <button
          onClick={onStartAiLesson}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
        >
          Boshlash
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* ── Header + filter toggle ── */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Tutorlarni tanlang</h2>
        <button
          onClick={toggleFilters}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-700"
        >
          <Filter className="h-3.5 w-3.5" />
          Filter
        </button>
      </div>

      {/* ── Search ── */}
      <div className="relative mb-4">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Tutor ismi yoki ixtisoslik bo'yicha qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-800/60 py-2.5 pr-4 pl-9 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30"
        />
      </div>

      {/* ── Filter panel ── */}
      {showFilters && (
        <div className="mb-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="mb-3">
            <p className="mb-2 text-xs font-semibold tracking-widest text-slate-500 uppercase">
              Mavzu
            </p>
            <div className="flex flex-wrap gap-2">
              {filterTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    activeTag === tag
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-700 text-slate-400 hover:border-blue-500/50 hover:text-white'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-slate-500 uppercase">
              Daraja
            </p>
            <div className="flex flex-wrap gap-2">
              {filterLevels.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setActiveLevel(lvl)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    activeLevel === lvl
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-700 text-slate-400 hover:border-indigo-500/50 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Tutor cards ── */}
      {filteredTutors.length === 0 ? (
        <div className="py-16 text-center text-slate-500">
          <Search className="mx-auto mb-3 h-8 w-8 opacity-40" />
          <p className="text-sm">Hech qanday tutor topilmadi.</p>
        </div>
      ) : (
        <div className="mb-10 grid gap-4 sm:grid-cols-2">
          {filteredTutors.map((tutor) => (
            <TutorCard key={tutor.id} tutor={tutor} />
          ))}
        </div>
      )}

      {/* ── Lesson history ── */}
      <LessonHistory />
    </div>
  );
}
