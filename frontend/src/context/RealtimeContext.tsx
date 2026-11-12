import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { realtime, type RealtimeEventType, type RealtimeMessage } from '../services/realtime';

interface RealtimeContextValue {
  isConnected: boolean;
  lastEvent: RealtimeMessage | null;
  liveTime: Date;
  liveTimeString: string;
  liveDateString: string;
  // Live Study Session Stopwatch
  studySeconds: number;
  isTimerRunning: boolean;
  activeTimerDay: number | null;
  startStudyTimer: (dayNum: number) => void;
  pauseStudyTimer: () => void;
  resetStudyTimer: () => void;
  formatStudyTime: (totalSeconds: number) => string;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

const STORAGE_TIMER_KEY = 'sd_tracker_study_timer_v1';

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<RealtimeMessage | null>(null);

  // Live real-time clock ticking every second
  const [liveTime, setLiveTime] = useState(new Date());

  // Live Study Session Stopwatch state
  const [studySeconds, setStudySeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeTimerDay, setActiveTimerDay] = useState<number | null>(null);

  const timerIntervalRef = useRef<any>(null);

  // Initialize Realtime WebSocket on mount
  useEffect(() => {
    realtime.init();
    const unsubStatus = realtime.onStatusChange((connected) => {
      setIsConnected(connected);
    });

    const unsubEvents = realtime.subscribe('*', (msg) => {
      setLastEvent(msg);
    });

    // Real-time 1-second clock ticker
    const clockInterval = setInterval(() => {
      setLiveTime(new Date());
    }, 1000);

    // Restore active study session from localStorage
    try {
      const savedTimer = localStorage.getItem(STORAGE_TIMER_KEY);
      if (savedTimer) {
        const parsed = JSON.parse(savedTimer);
        if (parsed.activeTimerDay) {
          setActiveTimerDay(parsed.activeTimerDay);
          const elapsed = parsed.isTimerRunning && parsed.lastTimestamp
            ? Math.floor((Date.now() - parsed.lastTimestamp) / 1000)
            : 0;
          setStudySeconds(parsed.studySeconds + elapsed);
          setIsTimerRunning(parsed.isTimerRunning);
        }
      }
    } catch (e) {
      // ignore
    }

    return () => {
      unsubStatus();
      unsubEvents();
      clearInterval(clockInterval);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Study timer ticking effect
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setStudySeconds((prev) => {
          const next = prev + 1;
          // Persist to storage
          try {
            localStorage.setItem(
              STORAGE_TIMER_KEY,
              JSON.stringify({
                studySeconds: next,
                isTimerRunning: true,
                activeTimerDay,
                lastTimestamp: Date.now(),
              })
            );
          } catch {
            // ignore
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      try {
        localStorage.setItem(
          STORAGE_TIMER_KEY,
          JSON.stringify({
            studySeconds,
            isTimerRunning: false,
            activeTimerDay,
            lastTimestamp: Date.now(),
          })
        );
      } catch {
        // ignore
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning, activeTimerDay, studySeconds]);

  const startStudyTimer = (dayNum: number) => {
    setActiveTimerDay(dayNum);
    setIsTimerRunning(true);
  };

  const pauseStudyTimer = () => {
    setIsTimerRunning(false);
  };

  const resetStudyTimer = () => {
    setIsTimerRunning(false);
    setStudySeconds(0);
    try {
      localStorage.removeItem(STORAGE_TIMER_KEY);
    } catch {
      // ignore
    }
  };

  const formatStudyTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const liveTimeString = liveTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const liveDateString = liveTime.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <RealtimeContext.Provider
      value={{
        isConnected,
        lastEvent,
        liveTime,
        liveTimeString,
        liveDateString,
        studySeconds,
        isTimerRunning,
        activeTimerDay,
        startStudyTimer,
        pauseStudyTimer,
        resetStudyTimer,
        formatStudyTime,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used within RealtimeProvider');
  }
  return ctx;
};

/**
 * Hook to subscribe to specific realtime events and automatically clean up on unmount.
 */
export const useRealtimeSubscription = (
  eventType: RealtimeEventType | '*',
  callback: (msg: RealtimeMessage) => void
) => {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const unsub = realtime.subscribe(eventType, (msg) => {
      callbackRef.current(msg);
    });
    return unsub;
  }, [eventType]);
};
