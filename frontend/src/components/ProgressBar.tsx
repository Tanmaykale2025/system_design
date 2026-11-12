import React from 'react';

interface ProgressBarProps {
  percentage: number;
  height?: string;
  showLabel?: boolean;
  colorScheme?: 'primary' | 'emerald' | 'amber';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  height = 'h-1.5',
  showLabel = false,
  colorScheme = 'primary',
}) => {
  const clamped = Math.min(100, Math.max(0, percentage));

  const getFillColor = () => {
    if (colorScheme === 'emerald' || clamped === 100) {
      return 'bg-[#16845B] dark:bg-[#2EA072]';
    }
    if (colorScheme === 'amber') {
      return 'bg-[#D49A36] dark:bg-[#E5AA45]';
    }
    return 'bg-[#5146D8] dark:bg-[#6D64E8]';
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center text-[11px] font-mono font-medium text-muted-foreground mb-1">
          <span>Progress</span>
          <span>{clamped.toFixed(0)}%</span>
        </div>
      )}
      <div className={`w-full bg-[#EAEAEA] dark:bg-[#262624] rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} ${getFillColor()} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
