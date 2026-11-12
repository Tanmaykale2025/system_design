import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);
  const [isServiceWorkerReady, setIsServiceWorkerReady] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if ('Notification' in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          setIsServiceWorkerReady(true);
          console.log('Service Worker registered successfully:', reg.scope);
        })
        .catch((err) => {
          console.warn('Service Worker registration skipped or failed:', err);
        });
    }
  }, []);

  const requestPermission = async () => {
    if (!isSupported) {
      setFeedbackMessage('Desktop notifications are not supported in this browser.');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        setFeedbackMessage('Notification permission granted!');
        return true;
      } else {
        setFeedbackMessage('Notification permission was denied or dismissed.');
        return false;
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      setFeedbackMessage('Failed to request permission.');
      return false;
    }
  };

  const sendTestNotification = async () => {
    setIsTesting(true);
    setFeedbackMessage(null);
    try {
      if (permission !== 'granted') {
        const granted = await requestPermission();
        if (!granted) {
          setIsTesting(false);
          return;
        }
      }

      // Fetch dynamic reminder details from backend
      const res = await api.triggerTestReminder();

      // Show notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(res.title, {
          body: res.body,
          icon: '/favicon.svg',
        });
        setFeedbackMessage('Test notification sent successfully!');
      }
    } catch (err: any) {
      console.error('Test notification failed:', err);
      setFeedbackMessage(err.message || 'Error triggering test notification.');
    } finally {
      setIsTesting(false);
    }
  };

  return {
    isSupported,
    permission,
    isServiceWorkerReady,
    isTesting,
    feedbackMessage,
    requestPermission,
    sendTestNotification,
  };
}
