import { View, Text, Pressable, Animated } from 'react-native';
import { useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { Event } from '@/lib/supabase';
import { CATEGORIES } from '@/constants/categories';

interface EventCardProps {
  event: Event;
  onPress: () => void;
  isBookmarked: boolean;
  onBookmark: () => void;
}

function formatDate(isoString: string | null): string {
  if (!isoString) return 'Date TBD';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function EventCard({ event, onPress, isBookmarked, onBookmark }: EventCardProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const category = CATEGORIES.find((c) => c.id === event.category);
  const borderColor = category?.color ?? '#95A5A6';
  const badgeColor  = category?.color ?? '#95A5A6';
  const badgeLabel  = category?.label ?? 'Other';

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  }

  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  }

  return (
    <Animated.View style={{ transform: [{ scale }], marginHorizontal: 16, marginBottom: 12 }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          borderLeftWidth: 4,
          borderLeftColor: borderColor,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
          padding: 14,
        }}
      >
        {/* Title row */}
        <View className="flex-row items-start justify-between gap-2">
          <Text className="text-base font-semibold text-[#1A1A1A] flex-1" numberOfLines={2}>
            {event.title}
          </Text>
          <Pressable onPress={onBookmark} hitSlop={8}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isBookmarked ? '#2D5F8A' : '#9CA3AF'}
            />
          </Pressable>
        </View>

        {/* Date */}
        <Text className="text-sm text-[#6B7280] mt-1">
          {formatDate(event.start_date)}
        </Text>

        {/* Location — only rendered when present */}
        {event.location ? (
          <Text className="text-sm text-[#6B7280] mt-0.5" numberOfLines={1}>
            📍 {event.location}
          </Text>
        ) : null}

        {/* Description preview — max 2 lines */}
        {event.description ? (
          <Text className="text-sm text-[#6B7280] mt-1 leading-5" numberOfLines={2}>
            {event.description}
          </Text>
        ) : null}

        {/* Category badge */}
        <View
          className="self-start mt-2 px-2 py-0.5 rounded-full"
          style={{ backgroundColor: badgeColor + '22' }}
        >
          <Text className="text-xs font-medium" style={{ color: badgeColor }}>
            {badgeLabel}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
