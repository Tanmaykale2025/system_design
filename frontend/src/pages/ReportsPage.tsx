import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import {
  ChevronRight,
  CheckCircle2,
  ListTodo,
  AlertTriangle,
  Award,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { api } from '../services/api';
import type { AnalyticsResponse } from '../types';
import { ProgressBar } from '../components/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { realtime } from '../services/realtime';

export const ReportsPage: React.FC = () => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);
      const res = await api.getAnalytics();
      setData(res);
    } catch (err: any) {
      console.error('Failed to load analytics:', err);
      if (!silent) setError(err.message || 'Failed to fetch analytics.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics(false);

    // Live update analytics when topics or hours are recorded for this user
    const unsub = realtime.subscribe('*', (msg) => {
      if (['TOPIC_UPDATED', 'NOTES_UPDATED', 'NOTES_DELETED'].includes(msg.type)) {
        const currentUserId = user ? user.id : 1;
        if (!msg.data.user_id || msg.data.user_id === currentUserId) {
          loadAnalytics(true);
        }
      }
    });

    const handleUserChanged = () => {
      loadAnalytics(false);
    };
    window.addEventListener('sd:user_changed', handleUserChanged);

    return () => {
      unsub();
      window.removeEventListener('sd:user_changed', handleUserChanged);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono text-muted-foreground">Calculating curriculum telemetry...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center rounded-xl border border-error/30 bg-error/5 max-w-lg mx-auto my-12">
        <h3 className="text-base font-semibold text-error mb-2">Error Loading Reports</h3>
        <p className="text-xs text-muted-foreground mb-4">{error}</p>
        <button
          onClick={() => loadAnalytics(false)}
          className="px-4 py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  const { kpis, donut_chart, daily_bars, weekly_progress, category_comparison, activity_history, hours_analysis } = data;

  const tooltipStyle = {
    backgroundColor: '#181817',
    border: '1px solid #262624',
    borderRadius: '6px',
    color: '#EDEDED',
    fontSize: '11px',
    fontFamily: 'monospace',
    padding: '6px 10px',
  };

  const donutColors = ['#16845B', '#5146D8'];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Reports & Analytics
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Real-time metrics, completion distributions, and study hour telemetry calculated live from database.
        </p>

        {/* User Specific Status Pill */}
        {isAuthenticated && user ? (
          <div className="mt-3 flex items-center gap-2 p-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 text-xs text-foreground">
            <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Telemetry and velocity analytics specifically for <strong className="font-semibold text-foreground">{user.full_name}</strong> ({user.email}).
            </span>
          </div>
        ) : (
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-primary/25 bg-primary/5 text-xs">
            <div className="flex items-center gap-2.5 text-foreground">
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <span>
                Viewing default telemetry. <strong>Sign in</strong> or <strong>create an account</strong> to view your own personalized metrics, velocity, and completion trends.
              </span>
            </div>
            <button
              onClick={() => openAuthModal('login')}
              className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-medium text-xs whitespace-nowrap self-start sm:self-auto transition-colors shadow-subtle"
            >
              Sign In / Register
            </button>
          </div>
        )}
      </div>

      {/* ============================================================
          6 KPI Cards (Clean Linear/Stripe Tabular Hierarchy)
         ============================================================ */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Topics */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Total Topics</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-foreground">{kpis.total_topics}</div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">Curriculum</span>
        </div>

        {/* Completed Topics */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Completed</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#16845B] dark:text-[#2EA072]">{kpis.completed_topics}</div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">{kpis.overall_percentage}%</span>
        </div>

        {/* Remaining Topics */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Remaining</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-foreground">{kpis.remaining_topics}</div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">Pending</span>
        </div>

        {/* Overall Percentage */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Progress</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#5146D8] dark:text-[#6D64E8]">{kpis.overall_percentage}%</div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">Curriculum</span>
        </div>

        {/* Completed Days */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Days Done</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-foreground">
            {kpis.completed_days} <span className="text-xs font-normal text-muted-foreground">/ 30</span>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">100% Days</span>
        </div>

        {/* Actual Study Hours */}
        <div className="p-4 rounded-xl border border-border bg-card shadow-subtle flex flex-col justify-between">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Actual Hours</span>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-foreground">{kpis.total_actual_hours}h</div>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">Target: {kpis.total_planned_hours}h</span>
        </div>
      </div>

      {/* ============================================================
          Charts Row 1: Donut Breakdown (5 cols) + Weekly Progress (7 cols)
         ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Donut Chart - Completed vs Remaining */}
        <div className="lg:col-span-5 p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-foreground tracking-tight">1. Curriculum Topic Breakdown</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Proportion of completed topics vs remaining backlog
            </p>
          </div>

          <div className="h-56 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donut_chart}
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="transparent"
                >
                  {donut_chart.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={donutColors[index % donutColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Figure */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold font-mono">{kpis.overall_percentage}%</span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase">Done</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 text-center font-mono">
            <div className="p-2 rounded bg-muted/40">
              <div className="text-xs font-bold text-[#16845B] dark:text-[#2EA072]">{kpis.completed_topics} Completed</div>
            </div>
            <div className="p-2 rounded bg-muted/40">
              <div className="text-xs font-bold text-foreground">{kpis.remaining_topics} Remaining</div>
            </div>
          </div>
        </div>

        {/* Chart 2: Weekly Progress (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-foreground tracking-tight">2. Weekly Progress Breakdown</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Completed vs Total curriculum topics across the 4 weeks
              </p>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly_progress} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
                <XAxis dataKey="week" stroke="#8E8E8E" fontSize={11} fontFamily="monospace" />
                <YAxis stroke="#8E8E8E" fontSize={11} fontFamily="monospace" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="completed_topics" name="Completed Topics" fill="#16845B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="total_topics" name="Total Topics" fill="#5146D8" radius={[3, 3, 0, 0]} opacity={0.3} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Weekly Stats */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-border/60 text-center font-mono text-xs">
            {weekly_progress.map((w) => (
              <div key={w.week_number} className="p-1.5 rounded bg-muted/30 border border-border/50">
                <div className="text-[10px] text-muted-foreground">{w.week}</div>
                <div className="font-bold text-foreground mt-0.5">{w.percentage.toFixed(0)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================
          Chart 3: Daily Topic Completion (All 30 Days)
         ============================================================ */}
      <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h3 className="font-bold text-sm text-foreground tracking-tight">3. Daily Topic Completion (Days 1–30)</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Total number of topics finished per individual day
            </p>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">30 Days</span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily_bars} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
              <XAxis dataKey="day" stroke="#8E8E8E" fontSize={10} fontFamily="monospace" interval={2} />
              <YAxis stroke="#8E8E8E" fontSize={11} fontFamily="monospace" allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="completed" name="Completed Topics" fill="#5146D8" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ============================================================
          Charts Row 3: HLD vs LLD (5 cols) + Activity History (7 cols)
         ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 4: HLD vs LLD Comparison */}
        <div className="lg:col-span-5 p-5 rounded-xl border border-border bg-card shadow-subtle space-y-5">
          <div>
            <h3 className="font-bold text-sm text-foreground tracking-tight">4. HLD vs LLD Progress</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              High-Level Architecture vs Low-Level Object Oriented Design
            </p>
          </div>

          <div className="space-y-4">
            {category_comparison.map((cat) => (
              <div key={cat.category} className="space-y-1.5 p-3 rounded-lg bg-muted/20 border border-border">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-foreground">
                    {cat.category === 'HLD' ? 'High-Level Design (HLD)' : 'Low-Level Design (LLD)'}
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {cat.completed_topics} / {cat.total_topics} ({cat.percentage}%)
                  </span>
                </div>
                <ProgressBar
                  percentage={cat.percentage}
                  height="h-2"
                  colorScheme={cat.category === 'HLD' ? 'primary' : 'amber'}
                />
              </div>
            ))}
          </div>

          {/* Study Hours Variance Box */}
          <div className="p-3.5 rounded-lg bg-muted/40 border border-border space-y-2">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider block">Hours Telemetry Analysis</span>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <span className="text-muted-foreground">Planned:</span> <strong>{hours_analysis.total_planned}h</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Logged:</span> <strong>{hours_analysis.total_actual}h</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Variance:</span>{' '}
                <strong className={hours_analysis.variance_hours >= 0 ? 'text-[#16845B] dark:text-[#2EA072]' : 'text-[#D49A36]'}>
                  {hours_analysis.variance_hours > 0 ? `+${hours_analysis.variance_hours}h` : `${hours_analysis.variance_hours}h`}
                </strong>
              </div>
              <div>
                <span className="text-muted-foreground">Daily Avg:</span> <strong>{hours_analysis.average_daily_actual}h</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 5: Daily Study Activity Telemetry */}
        <div className="lg:col-span-7 p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
          <div>
            <h3 className="font-bold text-sm text-foreground tracking-tight">5. Study Activity Telemetry</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Logged actual study hours vs planned 3.5h target per day
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activity_history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
                <XAxis dataKey="day" stroke="#8E8E8E" fontSize={10} fontFamily="monospace" interval={3} />
                <YAxis stroke="#8E8E8E" fontSize={11} fontFamily="monospace" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="actual_hours"
                  name="Actual Hours"
                  stroke="#16845B"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="planned_hours"
                  name="Planned Target (3.5h)"
                  stroke="#A3A3A3"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground justify-end pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-0.5 bg-[#16845B]"></span> Actual Logged
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-0.5 border-t border-dashed border-[#A3A3A3]"></span> Target (3.5h)
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================
          Detail Sections: Weekly Milestones, Missed Days, Pending Topics
         ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Milestones */}
        <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-3.5">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground tracking-tight">Weekly Milestones</h3>
          </div>

          <div className="space-y-2.5">
            {data.weekly_milestones.map((m) => (
              <div key={m.week_number} className="p-3 rounded-lg border border-border bg-muted/20 space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="font-semibold text-foreground">Week {m.week_number}: {m.title}</span>
                  {m.is_completed ? (
                    <span className="text-[11px] font-mono text-[#16845B] dark:text-[#2EA072] flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Done
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {m.completed_days}/{m.total_days} days
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{m.milestone}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Missed Days */}
        <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-3.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C65353] dark:text-[#D46262]" />
            <h3 className="font-bold text-sm text-foreground tracking-tight">Catch-Up / Missed Days</h3>
          </div>

          {data.missed_days.length === 0 ? (
            <div className="p-6 text-center rounded-lg border border-border bg-muted/20 text-xs text-muted-foreground font-mono">
              <CheckCircle2 className="w-6 h-6 text-[#16845B] dark:text-[#2EA072] mx-auto mb-1.5 opacity-80" />
              <span>No missed days. All active days are on schedule.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {data.missed_days.map((missed) => (
                <Link
                  key={missed.day_number}
                  to={`/day/${missed.day_number}`}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-[#C65353]/20 bg-[#C65353]/5 hover:bg-[#C65353]/10 transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#C65353] dark:text-[#D46262]">
                      Day {missed.day_number}: {missed.title}
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground mt-0.5">
                      {missed.remaining_topics} topics to catch up
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[#C65353]" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Pending Topics Queue */}
        <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-3.5">
          <div className="flex items-center gap-2">
            <ListTodo className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground tracking-tight">Priority Pending Topics</h3>
          </div>

          <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
            {data.pending_topics.slice(0, 8).map((topic) => (
              <Link
                key={topic.id}
                to={`/day/${topic.day_number}`}
                className="flex items-center justify-between p-2 rounded-md border border-border hover:border-primary/40 hover:bg-muted/40 transition-colors text-xs"
              >
                <div>
                  <div className="font-medium text-foreground line-clamp-1">{topic.topic_title}</div>
                  <div className="text-[10px] font-mono text-muted-foreground">Day {topic.day_number}</div>
                </div>
                <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                  {topic.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
