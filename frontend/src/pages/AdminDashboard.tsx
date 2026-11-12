import { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import type { AdminUserSummary, AdminUserDetail, AdminStats } from '../types';
import {
  Users,
  BarChart2,
  CheckCircle2,
  TrendingUp,
  Search,
  ChevronRight,
  X,
  ArrowLeft,
  Clock,
  BookOpen,
  Shield,
  Activity,
  Star,
} from 'lucide-react';

// ─────────────────────────── helpers ───────────────────────────
const pct = (n: number) => `${n.toFixed(1)}%`;
const hrs = (h: number) => `${h.toFixed(1)}h`;
const initials = (name: string) =>
  name
    .trim()
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    Completed:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    'In Progress':
      'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    'Not Started':
      'bg-muted text-muted-foreground border-border',
  };
  return (
    <span
      className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border ${cls[status] ?? cls['Not Started']}`}
    >
      {status}
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
      <span className="text-[10px] font-mono text-muted-foreground w-9 text-right">
        {pct(value)}
      </span>
    </div>
  );
}

// ─────────────────────────── Stats cards ───────────────────────────
function StatsCards({ stats }: { stats: AdminStats }) {
  const cards = [
    {
      icon: <Users className="w-4 h-4" />,
      label: 'Total Users',
      value: stats.total_users,
      sub: `${stats.total_active_users} active`,
      color: 'text-primary',
    },
    {
      icon: <TrendingUp className="w-4 h-4" />,
      label: 'Platform Completion',
      value: pct(stats.platform_completion_percentage),
      sub: 'across all learners',
      color: 'text-emerald-500',
    },
    {
      icon: <CheckCircle2 className="w-4 h-4" />,
      label: 'Topics Completed',
      value: stats.total_topics_completed,
      sub: `of ${stats.total_topics} total`,
      color: 'text-blue-500',
    },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-border bg-card p-4 flex items-start gap-3"
        >
          <div
            className={`w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center ${c.color} shrink-0`}
          >
            {c.icon}
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
            <p className="text-xl font-bold font-mono text-foreground leading-none mt-0.5">
              {c.value}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{c.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────── User detail panel ───────────────────────────
function UserDetailPanel({
  userId,
  onClose,
}: {
  userId: number;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getAdminUserDetail(userId)
      .then(setDetail)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-2xl h-full bg-background border-l border-border shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-6 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to users
          </button>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="flex flex-col items-center gap-3 mt-16">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-muted-foreground font-mono">Loading user data...</p>
            </div>
          )}
          {error && (
            <div className="mt-8 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 text-sm text-center">
              {error}
            </div>
          )}
          {detail && !loading && (
            <>
              {/* User profile header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary font-mono text-sm font-bold flex items-center justify-center shrink-0">
                  {initials(detail.user.full_name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-semibold text-foreground truncate">
                      {detail.user.full_name}
                    </h2>
                    {detail.user.is_admin && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        ADMIN
                      </span>
                    )}
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                        detail.user.is_active
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : 'bg-muted text-muted-foreground border-border'
                      }`}
                    >
                      {detail.user.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{detail.user.email}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Joined {new Date(detail.user.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* KPI row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[
                  {
                    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                    label: 'Topics Done',
                    value: `${detail.user.completed_topics}/${detail.user.total_topics}`,
                  },
                  {
                    icon: <BookOpen className="w-3.5 h-3.5" />,
                    label: 'Days Done',
                    value: `${detail.user.completed_days}/30`,
                  },
                  {
                    icon: <BarChart2 className="w-3.5 h-3.5" />,
                    label: 'Overall',
                    value: pct(detail.user.overall_percentage),
                  },
                  {
                    icon: <Clock className="w-3.5 h-3.5" />,
                    label: 'Study Hours',
                    value: hrs(detail.user.total_actual_hours),
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border border-border bg-card/60 p-3 flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      {m.icon}
                      <span className="text-[10px] font-medium">{m.label}</span>
                    </div>
                    <p className="text-sm font-bold font-mono text-foreground">{m.value}</p>
                  </div>
                ))}
              </div>

              {/* 30-Day progress table */}
              <h3 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-primary" />
                30-Day Progress Breakdown
              </h3>
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left px-3 py-2.5 text-muted-foreground font-medium">Day</th>
                      <th className="text-left px-3 py-2.5 text-muted-foreground font-medium hidden sm:table-cell">
                        Category
                      </th>
                      <th className="text-left px-3 py-2.5 text-muted-foreground font-medium">Progress</th>
                      <th className="text-right px-3 py-2.5 text-muted-foreground font-medium">Hours</th>
                      <th className="text-right px-3 py-2.5 text-muted-foreground font-medium hidden sm:table-cell">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {detail.days.map((d) => (
                      <tr key={d.day_number} className="hover:bg-muted/30 transition-colors">
                        <td className="px-3 py-2.5">
                          <span className="font-mono font-semibold text-foreground">
                            D{String(d.day_number).padStart(2, '0')}
                          </span>
                          <span className="block text-[10px] text-muted-foreground truncate max-w-[120px]">
                            {d.title}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 hidden sm:table-cell">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                            {d.category}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 w-36">
                          <ProgressBar value={d.completion_percentage} />
                          <span className="text-[10px] text-muted-foreground">
                            {d.completed_topics}/{d.total_topics} topics
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-muted-foreground">
                          {d.actual_hours > 0 ? hrs(d.actual_hours) : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right hidden sm:table-cell">
                          <StatusBadge status={d.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────── Main Admin Dashboard ───────────────────────────
export function AdminDashboard() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getAdminUsers(), api.getAdminStats()])
      .then(([u, s]) => {
        setUsers(u);
        setStats(s);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-muted-foreground">Loading admin dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-16 p-6 rounded-2xl border border-red-500/20 bg-red-500/5 text-center">
        <Shield className="w-8 h-8 text-red-500 mx-auto mb-3" />
        <p className="text-sm font-semibold text-red-500 mb-1">Access Error</p>
        <p className="text-xs text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-amber-500" />
            <h1 className="text-lg font-bold text-foreground">Admin Dashboard</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Monitor all learner progress and platform-wide metrics.
          </p>
        </div>
        <span className="text-[10px] font-mono px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
          ADMIN ONLY
        </span>
      </div>

      {/* Stats cards */}
      {stats && <StatsCards stats={stats} />}

      {/* Users table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {/* Table header */}
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              All Learners
            </h2>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              {users.length}
            </span>
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 w-full sm:w-56"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/20">
                <th className="text-left px-5 py-3 text-muted-foreground font-medium">User</th>
                <th className="text-right px-4 py-3 text-muted-foreground font-medium hidden sm:table-cell">
                  Progress
                </th>
                <th className="text-right px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">
                  Days
                </th>
                <th className="text-right px-4 py-3 text-muted-foreground font-medium hidden lg:table-cell">
                  Hours
                </th>
                <th className="text-right px-4 py-3 text-muted-foreground font-medium">Overall</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 text-muted-foreground text-xs"
                  >
                    No users match your search.
                  </td>
                </tr>
              )}
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-muted/30 transition-colors cursor-pointer group"
                  onClick={() => setSelectedUserId(u.id)}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-primary/15 text-primary font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                        {initials(u.full_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-medium text-foreground truncate">{u.full_name}</span>
                          {u.is_admin && (
                            <Star className="w-3 h-3 text-amber-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-muted-foreground truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <div className="text-right">
                      <span className="font-mono text-foreground">
                        {u.completed_topics}
                        <span className="text-muted-foreground">/{u.total_topics}</span>
                      </span>
                      <p className="text-muted-foreground text-[10px]">topics</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono hidden md:table-cell">
                    <span className="text-foreground">{u.completed_days}</span>
                    <span className="text-muted-foreground">/30</span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted-foreground hidden lg:table-cell">
                    {hrs(u.total_actual_hours)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col items-end gap-1 w-28 ml-auto">
                      <span className="font-mono font-semibold text-foreground">
                        {pct(u.overall_percentage)}
                      </span>
                      <div className="w-full h-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(u.overall_percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User detail slide-over */}
      {selectedUserId !== null && (
        <UserDetailPanel
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
        />
      )}
    </div>
  );
}
