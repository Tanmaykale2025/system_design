import React, { useState, useEffect } from 'react';
import { Filter, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import type { DashboardOverview, DayStatus } from '../types';
import { AdventDayCard } from '../components/AdventDayCard';
import { ProgressBar } from '../components/ProgressBar';
import { RoadmapGuestOverview } from '../components/RoadmapGuestOverview';
import { useAuth } from '../context/AuthContext';
import { realtime } from '../services/realtime';

export const HomeDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeWeekFilter, setActiveWeekFilter] = useState<number | 'all'>('all');
  const [activeStatusFilter, setActiveStatusFilter] = useState<DayStatus | 'all'>('all');

  const loadDashboard = async (silent = false) => {
    if (!isAuthenticated) return;
    try {
      if (!silent) setLoading(true);
      setError(null);
      const res = await api.getDashboardOverview();
      setData(res);
    } catch (err: any) {
      console.error('Failed to load dashboard:', err);
      if (!silent) setError(err.message || 'Failed to load curriculum roadmap.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    loadDashboard(false);

    // Live real-time updates across tabs and clients scoped to active user
    const unsub = realtime.subscribe('*', (msg) => {
      if (['TOPIC_UPDATED', 'NOTES_UPDATED', 'NOTES_DELETED'].includes(msg.type)) {
        const currentUserId = user ? user.id : 1;
        if (!msg.data.user_id || msg.data.user_id === currentUserId) {
          loadDashboard(true);
        }
      }
    });

    const handleUserChanged = () => {
      loadDashboard(false);
    };
    window.addEventListener('sd:user_changed', handleUserChanged);

    return () => {
      unsub();
      window.removeEventListener('sd:user_changed', handleUserChanged);
    };
  }, [isAuthenticated]);

  // Guest view when not signed in: Only roadmap overview, no cards, no reports, no reminders
  if (!isAuthenticated) {
    return <RoadmapGuestOverview />;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono text-muted-foreground">Loading curriculum roadmap...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center rounded-xl border border-error/30 bg-error/5 max-w-lg mx-auto my-12">
        <h3 className="text-base font-semibold text-error mb-2">Unable to Load Roadmap</h3>
        <p className="text-xs text-muted-foreground mb-4">{error || 'Network error'}</p>
        <button
          onClick={() => loadDashboard(false)}
          className="px-4 py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Filter days
  const filteredDays = data.days.filter((day) => {
    if (activeWeekFilter !== 'all' && day.week_number !== activeWeekFilter) {
      return false;
    }
    if (activeStatusFilter !== 'all' && day.status !== activeStatusFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* ============================================================
          Page Header & Compact Overall Progress Summary
         ============================================================ */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              30-Day System Design Roadmap
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Curated roadmap covering High-Level Architecture, Low-Level Design Patterns, and Scalability.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs text-muted-foreground">
            <span>Overall Completion:</span>
            <span className="font-semibold text-foreground text-sm">{data.overall_percentage}%</span>
          </div>
        </div>

        {/* Personalized Roadmap Account Status Banner */}
        {user && (
          <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 text-xs text-foreground">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Personalized roadmap active for <strong className="font-semibold text-foreground">{user.full_name}</strong> ({user.email}). All topic checkboxes and progress are saved to your account.
              </span>
            </div>
          </div>
        )}

        {/* Compact Hairline Progress Bar */}
        <ProgressBar percentage={data.overall_percentage} height="h-1.5" />
      </div>

      {/* ============================================================
          Compact Linear-Style KPI Tiles (No oversized gradients)
         ============================================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Completed Topics */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Completed Topics</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-[#16845B] dark:text-[#2EA072]">
              {data.completed_topics}
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              of {data.total_topics}
            </span>
          </div>
        </div>

        {/* Remaining Topics */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Remaining Topics</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-foreground">
              {data.remaining_topics}
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">pending</span>
          </div>
        </div>

        {/* Completed Days */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Completed Days</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-foreground">
              {data.completed_days}
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              / 30 days
            </span>
          </div>
        </div>

        {/* Current Streak */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Active Streak</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-[#D49A36] dark:text-[#E5AA45]">
              {data.current_streak}d
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">consecutive</span>
          </div>
        </div>
      </div>

      {/* ============================================================
          Filters & Controls: Linear-style Segmented Controls
         ============================================================ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        {/* Week Segmented Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-lg border border-border bg-muted/40 max-w-full">
          <button
            onClick={() => setActiveWeekFilter('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeWeekFilter === 'all'
                ? 'bg-card text-foreground font-semibold shadow-subtle'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All Days (30)
          </button>
          {[
            { num: 1, label: 'W1: HLD Basics' },
            { num: 2, label: 'W2: Advanced HLD' },
            { num: 3, label: 'W3: LLD Patterns' },
            { num: 4, label: 'W4: UML & Cases' },
          ].map((wk) => (
            <button
              key={wk.num}
              onClick={() => setActiveWeekFilter(wk.num)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeWeekFilter === wk.num
                  ? 'bg-card text-foreground font-semibold shadow-subtle'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {wk.label}
            </button>
          ))}
        </div>

        {/* Status Filter dropdown */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground self-end sm:self-auto">
          <Filter className="w-3.5 h-3.5" />
          <select
            value={activeStatusFilter}
            onChange={(e) => setActiveStatusFilter(e.target.value as any)}
            className="px-2.5 py-1 rounded-md bg-card border border-border text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-subtle"
          >
            <option value="all">All Statuses</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Not Started">Not Started</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Missed">Missed</option>
          </select>
        </div>
      </div>

      {/* ============================================================
          30-Day Advent Calendar Grid (3D Flip Cards)
         ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {filteredDays.map((day) => (
          <AdventDayCard key={day.id} day={day} />
        ))}
      </div>

      {filteredDays.length === 0 && (
        <div className="text-center py-12 bg-card rounded-xl border border-border text-muted-foreground text-xs font-mono">
          No learning days match the selected filter.
        </div>
      )}
    </div>
  );
};
