export interface User {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  full_name: string;
  password: string;
}

export type DayStatus = 'Upcoming' | 'Not Started' | 'In Progress' | 'Completed' | 'Missed';

export interface LearningDaySummary {
  id: number;
  day_number: number;
  title: string;
  week_number: number;
  category: 'HLD' | 'LLD' | string;
  planned_hours: number;
  total_topics: number;
  completed_topics: number;
  remaining_topics: number;
  completion_percentage: number;
  status: DayStatus;
  actual_hours: number;
}

export interface Topic {
  id: number;
  day_id: number;
  title: string;
  category: string;
  sort_order: number;
  is_completed: boolean;
  completed_at: string | null;
}

export interface DailyTask {
  id: number;
  day_id: number;
  session_number: number;
  title: string;
  activity_description: string;
  planned_minutes: number;
  related_topics: string | null;
}

export interface DailyNotes {
  id: number;
  day_id: number;
  notes: string;
  actual_study_hours: number;
  updated_at: string;
}

export type ResourceType = 'article' | 'video' | 'docs' | 'interactive' | 'repo' | 'book';

export interface StudyResource {
  id: number;
  session_number: number;
  topic_id: number | null;
  topic_title: string | null;
  title: string;
  url: string;
  resource_type: ResourceType | string;
  est_minutes: number;
}

export interface HomeworkItem {
  id: number;
  task_type: 'Practice' | 'Design' | 'Coding' | 'Reflection' | string;
  title: string;
  description: string;
  est_minutes: number;
  is_completed: boolean;
  completed_at: string | null;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
}

export interface QuizInfo {
  questions: QuizQuestion[];
  last_attempt: { score: number; total: number; created_at: string } | null;
  best_score: number | null;
  attempts: number;
}

export interface QuizQuestionResult {
  question_id: number;
  question: string;
  options: string[];
  chosen_index: number | null;
  correct_index: number;
  is_correct: boolean;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  best_score: number;
  results: QuizQuestionResult[];
}

export interface LearningDayDetail {
  id: number;
  day_number: number;
  title: string;
  week_number: number;
  category: string;
  description: string | null;
  milestone: string | null;
  expected_outcomes: string | null;
  planned_hours: number;
  total_topics: number;
  completed_topics: number;
  remaining_topics: number;
  completion_percentage: number;
  status: DayStatus;
  topics: Topic[];
  tasks: DailyTask[];
  notes: DailyNotes | null;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  resources: StudyResource[];
  homework: HomeworkItem[];
  quiz: QuizInfo | null;
  prev_day: number | null;
  next_day: number | null;
}

export interface DashboardOverview {
  overall_percentage: number;
  total_topics: number;
  completed_topics: number;
  remaining_topics: number;
  completed_days: number;
  total_days: number;
  current_streak: number;
  days: LearningDaySummary[];
}

export interface KpiMetrics {
  total_topics: number;
  completed_topics: number;
  remaining_topics: number;
  overall_percentage: number;
  completed_days: number;
  total_days: number;
  total_actual_hours: number;
  total_planned_hours: number;
  current_streak: number;
}

export interface DonutItem {
  name: string;
  value: number;
  color: string;
}

export interface DailyBarItem {
  day: string;
  day_number: number;
  completed: number;
  total: number;
  percentage: number;
}

export interface WeeklyProgressItem {
  week: string;
  week_number: number;
  title: string;
  total_topics: number;
  completed_topics: number;
  percentage: number;
  completed_days: number;
  total_days: number;
}

export interface CategoryComparisonItem {
  category: string;
  total_topics: number;
  completed_topics: number;
  percentage: number;
}

export interface ActivityHistoryItem {
  day: string;
  day_number: number;
  planned_hours: number;
  actual_hours: number;
  completed_topics: number;
  is_completed: boolean;
}

export interface PendingTopicItem {
  id: number;
  day_number: number;
  day_title: string;
  topic_title: string;
  category: string;
}

export interface MissedDayItem {
  day_number: number;
  title: string;
  week_number: number;
  remaining_topics: number;
  planned_hours: number;
}

export interface WeeklyMilestoneItem {
  week_number: number;
  title: string;
  milestone: string;
  is_completed: boolean;
  completed_days: number;
  total_days: number;
}

export interface StudyHoursAnalysis {
  total_planned: number;
  total_actual: number;
  variance_hours: number;
  average_daily_actual: number;
}

export interface AnalyticsResponse {
  kpis: KpiMetrics;
  donut_chart: DonutItem[];
  daily_bars: DailyBarItem[];
  weekly_progress: WeeklyProgressItem[];
  category_comparison: CategoryComparisonItem[];
  activity_history: ActivityHistoryItem[];
  pending_topics: PendingTopicItem[];
  missed_days: MissedDayItem[];
  weekly_milestones: WeeklyMilestoneItem[];
  hours_analysis: StudyHoursAnalysis;
}

export interface UserSettings {
  id: number;
  reminders_enabled: boolean;
  reminder_time: string;
  timezone: string;
  notify_incomplete: boolean;
  notify_missed: boolean;
  notify_weekly: boolean;
  updated_at: string;
}

export interface ReminderStatus {
  reminders_enabled: boolean;
  scheduled_time: string;
  timezone: string;
  current_server_time: string;
  pending_topics_count: number;
  missed_days_count: number;
  next_scheduled_notification: string;
}

export interface AdminUserSummary {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  completed_topics: number;
  total_topics: number;
  overall_percentage: number;
  completed_days: number;
  total_actual_hours: number;
}

export interface AdminDayProgress {
  day_number: number;
  title: string;
  week_number: number;
  category: string;
  completed_topics: number;
  total_topics: number;
  completion_percentage: number;
  actual_hours: number;
  status: string;
}

export interface AdminUserDetail {
  user: AdminUserSummary;
  days: AdminDayProgress[];
}

export interface AdminStats {
  total_users: number;
  total_active_users: number;
  platform_completion_percentage: number;
  total_topics_completed: number;
  total_topics: number;
}
