# LPC Events — Project Master Brief

## What We're Building

A mobile app (React Native / Expo) for Las Positas College students to discover, filter, save, and get notified about campus events.

The app fetches events from the Trumba JSON API (the official LPC calendar backend) and presents them in a clean, categorized feed with push notifications.

---

## Tech Stack

| Layer         | Choice                          | Why                                    |
| ------------- | ------------------------------- | -------------------------------------- |
| Mobile        | Expo SDK 53, TypeScript strict  | Cross-platform, Expo Go compatible     |
| Routing       | Expo Router v4 (file-based)     | Clean tab + stack navigation           |
| Styling       | NativeWind v4 (Tailwind)        | Fast, consistent styling               |
| Backend       | Supabase                        | DB + Auth + Edge Functions in one      |
| Notifications | expo-notifications (local)      | Scheduled local reminders              |
| Data source   | Trumba JSON API                 | events.php is 404; Trumba is the feed  |

---

## Project Status

### ✅ Done

1. **Expo project** — SDK 53, TypeScript strict, Expo Router v4, NativeWind v4
2. **Supabase** — client init with expo-secure-store auth adapter
3. **Data model** — `events` table + indexes (see `supabase/migrations/001_events.sql`)
4. **Edge Function** — `supabase/functions/scrape-events` fetches Trumba JSON, classifies categories, upserts to DB
5. **Home screen** — event feed, category filter chips, pull to refresh, real Supabase data
6. **Saved screen** — bookmarks via AsyncStorage, sync with Home via `useFocusEffect`
7. **Calendar screen** — `react-native-calendars` monthly view, dot markers, day detail list
8. **Settings screen** — notification toggle, timing picker (1/3/7 days), per-category toggles
9. **Push notifications** — `scheduleEventReminder` / `cancelEventReminder`, auto-schedule on bookmark
10. **Tab bar** — haptic feedback on press, filled/outline icon toggle, LPC Blue active color
11. **EventCard** — scale animation, category badge, location pin, 2-line description preview

### 🔜 Next Steps

- **EventDetailModal** — bottom sheet with full description, map link, share button
- **Supabase cron** — deploy `scrape-events` and schedule at 6 AM PST (see function header comment)
- **Real push tokens** — wire `registerForPushNotifications()` to a `push_tokens` table for server-side sends
- **Search** — full-text search across event titles / descriptions
- **Onboarding** — first-launch permissions prompt + category selection

---

## Core Features

1. **Event Feed** — list of upcoming events, sorted by date
2. **Category Filter** — Academic, Career, Club/Social, Sports, Health, Financial Aid, Other
3. **Event Detail** — full info, location, link to original page
4. **Save / Bookmark** — save events locally (AsyncStorage, no login needed)
5. **Push Notifications** — user picks categories + how many days before to be notified
6. **Calendar View** — monthly calendar with event dots

---

## Data Model (Supabase)

```sql
events (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  category     text,  -- 'academic' | 'career' | 'club' | 'sports' | 'health' | 'financial' | 'other'
  start_date   timestamptz,
  end_date     timestamptz,
  location     text,
  url          text,
  image_url    text,
  scraped_at   timestamptz default now()
)
```

---

## Project Structure

```
/app
  _layout.tsx              ← Root Stack layout
  (tabs)/
    _layout.tsx            ← Bottom tab navigator (haptics, filled icons)
    index.tsx              ← Home: event feed + category filter
    calendar.tsx           ← Calendar view (react-native-calendars)
    saved.tsx              ← Bookmarked events
    settings.tsx           ← Notification preferences
/components
  EventCard.tsx            ← Card: scale anim, bookmark, category badge, location, description
  CategoryFilter.tsx       ← Horizontal filter chips
  EventDetailModal.tsx     ← (stub) Bottom sheet detail view
/lib
  supabase.ts              ← Client + getEvents / getEventsByIds / getUpcomingEvents
  notifications.ts         ← scheduleEventReminder / cancelEventReminder / registerForPushNotifications
  storage.ts               ← Bookmarks + NotificationPrefs via AsyncStorage
  dummyData.ts             ← 6 fake events for offline dev/testing
/constants
  colors.ts                ← LPC palette + CategoryColors map
  categories.ts            ← CATEGORIES array with id / label / color
/supabase
  /migrations
    001_events.sql         ← events table + start_date / category indexes
  /functions
    /scrape-events
      index.ts             ← Deno edge function handler (cron setup docs inside)
      scraper.ts           ← parseEvents(): Trumba JSON → ParsedEvent[]
```

---

## Design Language

- **Primary color:** LPC Blue `#2D5F8A`
- **Accent:** Warm gold `#F5A623`
- **Background:** Off-white `#F8F8F6`, cards white `#FFFFFF`
- **Font:** System default (SF Pro on iOS, Roboto on Android)
- **Style:** Clean, minimal, card-based. No heavy gradients.
- Cards: subtle shadow, 12px border radius, category color-coded left border

### Category Colors

| Category     | Color                  |
| ------------ | ---------------------- |
| Academic     | `#4A90D9` (blue)       |
| Career       | `#7B68EE` (purple)     |
| Club/Social  | `#F5A623` (gold)       |
| Sports       | `#2ECC71` (green)      |
| Health       | `#E74C3C` (red)        |
| Financial Aid| `#1ABC9C` (teal)       |
| Other        | `#95A5A6` (gray)       |

---

## Data Source

- **URL:** `https://www.trumba.com/calendars/lpc.json`
  (The original `events.php` URL returns 404 — LPC uses the Trumba calendar widget)
- **Schedule:** Daily at 6:00 AM PST (14:00 UTC) via Supabase cron
- **Strategy:** Fetch Trumba JSON, strip HTML from location/description fields, auto-classify category, upsert on `(title, start_date)` conflict

---

## Key Rules for Claude Code

- Always use TypeScript, never plain JS
- Use NativeWind classes for all styling (no `StyleSheet.create` unless unavoidable)
- All data fetching goes through `/lib/supabase.ts`
- Never hardcode Supabase URL or anon key — use `.env`
- Bookmarks stored in AsyncStorage (no login required)
- Keep components small and single-purpose
- When in doubt, build mobile-first
- Supabase functions are Deno — excluded from `tsconfig.json`, use `npm:` imports
