import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomeDashboard } from './pages/HomeDashboard';
import { DailyLearningPage } from './pages/DailyLearningPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReminderSettingsPage } from './pages/ReminderSettingsPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { RealtimeProvider } from './context/RealtimeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { realtime } from './services/realtime';
import { api } from './services/api';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-muted-foreground">Checking authentication...</p>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-muted-foreground">Checking permissions...</p>
      </div>
    );
  }
  if (!isAuthenticated || !user?.is_admin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export function App() {
  const [currentStreak, setCurrentStreak] = useState<number>(0);

  const fetchStreak = () => {
    api
      .getDashboardOverview()
      .then((data) => setCurrentStreak(data.current_streak))
      .catch((err) => console.warn('Could not load streak in App:', err));
  };

  useEffect(() => {
    fetchStreak();

    // Listen to real-time events to keep streak live across tabs
    const unsub = realtime.subscribe('*', () => {
      fetchStreak();
    });

    // Re-fetch streak whenever user logs in, registers, or logs out
    const handleUserChanged = () => {
      fetchStreak();
    };
    window.addEventListener('sd:user_changed', handleUserChanged);

    return () => {
      unsub();
      window.removeEventListener('sd:user_changed', handleUserChanged);
    };
  }, []);

  return (
    <AuthProvider>
      <RealtimeProvider>
        <BrowserRouter>
          <AuthModal />
          <Routes>
            <Route path="/" element={<MainLayout currentStreak={currentStreak} />}>
              <Route index element={<HomeDashboard />} />
              <Route
                path="day/:dayNumber"
                element={
                  <ProtectedRoute>
                    <DailyLearningPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="reports"
                element={
                  <ProtectedRoute>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="reminders"
                element={
                  <ProtectedRoute>
                    <ReminderSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </RealtimeProvider>
    </AuthProvider>
  );
}

export default App;
