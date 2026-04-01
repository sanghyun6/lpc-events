import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_CATEGORY_IDS } from '@/constants/categories';

// ── Keys ──────────────────────────────────────────────────────────────────────

const BOOKMARKS_KEY  = 'lpc_bookmarks';
const PREFS_KEY      = 'lpc_notification_prefs';
const PUSH_TOKEN_KEY = 'lpc_push_token';

// ── Bookmarks ─────────────────────────────────────────────────────────────────

export async function getBookmarks(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(BOOKMARKS_KEY);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

export async function saveBookmark(eventId: string): Promise<void> {
  const current = await getBookmarks();
  if (!current.includes(eventId)) {
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...current, eventId]));
  }
}

export async function removeBookmark(eventId: string): Promise<void> {
  const current = await getBookmarks();
  await AsyncStorage.setItem(
    BOOKMARKS_KEY,
    JSON.stringify(current.filter((id) => id !== eventId)),
  );
}

export async function isBookmarked(eventId: string): Promise<boolean> {
  const current = await getBookmarks();
  return current.includes(eventId);
}

// ── Notification preferences ──────────────────────────────────────────────────

export interface NotificationPrefs {
  enabled: boolean;
  daysBefore: 1 | 3 | 7;
  categories: string[];
}

const DEFAULT_PREFS: NotificationPrefs = {
  enabled: false,
  daysBefore: 1,
  categories: ALL_CATEGORY_IDS,
};

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  const raw = await AsyncStorage.getItem(PREFS_KEY);
  if (!raw) return DEFAULT_PREFS;
  return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<NotificationPrefs>) };
}

export async function saveNotificationPrefs(prefs: NotificationPrefs): Promise<void> {
  await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

// ── Push token ────────────────────────────────────────────────────────────────

export async function savePushToken(token: string): Promise<void> {
  await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);
}

export async function getPushToken(): Promise<string | null> {
  return AsyncStorage.getItem(PUSH_TOKEN_KEY);
}
