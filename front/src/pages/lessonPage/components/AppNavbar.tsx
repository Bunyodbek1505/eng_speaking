import { useNavigate } from 'react-router-dom';
import type { Section } from '../hooks/useLessonPage';

const NAV_ITEMS: { label: string; section: Section }[] = [
  { label: 'Dashboard', section: 'dashboard' },
  { label: 'Lessons', section: 'lessons' },
  { label: 'Tutors', section: 'tutors' },
];

interface AppNavbarProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
}

export function AppNavbar({ activeSection, onSectionChange }: AppNavbarProps) {
  const navigate = useNavigate();

  return (
    <header className="shrink-0 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        {/* Logo — click → home */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 font-bold text-white transition-opacity hover:opacity-80"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
            <span className="text-xs font-black">SA</span>
          </div>
          <span className="hidden text-sm sm:block">SpeakingAI</span>
        </button>

        {/* Nav links */}
        <nav className="flex items-center gap-4">
          {NAV_ITEMS.map(({ label, section }) => (
            <button
              key={section}
              onClick={() => onSectionChange(section)}
              className={
                activeSection === section
                  ? 'cursor-default text-sm font-semibold text-blue-400'
                  : 'cursor-pointer text-sm text-slate-400 transition-colors hover:text-white'
              }
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Right: user avatar placeholder */}
        <div className="ml-auto">
          <div className="h-8 w-8 rounded-full bg-slate-700 ring-2 ring-slate-600" />
        </div>
      </div>
    </header>
  );
}
