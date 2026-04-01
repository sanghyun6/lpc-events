import { useState, useCallback, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Calendar } from 'react-native-calendars';
import type { DateData } from 'react-native-calendars';
import type { MarkedDates } from 'react-native-calendars/src/types';
import type { Event } from '@/lib/supabase';
import { getEvents } from '@/lib/supabase';
import { getBookmarks, saveBookmark, removeBookmark, getNotificationPrefs } from '@/lib/storage';
import { scheduleEventReminder, cancelEventReminder } from '@/lib/notifications';
import EventCard from '@/components/EventCard';
import EventDetailModal from '@/components/EventDetailModal';
import { Colors } from '@/constants/colors';

const TODAY = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

function toDateKey(isoString: string): string {
  return isoString.split('T')[0];
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();

  const [events, setEvents] = useState<Event[]>([]);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [selectedDate, setSelectedDate] = useState<string>(TODAY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setError(null);
      Promise.all([
        getEvents(),
        getBookmarks(),
      ])
        .then(([data, ids]) => {
          setEvents(data);
          setBookmarks(new Set(ids));
        })
        .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load events.'))
        .finally(() => setLoading(false));
    }, []),
  );

  // Build MarkedDates: dot on every date with events + highlight for selected date
  const markedDates = useMemo<MarkedDates>(() => {
    const marks: MarkedDates = {};

    for (const event of events) {
      if (!event.start_date) continue;
      const key = toDateKey(event.start_date);
      if (!marks[key]) {
        marks[key] = { marked: true, dotColor: Colors.primary };
      }
    }

    // Selected day — preserve dot if present
    marks[selectedDate] = {
      ...(marks[selectedDate] ?? {}),
      selected: true,
      selectedColor: Colors.primary,
    };

    return marks;
  }, [events, selectedDate]);

  // Events for the selected date
  const dayEvents = useMemo(
    () => events.filter((e) => e.start_date && toDateKey(e.start_date) === selectedDate),
    [events, selectedDate],
  );

  async function handleBookmark(event: Event) {
    const next = new Set(bookmarks);
    if (next.has(event.id)) {
      next.delete(event.id);
      await removeBookmark(event.id);
      await cancelEventReminder(event.id);
    } else {
      next.add(event.id);
      await saveBookmark(event.id);
      const prefs = await getNotificationPrefs();
      if (prefs.enabled && event.category && prefs.categories.includes(event.category)) {
        await scheduleEventReminder(event, prefs.daysBefore);
      }
    }
    setBookmarks(next);
  }

  const selectedLabel = useMemo(() => {
    const d = new Date(selectedDate + 'T12:00:00'); // noon avoids TZ edge cases
    return d.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric',
    });
  }, [selectedDate]);

  return (
    <View className="flex-1 bg-[#F8F8F6]">
      {/* Header */}
      <View
        className="px-5 pb-4"
        style={{ backgroundColor: Colors.primary, paddingTop: insets.top + 12 }}
      >
        <Text className="text-2xl font-bold text-white">Calendar</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-4xl mb-3">⚠️</Text>
          <Text className="text-base font-semibold text-[#1A1A1A] text-center">
            Could not load events
          </Text>
          <Text className="text-sm text-[#6B7280] text-center mt-1">{error}</Text>
        </View>
      ) : (
        <FlatList
          data={dayEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          ListHeaderComponent={
            <>
              {/* Calendar widget */}
              <Calendar
                current={TODAY}
                markedDates={markedDates}
                onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
                theme={{
                  backgroundColor: '#FFFFFF',
                  calendarBackground: '#FFFFFF',
                  todayTextColor: Colors.primary,
                  todayBackgroundColor: '#EBF3FB',
                  selectedDayBackgroundColor: Colors.primary,
                  selectedDayTextColor: '#FFFFFF',
                  arrowColor: Colors.primary,
                  dotColor: Colors.primary,
                  selectedDotColor: '#FFFFFF',
                  monthTextColor: '#1A1A1A',
                  textDayFontSize: 14,
                  textMonthFontSize: 15,
                  textMonthFontWeight: '600',
                  textDayHeaderFontSize: 12,
                  textDayHeaderFontWeight: '600',
                }}
              />

              {/* Selected date label + count */}
              <View className="px-5 pt-5 pb-2 flex-row items-baseline justify-between">
                <Text className="text-base font-semibold text-[#1A1A1A]">
                  {selectedDate === TODAY ? 'Today' : selectedLabel}
                </Text>
                <Text className="text-sm text-[#6B7280]">
                  {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                </Text>
              </View>
            </>
          }
          renderItem={({ item }) => (
            <EventCard
              event={item}
              isBookmarked={bookmarks.has(item.id)}
              onPress={() => { setSelectedEvent(item); setModalVisible(true); }}
              onBookmark={() => handleBookmark(item)}
            />
          )}
          ListEmptyComponent={
            <View className="items-center justify-center pt-12 px-8">
              <Text className="text-4xl mb-3">🗓️</Text>
              <Text className="text-base font-semibold text-[#1A1A1A] text-center">
                No events on this day
              </Text>
              <Text className="text-sm text-[#6B7280] text-center mt-1">
                Tap another date to explore upcoming events.
              </Text>
            </View>
          }
        />
      )}

      <EventDetailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        event={selectedEvent}
        isBookmarked={selectedEvent ? bookmarks.has(selectedEvent.id) : false}
        onBookmark={() => { if (selectedEvent) handleBookmark(selectedEvent); }}
      />
    </View>
  );
}
