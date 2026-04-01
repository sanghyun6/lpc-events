import { useState, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { Event } from '@/lib/supabase';
import { getEventsByIds } from '@/lib/supabase';
import { getBookmarks, removeBookmark } from '@/lib/storage';
import EventCard from '@/components/EventCard';
import EventDetailModal from '@/components/EventDetailModal';
import { Colors } from '@/constants/colors';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();

  const [events, setEvents] = useState<Event[]>([]);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  async function load() {
    setError(null);
    try {
      const ids = await getBookmarks();
      const data = await getEventsByIds(ids);
      setBookmarks(new Set(ids));
      setEvents(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load saved events.');
    }
  }

  // Reload every time the tab comes into focus so additions from Home appear immediately.
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, []),
  );

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function handleRemove(event: Event) {
    await removeBookmark(event.id);
    // Update local state without a re-fetch.
    setBookmarks((prev) => {
      const next = new Set(prev);
      next.delete(event.id);
      return next;
    });
    setEvents((prev) => prev.filter((e) => e.id !== event.id));
  }

  return (
    <View className="flex-1 bg-[#F8F8F6]">
      {/* Header */}
      <View
        className="px-5 pb-4"
        style={{ backgroundColor: Colors.primary, paddingTop: insets.top + 12 }}
      >
        <Text className="text-2xl font-bold text-white">Saved Events</Text>
        <Text className="text-sm text-white/70 mt-0.5">
          {bookmarks.size} {bookmarks.size === 1 ? 'event' : 'events'} bookmarked
        </Text>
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
            Could not load saved events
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
              onBookmark={() => handleRemove(item)}
            />
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center pt-24 px-8">
              <Ionicons name="bookmark-outline" size={48} color={Colors.tabBarInactive} />
              <Text className="text-base font-semibold text-[#1A1A1A] text-center mt-4">
                No saved events yet
              </Text>
              <Text className="text-sm text-[#6B7280] text-center mt-1">
                Tap the bookmark icon on any event to save it here.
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
        onBookmark={() => { if (selectedEvent) handleRemove(selectedEvent); }}
      />
    </View>
  );
}
