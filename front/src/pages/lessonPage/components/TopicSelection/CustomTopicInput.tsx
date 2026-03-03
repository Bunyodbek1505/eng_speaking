import { PenLine } from 'lucide-react';

interface CustomTopicInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function CustomTopicInput({ value, onChange }: CustomTopicInputProps) {
  return (
    <div className="mb-6">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">Type Your Own Topic</h3>
      <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 transition-all focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/20">
        <PenLine className="h-4 w-4 shrink-0 text-slate-500" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe exactly what you want to talk about (e.g., A job interview for a software engineer role)..."
          className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
