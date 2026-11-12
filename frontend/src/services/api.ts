import type {
  DashboardOverview,
  LearningDayDetail,
  Topic,
  DailyNotes,
  AnalyticsResponse,
  UserSettings,
  ReminderStatus,
  User,
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  AdminUserSummary,
  AdminUserDetail,
  AdminStats,
  HomeworkItem,
  QuizResult,
} from '../types';

const API_BASE = '/api';
const TOKEN_KEY = 'sd_access_token';

class ApiService {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem(TOKEN_KEY);
    }
  }

  public setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    }
  }

  public getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem(TOKEN_KEY);
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    };

    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      if (response.status === 401 && token) {
        this.setToken(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('sd:auth_expired'));
        }
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error: ${response.status}`);
    }
    return response.json();
  }

  // Authentication
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    this.setToken(res.access_token);
    return res;
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    this.setToken(res.access_token);
    return res;
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async getDemoCredentials(): Promise<{ email: string; password: string }> {
    return this.request<{ email: string; password: string }>('/auth/demo-credentials');
  }

  logout() {
    this.setToken(null);
  }

  // Days & Dashboard
  async getDashboardOverview(): Promise<DashboardOverview> {
    return this.request<DashboardOverview>('/days');
  }

  async getDayDetail(dayNumber: number): Promise<LearningDayDetail> {
    return this.request<LearningDayDetail>(`/days/${dayNumber}`);
  }

  // Topics
  async updateTopicProgress(topicId: number, isCompleted: boolean): Promise<Topic> {
    return this.request<Topic>(`/topics/${topicId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ is_completed: isCompleted }),
    });
  }

  // Homework & Quiz
  async updateHomeworkProgress(homeworkId: number, isCompleted: boolean): Promise<HomeworkItem> {
    return this.request<HomeworkItem>(`/learning/homework/${homeworkId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ is_completed: isCompleted }),
    });
  }

  async submitQuiz(dayNumber: number, answers: Record<number, number>): Promise<QuizResult> {
    return this.request<QuizResult>(`/learning/day/${dayNumber}/quiz`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  }

  // Notes & Hours
  async updateNotes(
    dayId: number,
    payload: { notes?: string; actual_study_hours?: number }
  ): Promise<DailyNotes> {
    return this.request<DailyNotes>(`/notes/day/${dayId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteNotes(dayId: number): Promise<DailyNotes> {
    return this.request<DailyNotes>(`/notes/day/${dayId}`, {
      method: 'DELETE',
    });
  }

  // Analytics
  async getAnalytics(): Promise<AnalyticsResponse> {
    return this.request<AnalyticsResponse>('/analytics');
  }

  // Settings & Reminders
  async getSettings(): Promise<UserSettings> {
    return this.request<UserSettings>('/settings');
  }

  async updateSettings(payload: Partial<UserSettings>): Promise<UserSettings> {
    return this.request<UserSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async getReminderStatus(): Promise<ReminderStatus> {
    return this.request<ReminderStatus>('/settings/reminders/status');
  }

  async triggerTestReminder(): Promise<{ status: string; title: string; body: string }> {
    return this.request<{ status: string; title: string; body: string }>('/settings/reminders/test', {
      method: 'POST',
    });
  }

  async subscribeNotifications(subscriptionData: {
    endpoint: string;
    keys_p256dh?: string;
    keys_auth?: string;
    user_agent?: string;
  }): Promise<any> {
    return this.request('/settings/notifications/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscriptionData),
    });
  }

  // Admin
  async getAdminUsers(): Promise<AdminUserSummary[]> {
    return this.request<AdminUserSummary[]>('/admin/users');
  }

  async getAdminUserDetail(userId: number): Promise<AdminUserDetail> {
    return this.request<AdminUserDetail>(`/admin/users/${userId}`);
  }

  async getAdminStats(): Promise<AdminStats> {
    return this.request<AdminStats>('/admin/stats');
  }
}

export const api = new ApiService();
