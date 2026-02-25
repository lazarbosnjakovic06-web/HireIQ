import { cn } from '@/lib/utils';

interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function MatchScoreBadge({ score, size = 'md' }: Props) {
  const colorClass = score >= 70 ? 'score-high' : score >= 40 ? 'score-mid' : 'score-low';
  const sizeClass = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-12 h-12 text-sm font-semibold',
    lg: 'w-16 h-16 text-lg font-bold',
  }[size];

  return (
    <div className={cn('rounded-full flex items-center justify-center shrink-0', colorClass, sizeClass)}>
      {score}
    </div>
  );
}
