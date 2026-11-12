import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, BookOpen } from 'lucide-react';
import type { LearningDaySummary } from '../types';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { formatDayNumber, getCategoryBadge } from '../utils/formatters';

interface AdventDayCardProps {
  day: LearningDaySummary;
}

export const AdventDayCard: React.FC<AdventDayCardProps> = ({ day }) => {
  const navigate = useNavigate();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Detect touch device on first touch
  const handleTouchStart = () => {
    setIsTouchDevice(true);
  };

  const handleClick = (e: React.MouseEvent) => {
    // If touch device and not yet flipped, flip it on first tap
    if (isTouchDevice && !isFlipped) {
      e.preventDefault();
      setIsFlipped(true);
      return;
    }
    // Otherwise navigate to day details
    navigate(`/day/${day.day_number}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      navigate(`/day/${day.day_number}`);
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsFlipped(prev => !prev);
    }
  };

  return (
    <div
      tabIndex={0}
      role="button"
      aria-label={`Day ${day.day_number}: ${day.title}`}
      onTouchStart={handleTouchStart}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => !isTouchDevice && setIsFlipped(true)}
      onMouseLeave={() => !isTouchDevice && setIsFlipped(false)}
      className="group relative perspective-1000 h-[195px] w-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
    >
      {/* 3D Flipper Inner Container */}
      <div
        className={`relative w-full h-full flip-transition transform-style-3d ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* ============================================================
            FRONT SIDE: Display ONLY Day Number & Topic Title
            No badges, no hours, no progress bar, no status labels
           ============================================================ */}
        <div className="absolute inset-0 backface-hidden rounded-xl border border-border bg-card p-5 flex flex-col justify-between shadow-subtle hover:border-[#D4D4D2] dark:hover:border-[#383836] hover:shadow-card transition-colors">
          <div>
            {/* Minimalist Day Number Label */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {formatDayNumber(day.day_number)}
              </span>

              {/* Minimal status indicator dot */}
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  day.status === 'Completed'
                    ? 'bg-[#16845B] dark:bg-[#2EA072]'
                    : day.status === 'In Progress'
                    ? 'bg-[#D49A36] dark:bg-[#E5AA45]'
                    : day.status === 'Missed'
                    ? 'bg-[#C65353] dark:bg-[#D46262]'
                    : 'bg-transparent'
                }`}
                title={day.status}
              />
            </div>

            {/* Topic Title */}
            <h3 className="mt-4 font-semibold text-[15px] sm:text-base text-foreground tracking-tight leading-snug line-clamp-3">
              {day.title}
            </h3>
          </div>

          {/* Minimal bottom hint */}
          <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground/60 group-hover:text-muted-foreground transition-colors pt-2 border-t border-border/40">
            <span>Hover to inspect</span>
            <span className="text-[10px]">3.5h</span>
          </div>
        </div>

        {/* ============================================================
            BACK SIDE: Rich Study Details & Telemetry
           ============================================================ */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-border bg-card p-4 flex flex-col justify-between shadow-card">
          {/* Top Row: Day/Week + Category Badge */}
          <div className="flex items-center justify-between gap-1 pb-2 border-b border-border/60">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-muted-foreground">
              <span>{formatDayNumber(day.day_number)}</span>
              <span>·</span>
              <span>W{day.week_number}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${getCategoryBadge(day.category)}`}>
                {day.category}
              </span>
              <StatusBadge status={day.status} size="sm" />
            </div>
          </div>

          {/* Middle: Study Telemetry */}
          <div className="space-y-2 py-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
              <div className="flex items-center gap-1 text-[11px]">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span>{day.planned_hours}h planned</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <BookOpen className="w-3 h-3 text-muted-foreground" />
                <span>{day.completed_topics}/{day.total_topics}</span>
              </div>
            </div>

            {/* Progress Bar & Percentage */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-muted-foreground">Completion</span>
                <span className="font-semibold text-foreground">{day.completion_percentage.toFixed(0)}%</span>
              </div>
              <ProgressBar
                percentage={day.completion_percentage}
                height="h-1.5"
                colorScheme={
                  day.status === 'Completed'
                    ? 'emerald'
                    : day.status === 'In Progress'
                    ? 'amber'
                    : 'primary'
                }
              />
            </div>
          </div>

          {/* Bottom Action: Open Details */}
          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs font-medium text-primary">
            <span>Open Day Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </div>
  );
};
