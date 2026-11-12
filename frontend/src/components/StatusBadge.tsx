import React from 'react';
import type { DayStatus } from '../types';
import { getStatusConfig } from '../utils/formatters';

interface StatusBadgeProps {
  status: DayStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const config = getStatusConfig(status);
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border transition-colors ${config.badgeBg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 shrink-0 ${config.dotColor}`} />
      <span>{config.label}</span>
    </span>
  );
};
