import { Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BotAvatarProps {
  size?: 'sm' | 'md';
  className?: string;
}

export function BotAvatar({ size = 'md', className }: BotAvatarProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg bg-blue-600',
        size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
        className,
      )}
    >
      <Bot className={cn('text-white', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')} />
    </div>
  );
}
