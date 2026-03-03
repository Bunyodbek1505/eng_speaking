import { cn } from '@/lib/utils';

interface WaveformProps {
  className?: string;
  barCount?: number;
  variant?: 'blue' | 'white';
  size?: 'sm' | 'md' | 'lg';
}

const ASCENDING_HEIGHTS: Record<string, number[]> = {
  lg: [22, 32, 44, 52, 58],
  md: [10, 14, 20, 24, 28],
  sm: [6, 8, 12, 15, 17],
};

const BAR_WIDTHS: Record<string, string> = { lg: '5px', md: '4px', sm: '3px' };
const BAR_GAPS: Record<string, string> = { lg: '6px', md: '4px', sm: '3px' };

export function Waveform({ className, variant = 'blue', size = 'md' }: WaveformProps) {
  const barColor = variant === 'blue' ? 'bg-blue-500' : 'bg-white/70';
  const heights = ASCENDING_HEIGHTS[size];
  const barWidth = BAR_WIDTHS[size];
  const barGap = BAR_GAPS[size];

  return (
    <div className={cn('flex items-end', className)} style={{ gap: barGap }}>
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn('inline-block rounded-full', barColor)}
          style={{
            height: `${h}px`,
            width: barWidth,
            transformOrigin: 'bottom',
            animation: `waveform 1.2s ease-in-out ${i * 0.15}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}
