import { Star } from 'lucide-react';
import type { Tutor } from '../../types/tutors';

interface TutorCardProps {
  tutor: Tutor;
}

export function TutorCard({ tutor }: TutorCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition-colors hover:border-slate-700">
      {/* Top row: avatar + info + price */}
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
          {tutor.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-white">{tutor.name}</span>
            {tutor.available ? (
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
                Bo'sh
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-slate-700 px-2 py-0.5 text-xs font-medium text-slate-400">
                Band
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">{tutor.specialty}</p>
        </div>

        <div className="text-right">
          <span className="text-sm font-bold text-white">${tutor.price}</span>
          <span className="text-xs text-slate-500">/soat</span>
        </div>
      </div>

      {/* Rating + Level */}
      <div className="flex items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span className="font-semibold text-white">{tutor.rating}</span>
          <span>({tutor.reviews} ta)</span>
        </span>
        <span className="rounded-full border border-slate-700 px-2 py-0.5">{tutor.level}</span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {tutor.tags.map((tag) => (
          <span key={tag} className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
            {tag}
          </span>
        ))}
      </div>

      {/* Book button */}
      <button
        disabled={!tutor.available}
        className="mt-auto w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {tutor.available ? 'Dars belgilash' : 'Hozirda band'}
      </button>
    </div>
  );
}
