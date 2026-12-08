import { useCallback, useEffect, useState } from 'react';
import { getDailyChallengeInfo } from '../game/engine';

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

const LAST_NOTIFIED_DATE_KEY = 'pourcraft_notified_daily_date';

export function useDailyNotifications(enabled: boolean, onToggle: (next: boolean) => void) {
  const [permission, setPermission] = useState<NotificationStatus>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission as NotificationStatus;
  });
  const [lastBanner, setLastBanner] = useState<string | null>(null);

  const sendReminder = useCallback(
    (title: string, body: string) => {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
          });
        } catch {
          // Iframe sandbox fallback to in-app alert banner
        }
      }
      setLastBanner(`${title}: ${body}`);
    },
    []
  );

  const enableNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      onToggle(true);
      setLastBanner('Daily Challenge alerts enabled inside PourCraft!');
      return true;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result as NotificationStatus);
      if (result === 'granted') {
        onToggle(true);
        sendReminder(
          'PourCraft Daily Challenge Alerts Active',
          'We will notify you whenever the Daily Challenge resets at 00:00 UTC.'
        );
        return true;
      }
      // Graceful in-app reminder fallback if browser denies or blocks in iframe
      onToggle(true);
      setLastBanner('In-app Daily Challenge reset reminders enabled.');
      return true;
    } catch {
      onToggle(true);
      setLastBanner('In-app Daily Challenge reset reminders enabled.');
      return true;
    }
  }, [onToggle, sendReminder]);

  const disableNotifications = useCallback(() => {
    onToggle(false);
    setLastBanner(null);
  }, [onToggle]);

  // Monitor UTC midnight reset while app is open
  useEffect(() => {
    if (!enabled) return;
    const checkReset = () => {
      const { dateKey, msUntilReset } = getDailyChallengeInfo();
      const lastDate = localStorage.getItem(LAST_NOTIFIED_DATE_KEY);
      if (lastDate && lastDate !== dateKey) {
        localStorage.setItem(LAST_NOTIFIED_DATE_KEY, dateKey);
        sendReminder(
          'Daily Challenge Reset Live!',
          'A fresh 7-color bottle craft is live now. Complete it for +250 coins!'
        );
      } else if (!lastDate) {
        localStorage.setItem(LAST_NOTIFIED_DATE_KEY, dateKey);
      }
      return msUntilReset;
    };

    checkReset();
    const timer = window.setInterval(checkReset, 30000);
    return () => window.clearInterval(timer);
  }, [enabled, sendReminder]);

  return {
    permission,
    lastBanner,
    dismissBanner: () => setLastBanner(null),
    enableNotifications,
    disableNotifications,
    sendTestReminder: () =>
      sendReminder(
        'Daily Challenge Live',
        'Today’s Daily Bottle Challenge is ready — beat it to keep your streak alive!'
      ),
  };
}
