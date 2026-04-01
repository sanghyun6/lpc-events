import {
  View,
  Text,
  Modal,
  ScrollView,
  Pressable,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { Event } from '@/lib/supabase';
import { CATEGORIES } from '@/constants/categories';
import { Colors } from '@/constants/colors';

interface EventDetailModalProps {
  visible: boolean;
  onClose: () => void;
  event: Event | null;
  isBookmarked: boolean;
  onBookmark: () => void;
}

function formatDateRange(start: string | null, end: string | null): string {
  if (!start) return 'Date TBD';

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

  const startStr = fmt(start);
  if (!end) return startStr;

  // Same day? Show end time only
  const startDay  = start.split('T')[0];
  const endDay    = end.split('T')[0];
  if (startDay === endDay) {
    const endTime = new Date(end).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return `${startStr} – ${endTime}`;
  }

  return `${startStr} –\n${fmt(end)}`;
}

export default function EventDetailModal({
  visible,
  onClose,
  event,
  isBookmarked,
  onBookmark,
}: EventDetailModalProps) {
  const insets = useSafeAreaInsets();

  if (!event) return null;

  const category   = CATEGORIES.find((c) => c.id === event.category);
  const badgeColor = category?.color ?? '#95A5A6';
  const badgeLabel = category?.label ?? 'Other';

  async function handleOpenUrl() {
    if (!event.url) return;
    const supported = await Linking.canOpenURL(event.url);
    if (supported) await Linking.openURL(event.url);
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Backdrop — tap to dismiss */}
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
        onPress={onClose}
      >
        {/* Sheet — stop propagation so taps inside don't close */}
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: '85%',
            paddingBottom: insets.bottom || 16,
          }}
        >
          {/* Drag handle */}
          <View className="items-center pt-3 pb-1">
            <View className="w-10 h-1 rounded-full bg-[#D1D5DB]" />
          </View>

          {/* Header row */}
          <View className="flex-row items-start justify-between px-5 pt-3 pb-2 gap-3">
            <Text
              className="text-xl font-bold text-[#1A1A1A] flex-1 leading-7"
              numberOfLines={3}
            >
              {event.title}
            </Text>
            <View className="flex-row items-center gap-3 pt-0.5">
              {/* Bookmark toggle */}
              <TouchableOpacity onPress={onBookmark} hitSlop={8}>
                <Ionicons
                  name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={22}
                  color={isBookmarked ? Colors.primary : '#9CA3AF'}
                />
              </TouchableOpacity>
              {/* Close */}
              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Divider */}
          <View className="h-px bg-[#F3F4F6] mx-5" />

          {/* Scrollable body */}
          <ScrollView
            className="px-5"
            contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Category badge */}
            <View
              className="self-start px-3 py-1 rounded-full mb-4"
              style={{ backgroundColor: badgeColor + '22' }}
            >
              <Text className="text-sm font-semibold" style={{ color: badgeColor }}>
                {badgeLabel}
              </Text>
            </View>

            {/* Date / time */}
            <View className="flex-row items-start gap-3 mb-3">
              <Ionicons name="calendar-outline" size={18} color="#6B7280" style={{ marginTop: 1 }} />
              <Text className="text-sm text-[#374151] flex-1 leading-5">
                {formatDateRange(event.start_date, event.end_date)}
              </Text>
            </View>

            {/* Location */}
            {event.location ? (
              <View className="flex-row items-start gap-3 mb-3">
                <Ionicons name="location-outline" size={18} color="#6B7280" style={{ marginTop: 1 }} />
                <Text className="text-sm text-[#374151] flex-1 leading-5">
                  {event.location}
                </Text>
              </View>
            ) : null}

            {/* Description */}
            {event.description ? (
              <View className="mt-1 mb-2">
                <Text className="text-sm font-semibold text-[#1A1A1A] mb-1">About</Text>
                <Text className="text-sm text-[#374151] leading-6">
                  {event.description}
                </Text>
              </View>
            ) : null}
          </ScrollView>

          {/* "View on LPC Website" button */}
          {event.url ? (
            <View className="px-5 pt-3">
              <TouchableOpacity
                onPress={handleOpenUrl}
                className="flex-row items-center justify-center gap-2 rounded-xl py-3.5"
                style={{ backgroundColor: Colors.primary }}
                activeOpacity={0.85}
              >
                <Ionicons name="open-outline" size={18} color="#FFFFFF" />
                <Text className="text-base font-semibold text-white">
                  View on LPC Website
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
