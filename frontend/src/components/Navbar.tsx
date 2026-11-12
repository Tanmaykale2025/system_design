import React, { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  X,
  Flame,
  Timer,
  LogIn,
  LogOut,
  ChevronDown,
  Sparkles,
  Shield,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useRealtime } from '../context/RealtimeContext';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentStreak?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentStreak = 0 }) => {
  const { theme, toggleTheme } = useTheme();
  const { isConnected, isTimerRunning, activeTimerDay, studySeconds, formatStudyTime, liveTimeString, liveDateString } = useRealtime();
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = isAuthenticated
    ? [
        { to: '/', label: 'Home' },
        { to: '/reports', label: 'Reports' },
        { to: '/reminders', label: 'Reminders' },
        ...(user?.is_admin ? [{ to: '/admin', label: 'Admin' }] : []),
      ]
    : [{ to: '/', label: 'Home' }];

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Minimalist Logo & App Name */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-6 h-6 rounded-md bg-[#171717] dark:bg-[#EDEDED] text-white dark:text-[#171717] flex items-center justify-center font-mono font-bold text-xs">
              SD
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm tracking-tight text-foreground">
                System Design
              </span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded border border-border text-muted-foreground uppercase">
                30D
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-muted text-foreground font-semibold shadow-subtle'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Live Sync Indicator */}
            <div
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-mono transition-colors"
              style={{
                backgroundColor: isConnected ? 'rgba(22, 132, 91, 0.08)' : 'rgba(217, 119, 6, 0.08)',
                borderColor: isConnected ? 'rgba(22, 132, 91, 0.25)' : 'rgba(217, 119, 6, 0.25)',
                color: isConnected ? '#16845B' : '#D97706',
              }}
              title={isConnected ? 'Real-Time Sync Connected' : 'Reconnecting to real-time engine...'}
            >
              <span className="relative flex h-1.5 w-1.5">
                {isConnected && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16845B] opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                    isConnected ? 'bg-[#16845B]' : 'bg-amber-500'
                  }`}
                />
              </span>
              <span className="font-semibold tracking-wider">
                {isConnected ? 'LIVE' : 'SYNCING'}
              </span>
            </div>

            {/* Active Study Session Stopwatch Pill (Signed In Only) */}
            {isAuthenticated && isTimerRunning && activeTimerDay && (
              <NavLink
                to={`/day/${activeTimerDay}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 border border-primary/30 text-primary text-xs font-mono font-medium hover:bg-primary/20 transition-colors"
                title={`Active study session on Day ${activeTimerDay}`}
              >
                <Timer className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                <span>Day {activeTimerDay}: {formatStudyTime(studySeconds)}</span>
              </NavLink>
            )}

            {/* Real-time live clock */}
            <span className="hidden xl:inline text-[11px] font-mono text-muted-foreground/80" title={liveDateString}>
              {liveTimeString}
            </span>

            {/* Current Streak (Signed In Only) */}
            {isAuthenticated && currentStreak > 0 && (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-[#D49A36] dark:text-[#E5AA45] text-xs font-mono font-medium"
                title={`${currentStreak} Days Streak`}
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{currentStreak}d</span>
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="w-8 h-8 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#E5AA45]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </button>

            {/* Authentication / User Menu */}
            {isAuthenticated && user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-lg border border-border hover:bg-muted/60 transition-colors text-xs font-medium text-foreground"
                >
                  <div className="w-5 h-5 rounded-md bg-primary/15 text-primary font-mono text-[10px] font-bold flex items-center justify-center">
                    {getInitials(user.full_name)}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.full_name}</span>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-card p-2 shadow-xl animate-in fade-in slide-in-from-top-1 duration-150 z-50">
                    <div className="px-3 py-2 border-b border-border/60 mb-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-foreground truncate">{user.full_name}</p>
                        <div className="flex items-center gap-1.5">
                          {user.is_admin && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-medium">
                              ADMIN
                            </span>
                          )}
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                            Active
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>

                    <div className="px-3 py-1.5 text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
                      {user.is_admin ? (
                        <>
                          <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>Administrator Access</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span>Individual Progress Tracking</span>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full mt-1.5 flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-subtle transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="w-8 h-8 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-card px-4 py-3 space-y-2">
          {isAuthenticated && user && (
            <div className="p-2.5 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-md bg-primary/15 text-primary font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(user.full_name)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{user.full_name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout();
                }}
                className="p-1.5 rounded-md text-red-500 hover:bg-red-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-muted text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {!isAuthenticated && (
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                openAuthModal('login');
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-white text-xs font-semibold shadow-subtle"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Create Account</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
};
