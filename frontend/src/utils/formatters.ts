import confetti from 'canvas-confetti';
import type { DayStatus } from '../types';

export const getStatusConfig = (status: DayStatus) => {
  switch (status) {
    case 'Completed':
      return {
        label: 'Completed',
        badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
        cardBorder: 'border-emerald-500/30 hover:border-emerald-500/60',
        dotColor: 'bg-[#16845B] dark:bg-[#2EA072]',
        textColor: 'text-[#16845B] dark:text-[#2EA072]',
      };
    case 'In Progress':
      return {
        label: 'In Progress',
        badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
        cardBorder: 'border-amber-500/30 hover:border-amber-500/60',
        dotColor: 'bg-[#D49A36] dark:bg-[#E5AA45]',
        textColor: 'text-[#D49A36] dark:text-[#E5AA45]',
      };
    case 'Missed':
      return {
        label: 'Missed',
        badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
        cardBorder: 'border-rose-500/30 hover:border-rose-500/60',
        dotColor: 'bg-[#C65353] dark:bg-[#D46262]',
        textColor: 'text-[#C65353] dark:text-[#D46262]',
      };
    case 'Not Started':
      return {
        label: 'Not Started',
        badgeBg: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20',
        cardBorder: 'border-border hover:border-slate-300 dark:hover:border-slate-700',
        dotColor: 'bg-[#737373] dark:bg-[#8E8E8E]',
        textColor: 'text-[#737373] dark:text-[#8E8E8E]',
      };
    case 'Upcoming':
    default:
      return {
        label: 'Upcoming',
        badgeBg: 'bg-slate-400/5 text-slate-500 dark:text-slate-400 border-slate-400/15',
        cardBorder: 'border-border/60 hover:border-border',
        dotColor: 'bg-slate-400 dark:bg-slate-600',
        textColor: 'text-muted-foreground',
      };
  }
};

export const getCategoryBadge = (category: string) => {
  if (category === 'HLD') {
    return 'bg-indigo-500/5 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20';
  }
  return 'bg-purple-500/5 text-purple-700 dark:text-purple-300 border border-purple-500/20';
};

export const formatDayNumber = (num: number): string => {
  return num < 10 ? `DAY 0${num}` : `DAY ${num}`;
};

export const triggerCompletionConfetti = () => {
  try {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#16845B', '#5146D8', '#D49A36', '#171717'],
    });
  } catch (e) {
    // Graceful fallback
  }
};

export const levelBadgeClass = (level: string): string =>
  level === 'Advanced'
    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20'
    : level === 'Intermediate'
    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20';
