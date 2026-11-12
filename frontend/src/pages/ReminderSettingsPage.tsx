import { useState, useEffect } from 'react';
import {
  Bell,
  Clock,
  Globe,
  CheckCircle2,
  Save,
  Send,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { api } from '../services/api';
import type { UserSettings, ReminderStatus } from '../types';
import { useNotifications } from '../hooks/useNotifications';

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export const ReminderSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [status, setStatus] = useState<ReminderStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const {
    permission,
    isServiceWorkerReady,
    isTesting,
    feedbackMessage,
    requestPermission,
    sendTestNotification,
  } = useNotifications();

  const loadData = async () => {
    try {
      setLoading(true);
      const [fetchedSettings, fetchedStatus] = await Promise.all([
        api.getSettings(),
        api.getReminderStatus(),
      ]);
      setSettings(fetchedSettings);
      setStatus(fetchedStatus);
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleUserChanged = () => {
      loadData();
    };
    window.addEventListener('sd:user_changed', handleUserChanged);
    return () => window.removeEventListener('sd:user_changed', handleUserChanged);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      setSaving(true);
      const updated = await api.updateSettings(settings);
      setSettings(updated);
      const updatedStatus = await api.getReminderStatus();
      setStatus(updatedStatus);

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to update settings:', err);
      alert('Error updating settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono text-muted-foreground">Loading reminder preferences...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Reminder Settings
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Configure schedule timings, push notifications, and background service worker delivery.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* ============================================================
            Section 1: Daily Study Reminders
           ============================================================ */}
        <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">Daily Study Reminders</h3>
                <p className="text-[11px] text-muted-foreground">
                  Get notified when it's time to commence your daily learning sessions.
                </p>
              </div>
            </div>

            {/* Linear-style Sleek Toggle Switch */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.reminders_enabled}
                onChange={(e) => setSettings({ ...settings, reminders_enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-[#D4D4D2] dark:bg-[#383836] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reminder Time */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Daily Reminder Time</span>
              </label>
              <input
                type="time"
                value={settings.reminder_time}
                onChange={(e) => setSettings({ ...settings, reminder_time: e.target.value })}
                className="w-full px-3 py-1.5 rounded-md bg-background border border-border text-xs font-mono font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-subtle"
              />
              <p className="text-[11px] text-muted-foreground">Recommended time: 20:00 (8:00 PM).</p>
            </div>

            {/* Timezone */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Timezone</span>
              </label>
              <select
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3 py-1.5 rounded-md bg-background border border-border text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary shadow-subtle"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-muted-foreground">Default: Asia/Kolkata (IST).</p>
            </div>
          </div>
        </div>

        {/* ============================================================
            Section 2: Notification Trigger Preferences
           ============================================================ */}
        <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border/60">
            <Sliders className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm text-foreground">Trigger Preferences</h3>
          </div>

          <div className="space-y-2.5">
            {/* Notify Incomplete */}
            <label className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={settings.notify_incomplete}
                onChange={(e) => setSettings({ ...settings, notify_incomplete: e.target.checked })}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <div>
                <span className="text-xs font-semibold text-foreground">Incomplete Task Alerts</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Receive a reminder in the evening if today's planned sessions are still pending.
                </p>
              </div>
            </label>

            {/* Notify Missed Days */}
            <label className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={settings.notify_missed}
                onChange={(e) => setSettings({ ...settings, notify_missed: e.target.checked })}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <div>
                <span className="text-xs font-semibold text-foreground">Missed Day Catch-Up Alerts</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Prompt to catch up if a previous day has unfinished topics before moving ahead.
                </p>
              </div>
            </label>

            {/* Notify Weekly Progress */}
            <label className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={settings.notify_weekly}
                onChange={(e) => setSettings({ ...settings, notify_weekly: e.target.checked })}
                className="mt-0.5 rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <div>
                <span className="text-xs font-semibold text-foreground">Weekly Digest & Milestone Recap</span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  End-of-week assessment and milestone completion review every Sunday.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-1">
          <div>
            {saveSuccess && (
              <span className="text-xs font-mono text-[#16845B] dark:text-[#2EA072] font-semibold flex items-center gap-1.5 animate-pulse">
                <CheckCircle2 className="w-3.5 h-3.5" /> Preferences saved!
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover transition-colors disabled:opacity-50 shadow-subtle"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* ============================================================
          Section 3: Browser Notifications & Web Push Telemetry
         ============================================================ */}
      <div className="p-5 rounded-xl border border-border bg-card shadow-subtle space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <div>
            <h3 className="font-semibold text-sm text-foreground">Browser Push & Service Worker</h3>
            <p className="text-[11px] text-muted-foreground">
              Desktop notifications and closed-browser Web Push status.
            </p>
          </div>
        </div>

        {/* Status Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Permission */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted-foreground">Browser Permission</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  permission === 'granted'
                    ? 'bg-[#16845B]'
                    : permission === 'denied'
                    ? 'bg-[#C65353]'
                    : 'bg-[#D49A36]'
                }`}
              />
              <span className="text-xs font-semibold capitalize font-mono">
                {permission || 'Default'}
              </span>
            </div>
          </div>

          {/* Service Worker */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted-foreground">Web Push Worker</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isServiceWorkerReady ? 'bg-[#16845B]' : 'bg-[#D49A36]'
                }`}
              />
              <span className="text-xs font-semibold font-mono">
                {isServiceWorkerReady ? 'Active' : 'Initializing'}
              </span>
            </div>
          </div>

          {/* Server Info */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border space-y-1">
            <span className="text-[10px] font-mono uppercase text-muted-foreground">Server Execution</span>
            <div className="text-xs font-mono font-semibold truncate">
              {status?.current_server_time || 'Synchronized'}
            </div>
          </div>
        </div>

        {feedbackMessage && (
          <div className="p-2.5 rounded-lg bg-muted/50 border border-border text-xs text-foreground font-mono">
            {feedbackMessage}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {permission !== 'granted' && (
            <button
              onClick={requestPermission}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white font-medium text-xs hover:bg-primary-hover transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Enable Browser Notifications</span>
            </button>
          )}

          <button
            onClick={sendTestNotification}
            disabled={isTesting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border hover:bg-muted text-foreground font-medium text-xs transition-colors disabled:opacity-50 shadow-subtle"
          >
            <Send className="w-3.5 h-3.5 text-primary" />
            <span>{isTesting ? 'Sending...' : 'Send Test Notification'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
