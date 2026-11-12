import React from 'react';
import {
  Clock,
  ExternalLink,
  FileText,
  PlayCircle,
  BookOpen,
  Code2,
  MousePointerClick,
  Library,
} from 'lucide-react';
import type { DailyTask, StudyResource } from '../types';

interface ScheduleTimelineProps {
  tasks: DailyTask[];
  resources?: StudyResource[];
}

const TYPE_META: Record<string, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  article: { label: 'Article', Icon: FileText },
  video: { label: 'Video', Icon: PlayCircle },
  docs: { label: 'Docs', Icon: BookOpen },
  repo: { label: 'GitHub', Icon: Code2 },
  interactive: { label: 'Interactive', Icon: MousePointerClick },
  book: { label: 'Book', Icon: Library },
};

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({ tasks, resources = [] }) => {
  return (
    <div className="space-y-2.5">
      {tasks.map((task) => {
        const sessionResources = resources.filter((r) => r.session_number === task.session_number);
        return (
          <div
            key={task.id}
            className="p-3.5 rounded-lg border border-border bg-card shadow-subtle space-y-2 hover:border-[#D4D4D2] dark:hover:border-[#383836] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-[4px] bg-muted font-mono font-bold text-[11px] text-foreground flex items-center justify-center shrink-0">
                  {task.session_number}
                </span>
                <h4 className="font-semibold text-xs text-foreground tracking-tight">
                  {task.title}
                </h4>
              </div>

              <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground shrink-0">
                <Clock className="w-3 h-3" />
                <span>{task.planned_minutes}m</span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed pl-7">
              {task.activity_description}
            </p>

            {task.related_topics && (
              <div className="pl-7 text-[11px] font-mono text-muted-foreground flex items-center gap-1.5 pt-1">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">Focus:</span>
                <span className="text-foreground/90 font-sans line-clamp-1">{task.related_topics}</span>
              </div>
            )}

            {sessionResources.length > 0 && (
              <div className="pl-7 pt-1.5 space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-mono">
                  Resources to study
                </div>
                <ul className="space-y-1">
                  {sessionResources.map((r) => {
                    const meta = TYPE_META[r.resource_type] ?? TYPE_META.article;
                    return (
                      <li key={r.id}>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start gap-2 p-2 rounded-md border border-border/70 bg-muted/20 hover:bg-muted/50 hover:border-primary/40 transition-colors"
                        >
                          <meta.Icon className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                          <span className="flex-1 min-w-0">
                            <span className="block text-xs font-medium text-foreground group-hover:text-primary leading-snug">
                              {r.title}
                            </span>
                            <span className="flex flex-wrap items-center gap-x-1.5 text-[10px] font-mono text-muted-foreground">
                              <span>{meta.label}</span>
                              <span>·</span>
                              <span>~{r.est_minutes}m</span>
                              {r.topic_title && (
                                <>
                                  <span>·</span>
                                  <span className="font-sans text-foreground/70">{r.topic_title}</span>
                                </>
                              )}
                            </span>
                          </span>
                          <ExternalLink className="w-3 h-3 mt-0.5 text-muted-foreground group-hover:text-primary shrink-0" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
