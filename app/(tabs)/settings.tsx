import { useState, useCallback } from 'react';
import { View, Text, Switch, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';
import { CATEGORIES } from '@/constants/categories';
import { Colors } from '@/constants/colors';
import {
  getNotificationPrefs,
  saveNotificationPrefs,
  type NotificationPrefs,
} from '@/lib/storage';
import { requestPermissions, cancelAllReminders } from '@/lib/notifications';

const VERSION = Constants.expoConfig?.version ?? '1.0.0';

const TIMING_OPTIONS: { label: string; value: 1 | 3 | 7 }[] = [
  { label: '1 day before',  value: 1 },
  { label: '3 days before', value: 3 },
  { label: '1 week before', value: 7 },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);

  useFocusEffect(
    useCallback(() => {
      getNotificationPrefs().then(setPrefs);
    }, []),
  );

  async function update(patch: Partial<NotificationPrefs>) {
    if (!prefs) return;
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await saveNotificationPrefs(next);
  }

  async function handleToggleEnabled(value: boolean) {
    if (value) {
      const granted = await requestPermissions();
      if (!granted) return; // user denied — keep toggle off
    } else {
      await cancelAllReminders();
    }
    await update({ enabled: value });
  }

  async function handleToggleCategory(categoryId: string, value: boolean) {
    if (!prefs) return;
    const next = value
      ? [...prefs.categories, categoryId]
      : prefs.categories.filter((id) => id !== categoryId);
    await update({ categories: next });
  }

  if (!prefs) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F8F8F6]">
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F8F8F6]">
      {/* Header */}
      <View
        className="px-5 pb-4"
        style={{ backgroundColor: Colors.primary, paddingTop: insets.top + 12 }}
      >
        <Text className="text-2xl font-bold text-white">Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Notifications section ── */}
        <SectionHeader title="Notifications" />
        <Card>
          <Row
            label="Enable notifications"
            right={
              <Switch
                value={prefs.enabled}
                onValueChange={handleToggleEnabled}
                trackColor={{ true: Colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </Card>

        {prefs.enabled && (
          <>
            <SectionHeader title="Reminder timing" />
            <Card>
              {TIMING_OPTIONS.map(({ label, value }, i) => (
                <TouchableOpacity
                  key={value}
                  onPress={() => update({ daysBefore: value })}
                  className="flex-row items-center justify-between py-3 px-4"
                  style={i < TIMING_OPTIONS.length - 1 ? { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' } : undefined}
                >
                  <Text className="text-base text-[#1A1A1A]">{label}</Text>
                  <View
                    className="w-5 h-5 rounded-full border-2 items-center justify-center"
                    style={{ borderColor: prefs.daysBefore === value ? Colors.primary : '#D1D5DB' }}
                  >
                    {prefs.daysBefore === value && (
                      <View
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: Colors.primary }}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </Card>

            <SectionHeader title="Categories" />
            <Card>
              {CATEGORIES.map((cat, i) => (
                <Row
                  key={cat.id}
                  label={cat.label}
                  labelDot={cat.color}
                  last={i === CATEGORIES.length - 1}
                  right={
                    <Switch
                      value={prefs.categories.includes(cat.id)}
                      onValueChange={(v) => handleToggleCategory(cat.id, v)}
                      trackColor={{ true: cat.color }}
                      thumbColor="#FFFFFF"
                    />
                  }
                />
              ))}
            </Card>
          </>
        )}

        {/* ── About section ── */}
        <SectionHeader title="About" />
        <Card>
          <Row label="App version" right={<Text className="text-sm text-[#6B7280]">{VERSION}</Text>} last={false} />
          <Row label="Data source" right={<Text className="text-sm text-[#6B7280]">Las Positas College</Text>} last />
        </Card>
      </ScrollView>
    </View>
  );
}

// ── Small layout helpers ───────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-xs font-semibold text-[#6B7280] uppercase tracking-widest px-5 pt-6 pb-2">
      {title}
    </Text>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      className="mx-4 bg-white rounded-xl overflow-hidden"
      style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 1 }}
    >
      {children}
    </View>
  );
}

interface RowProps {
  label: string;
  labelDot?: string;
  right: React.ReactNode;
  last?: boolean;
}

function Row({ label, labelDot, right, last = true }: RowProps) {
  return (
    <View
      className="flex-row items-center justify-between px-4 py-3"
      style={!last ? { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' } : undefined}
    >
      <View className="flex-row items-center gap-2">
        {labelDot && (
          <View className="w-3 h-3 rounded-full" style={{ backgroundColor: labelDot }} />
        )}
        <Text className="text-base text-[#1A1A1A]">{label}</Text>
      </View>
      {right}
    </View>
  );
}
