import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InlineLoaderProps {
  className?: string;
  text?: string;
}

export function InlineLoader({ className, text = 'Loading…' }: InlineLoaderProps) {
  return (
    <div className={cn('flex items-center justify-center gap-2 py-8', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      <span className="text-sm text-gray-500">{text}</span>
    </div>
  );
}
