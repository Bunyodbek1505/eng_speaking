import { Clock, BookOpen } from 'lucide-react';
import { LESSON_HISTORY } from '../../constants/tutors';

export function LessonHistory() {
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold text-white">Dars tarixi</h2>

      {LESSON_HISTORY.length === 0 ? (
        <div className="py-10 text-center text-slate-500">
          <BookOpen className="mx-auto mb-3 h-7 w-7 opacity-40" />
          <p className="text-sm">Hali dars tarixi yo'q.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {LESSON_HISTORY.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                {item.initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{item.topic}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {item.tutor} · {item.date}
                </p>
                {item.note && (
                  <p className="mt-1.5 rounded-lg bg-slate-800/60 px-3 py-2 text-xs text-slate-300">
                    {item.note}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {item.duration}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
