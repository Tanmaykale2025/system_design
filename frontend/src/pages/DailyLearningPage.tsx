import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Milestone,
  Target,
  FileEdit,
  FileText,
  Edit3,
  Save,
  CheckCircle2,
  X,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Radio,
} from 'lucide-react';
import { api } from '../services/api';
import { realtime } from '../services/realtime';
import { useRealtime } from '../context/RealtimeContext';
import type { LearningDayDetail } from '../types';
import { TopicCheckbox } from '../components/TopicCheckbox';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { PracticePanel } from '../components/PracticePanel';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { triggerCompletionConfetti, formatDayNumber, getCategoryBadge, levelBadgeClass } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

export const DailyLearningPage: React.FC = () => {
  const { user } = useAuth();
  const { dayNumber } = useParams<{ dayNumber: string }>();
  const navigate = useNavigate();

  const [day, setDay] = useState<LearningDayDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Notes & study hours state
  const [notesText, setNotesText] = useState('');
  const [actualHours, setActualHours] = useState<number>(0.0);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedSuccess, setNotesSavedSuccess] = useState(false);

  // Saved notes display & inline editing state for the Right Column
  const [savedNotesData, setSavedNotesData] = useState<{
    notes: string;
    actualHours: number;
    updatedAt: string;
  } | null>(null);
  const [isEditingRightNotes, setIsEditingRightNotes] = useState(false);

  // Delete notes selection & confirmation state
  const [isDeleteSelectionMode, setIsDeleteSelectionMode] = useState(false);
  const [selectedNoteIndices, setSelectedNoteIndices] = useState<number[]>([]);
  const [confirmDeleteModalOpen, setConfirmDeleteModalOpen] = useState(false);
  const [isDeletingNotesLoading, setIsDeletingNotesLoading] = useState(false);
  const [noteActionFeedback, setNoteActionFeedback] = useState<string | null>(null);
  // Real-time study session stopwatch & live clock context
  const {
    studySeconds,
    isTimerRunning,
    startStudyTimer,
    pauseStudyTimer,
    resetStudyTimer,
    formatStudyTime,
  } = useRealtime();

  // Auto-save real-time sync state
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const isInitialMount = useRef(true);

  const currentDayNum = parseInt(dayNumber || '1', 10);

  const loadDayDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getDayDetail(currentDayNum);
      setDay(res);
      const currentNotes = res.notes?.notes || '';
      const currentHours = res.notes?.actual_study_hours || 0.0;
      setNotesText(currentNotes);
      setActualHours(currentHours);

      if (currentNotes.trim() || currentHours > 0) {
        setSavedNotesData({
          notes: currentNotes,
          actualHours: currentHours,
          updatedAt: res.notes?.updated_at || new Date().toISOString(),
        });
      } else {
        setSavedNotesData(null);
      }
    } catch (err: any) {
      console.error('Error fetching day details:', err);
      setError(err.message || 'Could not load day details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDayDetail();
    setIsEditingRightNotes(false);
    setIsDeleteSelectionMode(false);
    setSelectedNoteIndices([]);
    setConfirmDeleteModalOpen(false);
    setNoteActionFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Real-time synchronization across tabs and clients scoped to active user
    const unsub = realtime.subscribe('*', (msg) => {
      const currentUserId = user ? user.id : 1;
      if (msg.data && msg.data.user_id && msg.data.user_id !== currentUserId) {
        return;
      }

      if (msg.type === 'TOPIC_UPDATED' && day && msg.data.day_id === day.id) {
        setDay((prev) => {
          if (!prev) return prev;
          const updatedTopics = prev.topics.map((t) =>
            t.id === msg.data.topic_id
              ? { ...t, is_completed: msg.data.is_completed, completed_at: msg.data.completed_at }
              : t
          );
          const completedCount = updatedTopics.filter((t) => t.is_completed).length;
          const totalCount = updatedTopics.length;
          const pct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
          return {
            ...prev,
            topics: updatedTopics,
            completed_topics: completedCount,
            remaining_topics: totalCount - completedCount,
            completion_percentage: pct,
            status: completedCount === totalCount ? 'Completed' : completedCount > 0 ? 'In Progress' : 'Not Started',
          };
        });
      } else if (msg.type === 'NOTES_UPDATED' && day && msg.data.day_id === day.id) {
        setSavedNotesData({
          notes: msg.data.notes,
          actualHours: msg.data.actual_study_hours,
          updatedAt: msg.data.updated_at || new Date().toISOString(),
        });
      } else if (msg.type === 'NOTES_DELETED' && day && msg.data.day_id === day.id) {
        setSavedNotesData(null);
      }
    });

    const handleUserChanged = () => {
      loadDayDetail();
    };
    window.addEventListener('sd:user_changed', handleUserChanged);

    return () => {
      unsub();
      window.removeEventListener('sd:user_changed', handleUserChanged);
    };
  }, [dayNumber]);

  // Debounced real-time auto-save for notes & actual hours
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (!day || loading) return;
    if (
      notesText === (savedNotesData?.notes || '') &&
      actualHours === (savedNotesData?.actualHours || 0)
    ) {
      return;
    }

    setAutoSaveStatus('saving');
    const timer = setTimeout(async () => {
      try {
        const updated = await api.updateNotes(day.id, {
          notes: notesText,
          actual_study_hours: actualHours,
        });
        setSavedNotesData({
          notes: updated.notes,
          actualHours: updated.actual_study_hours !== undefined ? updated.actual_study_hours : actualHours,
          updatedAt: updated.updated_at || new Date().toISOString(),
        });
        setAutoSaveStatus('saved');
        setTimeout(() => setAutoSaveStatus('idle'), 2500);
      } catch (e) {
        console.warn('Real-time auto-save error:', e);
        setAutoSaveStatus('idle');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [notesText, actualHours]);

  const handleLogTimerToHours = async () => {
    if (!day) return;
    const elapsedHours = Math.round((studySeconds / 3600) * 10) / 10;
    const additional = Math.max(elapsedHours, 0.1);
    const newHours = Math.round((actualHours + additional) * 10) / 10;
    setActualHours(newHours);
    try {
      const updated = await api.updateNotes(day.id, {
        notes: notesText,
        actual_study_hours: newHours,
      });
      setSavedNotesData({
        notes: updated.notes,
        actualHours: updated.actual_study_hours !== undefined ? updated.actual_study_hours : newHours,
        updatedAt: updated.updated_at || new Date().toISOString(),
      });
      resetStudyTimer();
      setNotesSavedSuccess(true);
      setTimeout(() => setNotesSavedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to log timer hours:', err);
    }
  };

  // Handle individual topic checkbox toggle
  const handleToggleTopic = async (topicId: number, nextStatus: boolean) => {
    if (!day) return;

    try {
      // 1. Fire API immediately to persist in database
      await api.updateTopicProgress(topicId, nextStatus);

      // 2. Dynamically update local state immediately
      const updatedTopics = day.topics.map((t) =>
        t.id === topicId
          ? { ...t, is_completed: nextStatus, completed_at: nextStatus ? new Date().toISOString() : null }
          : t
      );

      const completedCount = updatedTopics.filter((t) => t.is_completed).length;
      const totalCount = updatedTopics.length;
      const remainingCount = totalCount - completedCount;
      const pct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

      let nextDayStatus = day.status;
      if (completedCount === totalCount && totalCount > 0) {
        nextDayStatus = 'Completed';
        triggerCompletionConfetti();
      } else if (completedCount > 0) {
        nextDayStatus = 'In Progress';
      } else {
        nextDayStatus = 'Not Started';
      }

      setDay({
        ...day,
        topics: updatedTopics,
        completed_topics: completedCount,
        remaining_topics: remainingCount,
        completion_percentage: pct,
        status: nextDayStatus,
      });
    } catch (err: any) {
      console.error('Failed to toggle topic:', err);
      alert('Failed to update topic progress. Please try again.');
    }
  };

  // Handle save notes & actual hours
  const handleSaveNotes = async () => {
    if (!day) return;
    try {
      setSavingNotes(true);
      const updated = await api.updateNotes(day.id, {
        notes: notesText,
        actual_study_hours: actualHours,
      });

      // Update saved notes display state immediately
      setSavedNotesData({
        notes: updated.notes || notesText,
        actualHours: updated.actual_study_hours !== undefined ? updated.actual_study_hours : actualHours,
        updatedAt: updated.updated_at || new Date().toISOString(),
      });

      setIsEditingRightNotes(false);
      setNotesSavedSuccess(true);
      setTimeout(() => setNotesSavedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to save notes:', err);
      alert('Failed to save notes and study hours.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleCancelRightEdit = () => {
    if (savedNotesData) {
      setNotesText(savedNotesData.notes);
      setActualHours(savedNotesData.actualHours);
    }
    setIsEditingRightNotes(false);
  };

  // Derive individual note lines/takeaways from saved notes
  const noteItems = savedNotesData?.notes
    ? savedNotesData.notes
        .split(/\r?\n+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const toggleSelectNote = (index: number) => {
    setSelectedNoteIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleSelectAllNotes = () => {
    if (selectedNoteIndices.length === noteItems.length) {
      setSelectedNoteIndices([]);
    } else {
      setSelectedNoteIndices(noteItems.map((_, i) => i));
    }
  };

  const handleExecuteDelete = async (indicesToDelete: number[]) => {
    if (!day || !savedNotesData) return;
    try {
      setIsDeletingNotesLoading(true);
      const remaining = noteItems.filter((_, idx) => !indicesToDelete.includes(idx));
      const newNotesText = remaining.join('\n\n');

      const updated = await api.updateNotes(day.id, {
        notes: newNotesText,
        actual_study_hours: savedNotesData.actualHours,
      });

      setNotesText(newNotesText);
      if (newNotesText.trim() || (updated.actual_study_hours !== undefined && updated.actual_study_hours > 0)) {
        setSavedNotesData({
          notes: newNotesText,
          actualHours: updated.actual_study_hours || 0,
          updatedAt: updated.updated_at || new Date().toISOString(),
        });
      } else {
        setSavedNotesData(null);
      }

      setIsDeleteSelectionMode(false);
      setSelectedNoteIndices([]);
      setConfirmDeleteModalOpen(false);
      setNoteActionFeedback(
        indicesToDelete.length === 1
          ? 'Note deleted successfully.'
          : `${indicesToDelete.length} notes deleted successfully.`
      );
      setTimeout(() => setNoteActionFeedback(null), 3000);
    } catch (err) {
      console.error('Failed to delete note(s):', err);
      alert('Failed to delete note(s). Please try again.');
    } finally {
      setIsDeletingNotesLoading(false);
    }
  };

  const formatUpdatedTime = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono text-muted-foreground">Loading Day {currentDayNum}...</p>
      </div>
    );
  }

  if (error || !day) {
    return (
      <div className="p-8 text-center rounded-xl border border-error/30 bg-error/5 max-w-lg mx-auto my-12">
        <h3 className="text-base font-semibold text-error mb-2">Error Loading Day</h3>
        <p className="text-xs text-muted-foreground mb-4">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isDayFullyCompleted = day.completed_topics === day.total_topics && day.total_topics > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ============================================================
          Top Bar: Minimal Breadcrumb & Day Prev/Next Controls
         ============================================================ */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>ROADMAP</span>
        </Link>

        {/* Previous / Next Day Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            disabled={!day.prev_day}
            onClick={() => day.prev_day && navigate(`/day/${day.prev_day}`)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              day.prev_day
                ? 'bg-card border-border hover:bg-muted text-foreground shadow-subtle'
                : 'opacity-40 cursor-not-allowed border-border/50 text-muted-foreground'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <span className="font-mono text-xs px-2 text-muted-foreground">
            {day.day_number} / 30
          </span>

          <button
            disabled={!day.next_day}
            onClick={() => day.next_day && navigate(`/day/${day.next_day}`)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              day.next_day
                ? 'bg-card border-border hover:bg-muted text-foreground shadow-subtle'
                : 'opacity-40 cursor-not-allowed border-border/50 text-muted-foreground'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ============================================================
          Day Header Card (Clean & Sophisticated)
         ============================================================ */}
      <div className="p-5 sm:p-6 rounded-xl border border-border bg-card shadow-subtle space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
              <span>{formatDayNumber(day.day_number)}</span>
              <span>·</span>
              <span>WEEK {day.week_number}</span>
              <span>·</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${getCategoryBadge(day.category)}`}>
                {day.category}
              </span>
              <span>·</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${levelBadgeClass(day.level)}`}>
                {day.level.toUpperCase()}
              </span>
              <span>·</span>
              <div className="flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3" />
                <span>{day.planned_hours}h</span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {day.title}
            </h1>
          </div>

          <div className="shrink-0 self-start">
            <StatusBadge status={day.status} />
          </div>
        </div>

        {/* Progress summary & hairline progress bar */}
        <div className="pt-3 border-t border-border/60 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{day.completed_topics}</span>
              <span>of {day.total_topics} topics completed</span>
              <span>({day.remaining_topics} remaining)</span>
            </div>
            <span className="font-bold text-foreground">
              {day.completion_percentage.toFixed(0)}%
            </span>
          </div>

          <ProgressBar
            percentage={day.completion_percentage}
            height="h-1.5"
            colorScheme={isDayFullyCompleted ? 'emerald' : 'primary'}
          />

          {isDayFullyCompleted && (
            <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#16845B] dark:text-[#2EA072] bg-[#16845B]/8 dark:bg-[#2EA072]/10 px-3 py-1.5 rounded-lg border border-[#16845B]/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All topics completed for {formatDayNumber(day.day_number)}. Ready for the next day!</span>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          Two-Column Layout: Left Workspace (7 cols) + Right Column (5 cols)
         ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Checklist, Notes Form, Milestone (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Checklist */}
          <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-foreground tracking-tight">Required Topics Checklist</h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Check off topics as you finish them. Automatically saved to database.
                </p>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {day.completed_topics}/{day.total_topics}
              </span>
            </div>

            <div className="space-y-2">
              {day.topics.map((topic) => (
                <TopicCheckbox
                  key={topic.id}
                  topic={topic}
                  onToggle={handleToggleTopic}
                />
              ))}
            </div>
          </div>

          {/* Homework & Quiz for revision */}
          <PracticePanel
            key={day.day_number}
            dayNumber={day.day_number}
            level={day.level}
            homework={day.homework}
            quiz={day.quiz}
          />

          {/* Daily Milestone & Expected Outcomes (Notion Style Callout) */}
          <div className="space-y-3">
            {day.milestone && (
              <div className="p-4 rounded-xl border-l-2 border-primary border-t border-r border-b border-border bg-card shadow-subtle space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Milestone className="w-3.5 h-3.5" />
                  <span>Daily Milestone</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {day.milestone}
                </p>
              </div>
            )}

            {day.expected_outcomes && (
              <div className="p-4 rounded-xl border-l-2 border-[#16845B] dark:border-[#2EA072] border-t border-r border-b border-border bg-card shadow-subtle space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16845B] dark:text-[#2EA072]">
                  <Target className="w-3.5 h-3.5" />
                  <span>Expected Outcomes</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {day.expected_outcomes}
                </p>
              </div>
            )}
          </div>

          {/* Notes & Hours Input Card (Left Form) */}
          <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileEdit className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground tracking-tight">Record Notes & Hours</h3>
              </div>
              <div className="flex items-center gap-2">
                {autoSaveStatus === 'saving' && (
                  <span className="text-[11px] font-mono text-amber-500 animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    Syncing in real time...
                  </span>
                )}
                {autoSaveStatus === 'saved' && (
                  <span className="text-[11px] font-mono text-[#16845B] dark:text-[#2EA072] flex items-center gap-1 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Real-time synced
                  </span>
                )}
                {notesSavedSuccess && (
                  <span className="text-xs font-mono text-[#16845B] dark:text-[#2EA072] font-semibold animate-pulse flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                  </span>
                )}
              </div>
            </div>

            {/* Actual Hours Input */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/30 border border-border">
              <div>
                <label className="block text-xs font-medium text-foreground">
                  Actual Study Hours Spent
                </label>
                <span className="text-[11px] text-muted-foreground">Default planned: 3.5h</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={actualHours}
                  onChange={(e) => setActualHours(parseFloat(e.target.value) || 0)}
                  className="w-16 px-2 py-1 rounded border border-border bg-card text-xs font-mono font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary text-center"
                />
                <span className="text-xs font-mono text-muted-foreground">hrs</span>

                {/* Quick Presets */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3.5].map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setActualHours(hrs)}
                      className="px-1.5 py-0.5 rounded text-[10px] font-mono border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                    >
                      {hrs}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notes Textarea */}
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                Personal Notes & Architectural Takeaways
              </label>
              <textarea
                rows={4}
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Document your architecture notes, tradeoffs, system bottlenecks, or sample interview questions..."
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50 resize-y leading-relaxed font-sans"
              />
            </div>

            <button
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingNotes ? 'Saving...' : 'Save Notes & Hours'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Stopwatch + Hourly Schedule Timeline + SAVED NOTES (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 0. Real-Time Live Study Session Stopwatch */}
          <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 dark:bg-primary/10 shadow-subtle space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-primary/10">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-primary animate-pulse" />
                <h3 className="text-sm font-bold text-foreground tracking-tight">Real-Time Study Session</h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-primary/15 text-primary border border-primary/20">
                <Radio className="w-2.5 h-2.5 animate-ping" />
                {isTimerRunning ? 'RECORDING LIVE' : 'STOPWATCH'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Digital Stopwatch Display */}
              <div className="flex items-baseline gap-1.5 font-mono">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {formatStudyTime(studySeconds)}
                </span>
                <span className="text-[11px] text-muted-foreground uppercase">Elapsed</span>
              </div>

              {/* Timer Controls */}
              <div className="flex items-center gap-1.5">
                {isTimerRunning ? (
                  <button
                    type="button"
                    onClick={pauseStudyTimer}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-card hover:bg-muted text-foreground transition-colors"
                  >
                    <Pause className="w-3.5 h-3.5 text-amber-500" />
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startStudyTimer(day.day_number)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-white hover:bg-primary-hover shadow-subtle transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{studySeconds > 0 ? 'Resume' : 'Start Session'}</span>
                  </button>
                )}

                {studySeconds > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleLogTimerToHours}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#16845B]/40 bg-[#16845B]/10 hover:bg-[#16845B]/20 text-[#16845B] dark:text-[#2EA072] transition-colors"
                      title="Add elapsed timer to your actual logged hours and save"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Log to Hours</span>
                    </button>

                    <button
                      type="button"
                      onClick={resetStudyTimer}
                      className="p-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      title="Reset stopwatch"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 1. Hourly Study Schedule Timeline */}
          <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <h3 className="text-sm font-bold text-foreground tracking-tight">Hourly Study Schedule</h3>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                3.5h Total
              </span>
            </div>

            <ScheduleTimeline tasks={day.tasks} resources={day.resources} />
          </div>

          {/* ============================================================
              2. SAVED NOTES COLUMN (Directly Below Hourly Study Schedule)
             ============================================================ */}
          <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-border/60">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#16845B] dark:text-[#2EA072]" />
                <h3 className="text-sm font-bold text-foreground tracking-tight">Saved Study Notes</h3>
              </div>

              {/* Action Buttons: Edit Note & Delete Option */}
              {savedNotesData && !isEditingRightNotes && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingRightNotes(true);
                      setIsDeleteSelectionMode(false);
                      setConfirmDeleteModalOpen(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-border hover:bg-muted text-foreground transition-colors shadow-subtle"
                    title="Edit study notes and hours"
                  >
                    <Edit3 className="w-3 h-3 text-primary" />
                    <span>Edit Note</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (noteItems.length <= 1) {
                        // If single note or empty text with hours, open direct confirm
                        setSelectedNoteIndices(noteItems.length === 1 ? [0] : []);
                        setConfirmDeleteModalOpen(true);
                      } else {
                        // Toggle selection mode
                        setIsDeleteSelectionMode(!isDeleteSelectionMode);
                        setSelectedNoteIndices([]);
                        setConfirmDeleteModalOpen(false);
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors shadow-subtle ${
                      isDeleteSelectionMode
                        ? 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400'
                        : 'border-border/80 hover:border-red-500/30 hover:bg-red-500/10 text-muted-foreground hover:text-red-600 dark:hover:text-red-400'
                    }`}
                    title="Select and delete note(s)"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>

            {/* Note Action Feedback Banner (e.g., Note deleted successfully) */}
            {noteActionFeedback && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#16845B]/10 border border-[#16845B]/20 text-[#16845B] dark:text-[#2EA072] text-xs font-medium animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{noteActionFeedback}</span>
              </div>
            )}

            {/* If in edit mode on the right side */}
            {isEditingRightNotes ? (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">Edit Saved Details</span>
                  <button
                    type="button"
                    onClick={handleCancelRightEdit}
                    className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Cancel
                  </button>
                </div>

                {/* Edit Actual Hours */}
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-muted/40 border border-border text-xs">
                  <span className="font-medium text-foreground">Study Hours:</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={actualHours}
                      onChange={(e) => setActualHours(parseFloat(e.target.value) || 0)}
                      className="w-16 px-2 py-1 rounded border border-border bg-card text-xs font-mono font-semibold text-center focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <span className="font-mono text-muted-foreground">hrs</span>
                    {[1, 2, 3.5].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setActualHours(h)}
                        className="px-1.5 py-0.5 rounded text-[10px] font-mono border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                </div>

                {/* Edit Notes Textarea */}
                <div>
                  <textarea
                    rows={5}
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    placeholder="Document your architecture notes, tradeoffs, system bottlenecks (each line becomes an individual note)..."
                    className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-y font-sans leading-relaxed"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Tip: Separate points onto new lines to manage and delete each note individually.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCancelRightEdit}
                    className="px-3 py-1.5 rounded-md border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-primary text-white text-xs font-medium hover:bg-primary-hover disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingNotes ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            ) : savedNotesData ? (
              /* Display mode when notes are saved */
              <div className="space-y-3 animate-in fade-in duration-150">
                {/* Telemetry pill row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-[#16845B]/10 text-[#16845B] dark:text-[#2EA072] border border-[#16845B]/20">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{savedNotesData.actualHours} hrs logged</span>
                  </div>

                  <span className="text-[11px] font-mono text-muted-foreground">
                    Saved {formatUpdatedTime(savedNotesData.updatedAt)}
                  </span>
                </div>

                {/* Inline Confirmation Dialog for Deleting Selected Note(s) */}
                {confirmDeleteModalOpen && (
                  <div className="p-3.5 rounded-lg border border-red-500/30 bg-red-500/10 space-y-2.5 animate-in fade-in duration-150">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>
                        {selectedNoteIndices.length === 0
                          ? 'Delete this saved note?'
                          : selectedNoteIndices.length === 1
                          ? 'Delete this particular note?'
                          : `Delete ${selectedNoteIndices.length} selected notes?`}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      This action will remove the selected note entry from your day records.
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteModalOpen(false)}
                        className="px-2.5 py-1 rounded text-xs border border-border bg-card text-muted-foreground hover:text-foreground"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExecuteDelete(selectedNoteIndices.length > 0 ? selectedNoteIndices : [0])}
                        disabled={isDeletingNotesLoading}
                        className="px-3 py-1 rounded text-xs font-medium bg-red-600 hover:bg-red-700 text-white flex items-center gap-1 shadow-sm disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{isDeletingNotesLoading ? 'Deleting...' : 'Confirm Delete'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* SELECTION MODE: Select Particular Note(s) to Delete */}
                {isDeleteSelectionMode ? (
                  <div className="space-y-2.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-muted/40 border border-border text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-foreground">Select note to delete:</span>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          ({selectedNoteIndices.length} of {noteItems.length} selected)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleSelectAllNotes}
                          className="px-2 py-0.5 rounded text-[11px] font-medium border border-border bg-card hover:bg-muted text-foreground transition-colors"
                        >
                          {selectedNoteIndices.length === noteItems.length ? 'Deselect All' : 'Select All'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsDeleteSelectionMode(false);
                            setSelectedNoteIndices([]);
                            setConfirmDeleteModalOpen(false);
                          }}
                          className="p-1 rounded text-muted-foreground hover:text-foreground"
                          title="Close selection"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Note Items with Selection Checkbox */}
                    <div className="space-y-2">
                      {noteItems.map((note, idx) => {
                        const isSelected = selectedNoteIndices.includes(idx);
                        return (
                          <div
                            key={idx}
                            onClick={() => toggleSelectNote(idx)}
                            className={`group flex items-start gap-3 p-3 rounded-lg border text-xs sm:text-sm cursor-pointer transition-all ${
                              isSelected
                                ? 'border-red-500/50 bg-red-500/10 text-foreground shadow-subtle ring-1 ring-red-500/20'
                                : 'border-border/80 bg-card hover:border-border text-foreground hover:bg-muted/20'
                            }`}
                          >
                            <div className="pt-0.5 shrink-0">
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-red-600 dark:text-red-400" />
                              ) : (
                                <Square className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                              )}
                            </div>
                            <div className="flex-1 whitespace-pre-wrap leading-relaxed font-sans select-none">
                              {note}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Action Bar for Selection Mode */}
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsDeleteSelectionMode(false);
                          setSelectedNoteIndices([]);
                        }}
                        className="px-3 py-1.5 rounded-md border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteModalOpen(true)}
                        disabled={selectedNoteIndices.length === 0}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium shadow-subtle transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Selected ({selectedNoteIndices.length})</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* NORMAL DISPLAY MODE: List of notes with individual delete button */
                  <div className="space-y-2.5">
                    {noteItems.length > 0 ? (
                      noteItems.map((note, idx) => (
                        <div
                          key={idx}
                          className="group relative flex items-start justify-between gap-3 p-3 rounded-lg bg-muted/20 border border-border hover:border-border/90 hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-start gap-2.5 flex-1 min-w-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary/70 mt-2 shrink-0" />
                            <p className="whitespace-pre-wrap text-xs sm:text-sm text-foreground leading-relaxed font-sans select-text">
                              {note}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedNoteIndices([idx]);
                              setConfirmDeleteModalOpen(true);
                            }}
                            className="opacity-70 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 text-muted-foreground transition-all shrink-0"
                            title="Delete this particular note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-3.5 rounded-lg bg-muted/20 border border-border">
                        <p className="text-xs text-muted-foreground italic">
                          No written notes entered yet. Study hours ({savedNotesData.actualHours}h) are recorded. Click "Edit Note" to add details.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Empty state if nothing has been saved yet */
              <div className="p-6 text-center rounded-lg border border-dashed border-border/80 bg-muted/10 space-y-2.5">
                <FileText className="w-6 h-6 text-muted-foreground/60 mx-auto" />
                <div>
                  <p className="text-xs font-medium text-foreground">No notes saved for this day yet</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Save your personal architectural takeaways and actual hours to view them here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingRightNotes(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs font-medium bg-card hover:bg-muted text-foreground transition-colors shadow-subtle"
                >
                  <Plus className="w-3.5 h-3.5 text-primary" />
                  <span>Add Notes & Hours</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
