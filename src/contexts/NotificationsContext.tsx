import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

export type Reminder = {
  id: string;
  message: string;
  time: number; // epoch ms
  repeatMinutes?: number | null; // if set, repeat interval in minutes
};

type NotificationsContextValue = {
  reminders: Reminder[];
  scheduleReminder: (r: Omit<Reminder, 'id'>) => string | null;
  cancelReminder: (id: string) => void;
  requestPermission: () => Promise<NotificationPermission>;
};

const STORAGE_KEY = 'agri:reminders';

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}

function uuid() {
  return Math.random().toString(36).slice(2, 9);
}

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Reminder[]) : [];
    } catch {
      return [];
    }
  });

  const timers = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    // on mount, (re)start timers for stored reminders
    reminders.forEach(startTimerForReminder);
    // cleanup on unmount
    return () => {
      timers.current.forEach((id) => clearTimeout(id));
      timers.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function requestPermission() {
    if (!('Notification' in window)) return 'denied';
    const result = await Notification.requestPermission();
    return result;
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 1000;
      g.gain.value = 0.05;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      setTimeout(() => {
        o.stop();
        try {
          ctx.close();
        } catch {}
      }, 5000); // Changed from 400ms to 5000ms (5 seconds)
    } catch (e) {
      // ignore
    }
  }

  function vibratePattern() {
    try {
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    } catch (e) {}
  }

  async function showNotification(title: string, body: string) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    } catch (e) {
      console.warn('Notification failed', e);
    }
    // always play beep and vibrate when triggered in-app
    playBeep();
    vibratePattern();
  }

  function startTimerForReminder(r: Reminder) {
    const now = Date.now();
    const ms = Math.max(0, r.time - now);
    const tid = window.setTimeout(async () => {
      // show notification
      await showNotification('Rappel AgriSense', r.message);
      // if repeat, reschedule
      if (r.repeatMinutes && r.repeatMinutes > 0) {
        const next: Reminder = { ...r, time: Date.now() + r.repeatMinutes * 60_000 };
        setReminders((prev) => prev.map((it) => (it.id === r.id ? next : it)));
        startTimerForReminder(next);
      } else {
        // remove non-repeating reminder
        setReminders((prev) => prev.filter((it) => it.id !== r.id));
        timers.current.delete(r.id);
      }
    }, ms);
    timers.current.set(r.id, tid);
  }

  function scheduleReminder(r: Omit<Reminder, 'id'>) {
    const id = uuid();
    const rem: Reminder = { id, ...r };
    setReminders((prev) => [...prev, rem]);
    startTimerForReminder(rem);
    return id;
  }

  function cancelReminder(id: string) {
    const tid = timers.current.get(id);
    if (tid) {
      clearTimeout(tid);
      timers.current.delete(id);
    }
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <NotificationsContext.Provider value={{ reminders, scheduleReminder, cancelReminder, requestPermission }}>
      {children}
    </NotificationsContext.Provider>
  );
};
