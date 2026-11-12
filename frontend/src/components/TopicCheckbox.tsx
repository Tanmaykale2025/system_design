import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { Topic } from '../types';
import { getCategoryBadge } from '../utils/formatters';

interface TopicCheckboxProps {
  topic: Topic;
  onToggle: (topicId: number, nextStatus: boolean) => Promise<void>;
}

export const TopicCheckbox: React.FC<TopicCheckboxProps> = ({ topic, onToggle }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleClick = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      await onToggle(topic.id, !topic.is_completed);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`group flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer select-none ${
        topic.is_completed
          ? 'bg-[#16845B]/5 border-[#16845B]/20 dark:border-[#2EA072]/20'
          : 'bg-card border-border hover:border-[#D4D4D2] dark:hover:border-[#383836]'
      } ${isUpdating ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Sleek Square Checkbox */}
        <div
          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
            topic.is_completed
              ? 'bg-[#16845B] border-[#16845B] dark:bg-[#2EA072] dark:border-[#2EA072] text-white'
              : 'border-[#CCCCCC] dark:border-[#40403E] group-hover:border-primary'
          }`}
        >
          {topic.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
        </div>

        <span
          className={`text-xs sm:text-sm font-medium transition-colors ${
            topic.is_completed
              ? 'line-through text-muted-foreground'
              : 'text-foreground'
          }`}
        >
          {topic.title}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${getCategoryBadge(topic.category)}`}>
          {topic.category}
        </span>
        {topic.is_completed && (
          <span className="text-[11px] font-mono text-[#16845B] dark:text-[#2EA072] font-medium hidden sm:inline">
            Done
          </span>
        )}
      </div>
    </div>
  );
};
