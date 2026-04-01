import * as Notifications from 'expo-notifications';
import { savePushToken, getPushToken } from '@/lib/storage';
import type { Event } from '@/lib/supabase';

// ── Global handler ────────────────────────────────────────────────────────────

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ── Permissions ───────────────────────────────────────────────────────────────

/** Returns true if permission is (or was just) granted. */
export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ── Push token ────────────────────────────────────────────────────────────────

/**
 * Request permissions, obtain an Expo push token, persist it, and return it.
 * Returns null if permissions are denied or token fetch fails.
 */
export async function registerForPushNotifications(): Promise<string | null> {
  const granted = await requestPermissions();
  if (!granted) return null;

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync();
    await savePushToken(token);
    return token;
  } catch {
    return null;
  }
}

/** Return the push token saved from a previous session. */
export async function getSavedPushToken(): Promise<string | null> {
  return getPushToken();
}

// ── Local reminders ───────────────────────────────────────────────────────────

function reminderId(eventId: string): string {
  return `reminder-${eventId}`;
}

/**
 * Schedule a local notification `daysBefore` days before `event.start_date`.
 * Silently skips if start_date is missing or the trigger time is already past.
 */
export async function scheduleEventReminder(
  event: Event,
  daysBefore: number,
): Promise<void> {
  if (!event.start_date) return;

  const triggerDate = new Date(
    new Date(event.start_date).getTime() - daysBefore * 24 * 60 * 60 * 1000,
  );

  if (triggerDate <= new Date()) return; // already past

  const label =
    daysBefore === 1 ? 'tomorrow' : `in ${daysBefore} day${daysBefore !== 1 ? 's' : ''}`;

  const body = [
    `Coming up ${label}`,
    event.location ? `📍 ${event.location}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  await Notifications.scheduleNotificationAsync({
    identifier: reminderId(event.id),
    content: {
      title: event.title,
      body,
      data: { eventId: event.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
}

/**
 * Cancel the scheduled reminder for a specific event.
 * Safe to call even if no reminder exists.
 */
export async function cancelEventReminder(eventId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(reminderId(eventId));
}

/** Cancel every scheduled notification. */
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
