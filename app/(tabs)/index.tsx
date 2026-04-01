import { useState, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import type { Event } from '@/lib/supabase';
import { getEvents } from '@/lib/supabase';
import { getBookmarks, saveBookmark, removeBookmark, getNotificationPrefs } from '@/lib/storage';
import { scheduleEventReminder, cancelEventReminder } from '@/lib/notifications';
import EventCard from '@/components/EventCard';
import CategoryFilter from '@/components/CategoryFilter';
import EventDetailModal from '@/components/EventDetailModal';
import { Colors } from '@/constants/colors';

const TODAY = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  const [selected, setSelected] = useState('all');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  async function fetchEvents(category: string) {
    setError(null);
    try {
      const data = await getEvents(category === 'all' ? undefined : category);
      setEvents(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load events.');
    }
  }

  // Initial load + reload bookmarks whenever screen gains focus
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      Promise.all([
        fetchEvents(selected),
        getBookmarks().then((ids) => setBookmarks(new Set(ids))),
      ]).finally(() => setLoading(false));
    }, []),
  );

  async function handleCategorySelect(category: string) {
    setSelected(category);
    setLoading(true);
    await fetchEvents(category);
    setLoading(false);
  }

  async function handleRefresh() {
    setRefreshing(true);
    await fetchEvents(selected);
    setRefreshing(false);
  }

  async function handleBookmark(event: Event) {
    const next = new Set(bookmarks);
    if (next.has(event.id)) {
      next.delete(event.id);
      await removeBookmark(event.id);
      await cancelEventReminder(event.id);
    } else {
      next.add(event.id);
      await saveBookmark(event.id);
      // Auto-schedule reminder if notifications are enabled for this category
      const prefs = await getNotificationPrefs();
      if (
        prefs.enabled &&
        event.category &&
        prefs.categories.includes(event.category)
      ) {
        await scheduleEventReminder(event, prefs.daysBefore);
      }
    }
    setBookmarks(next);
  }

  return (
    <View className="flex-1 bg-[#F8F8F6]">
      {/* Header */}
      <View
        className="px-5 pb-4"
        style={{ backgroundColor: Colors.primary, paddingTop: insets.top + 12 }}
      >
        <Text className="text-2xl font-bold text-white">LPC Events</Text>
        <Text className="text-sm text-white/70 mt-0.5">{TODAY}</Text>
      </View>

      {/* Category filter */}
      <View className="bg-white border-b border-[#E5E7EB]">
        <CategoryFilter selected={selected} onSelect={handleCategorySelect} />
      </View>

      {/* Body */}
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
          data={events}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: insets.bottom + 16 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.primary}
            />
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
            <View className="flex-1 items-center justify-center pt-24 px-8">
              <Text className="text-4xl mb-3">📭</Text>
              <Text className="text-base font-semibold text-[#1A1A1A] text-center">
                No events in this category
              </Text>
              <Text className="text-sm text-[#6B7280] text-center mt-1">
                Check back later or try a different filter.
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
