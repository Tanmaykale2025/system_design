import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useRealtime } from '../context/RealtimeContext';

interface MainLayoutProps {
  currentStreak?: number;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ currentStreak = 0 }) => {
  const { isConnected, liveTimeString, liveDateString } = useRealtime();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
      <Navbar currentStreak={currentStreak} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border py-5 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} System Design Tracker · 30-Day Curriculum</p>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? 'bg-[#16845B] dark:bg-[#2EA072]' : 'bg-amber-500'
                }`}
              />
              {isConnected ? 'Real-Time Sync Engine Active' : 'Connecting Real-Time Sync...'}
            </span>
            <span>{liveDateString} • {liveTimeString}</span>
            <span>Asia/Kolkata</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
