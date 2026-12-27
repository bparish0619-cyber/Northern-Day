import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Icon } from '../components/Icons';
import { normalizeRoomTheme, Room, ROOM_THEME_OPTIONS } from '../components/Room';
import { PET_OPTIONS } from '../components/RoomPet';
import { SegmentedControl, Toggle } from '../components/controls';
import { useTheme } from '../theme';
import { Appearance, useSettings } from '../lib/store/settings';

export default function AppearanceSettingsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const s = useSettings();
  const activeRoom = normalizeRoomTheme(s.roomTheme);

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Appearance</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Theme, mountain room, companion pet, and readability.
      </Text>

      <View style={{ marginTop: t.spacing.lg }}>
        <Room height={164} completion={0.5} showWeatherBadge={false} />
      </View>

      <Card style={{ marginTop: t.spacing.lg, gap: t.spacing.lg }}>
        <View>
          <Text variant="label" color={c.sub}>Theme</Text>
          <SegmentedControl<Appearance>
            options={[
              { key: 'system', label: 'System' },
              { key: 'light', label: 'Sepia Light' },
              { key: 'dark', label: 'Dark' },
            ]}
            value={s.appearance}
            onChange={(v) => s.set({ appearance: v })}
            style={{ marginTop: 8 }}
          />
        </View>

        <View>
          <Text variant="label" color={c.sub}>Room style</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {ROOM_THEME_OPTIONS.map((opt) => {
              const selected = activeRoom === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => s.set({ roomTheme: opt.id })}
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: t.radius.pill,
                    backgroundColor: selected ? c.sage : c.surfaceAlt,
                    borderWidth: 1.5,
                    borderColor: selected ? (t.dark ? '#8AD085' : '#3C5B3A') : c.border,
                  }}
                >
                  <Text variant="caption" color={selected ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <Text variant="label" color={c.sub}>Room pet</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {PET_OPTIONS.map((opt) => {
              const selected = (s.petType ?? 'bunny') === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => s.set({ petType: opt.id })}
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: t.radius.pill,
                    backgroundColor: selected ? c.sage : c.surfaceAlt,
                    borderWidth: 1.5,
                    borderColor: selected ? (t.dark ? '#8AD085' : '#3C5B3A') : c.border,
                  }}
                >
                  <Text variant="caption" color={selected ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text variant="taskTitle">Reduce motion</Text>
            <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>Calmer transitions, static Room & pet.</Text>
          </View>
          <Toggle value={s.reduceMotion} onChange={(v) => s.set({ reduceMotion: v })} label="Reduce motion" />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text variant="taskTitle">High contrast</Text>
            <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>Solid surfaces and stronger outlines.</Text>
          </View>
          <Toggle value={s.highContrast} onChange={(v) => s.set({ highContrast: v })} label="High contrast" />
        </View>
      </Card>
    </Screen>
  );
}
