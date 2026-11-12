import React from 'react';
import { Flame } from 'lucide-react';

interface StreakCounterProps {
  streak: number;
  size?: 'sm' | 'md';
}

export const StreakCounter: React.FC<StreakCounterProps> = ({ streak, size = 'md' }) => {
  const isFire = streak > 0;

  if (size === 'sm') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-mono font-medium transition-colors ${
          isFire
            ? 'bg-amber-500/10 text-[#D49A36] dark:text-[#E5AA45] border border-amber-500/20'
            : 'bg-muted text-muted-foreground border border-border'
        }`}
        title={`${streak} Day Streak`}
      >
        <Flame className={`w-3.5 h-3.5 ${isFire ? 'text-[#D49A36] dark:text-[#E5AA45] fill-current' : 'text-muted-foreground'}`} />
        <span>{streak}d</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-border bg-card shadow-subtle">
      <div
        className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
          isFire
            ? 'bg-amber-500/10 text-[#D49A36] dark:text-[#E5AA45]'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        <Flame className={`w-4 h-4 ${isFire ? 'fill-current' : ''}`} />
      </div>
      <div>
        <div className="text-sm font-semibold font-mono leading-none">{streak} Days</div>
        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Streak</div>
      </div>
    </div>
  );
};
