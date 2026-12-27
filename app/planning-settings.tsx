import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { SegmentedControl, Toggle } from '../components/controls';
import { useTheme } from '../theme';
import { PlanningStyle, useSettings } from '../lib/store/settings';
import { minToLabel } from '../lib/types';

function StepperRow({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
      <Text variant="body" color={t.colors.sub}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} earlier`}
          onPress={() => onChange((value - 30 + 1440) % 1440)}
          style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text variant="cardTitle">−</Text>
        </Pressable>
        <Text variant="taskTitle" style={{ width: 74, textAlign: 'center' }}>{minToLabel(value)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} later`}
          onPress={() => onChange((value + 30) % 1440)}
          style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text variant="cardTitle">+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function PlanningSettingsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const s = useSettings();

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Planning & Focus</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Schedule rhythm, day window, focus flow, and reminders.
      </Text>

      <Card style={{ marginTop: t.spacing.lg, gap: t.spacing.lg }}>
        <View>
          <Text variant="label" color={c.sub}>Planning style</Text>
          <SegmentedControl<PlanningStyle>
            options={[
              { key: 'structured', label: 'Structured' },
              { key: 'flexible', label: 'Flexible' },
              { key: 'minimal', label: 'Minimal' },
            ]}
            value={s.planningStyle}
            onChange={(v) => s.set({ planningStyle: v })}
            style={{ marginTop: 8 }}
          />
        </View>

        <View style={{ gap: 4 }}>
          <Text variant="label" color={c.sub}>Day window</Text>
          <StepperRow label="Wake" value={s.wakeMin} onChange={(v) => s.set({ wakeMin: v })} />
          <StepperRow label="Lunch" value={s.lunchMin} onChange={(v) => s.set({ lunchMin: v })} />
          <StepperRow label="Dinner" value={s.dinnerMin} onChange={(v) => s.set({ dinnerMin: v })} />
          <StepperRow label="Wind down" value={s.sleepMin} onChange={(v) => s.set({ sleepMin: v })} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text variant="taskTitle">Auto-restart focus</Text>
            <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
              Start the next timed block automatically after completion.
            </Text>
          </View>
          <Toggle value={s.autoRestartFocus} onChange={(v) => s.set({ autoRestartFocus: v })} label="Auto restart focus" />
        </View>

        <Button title="Notification settings" kind="secondary" compact onPress={() => router.push('/notification-settings')} />
      </Card>
    </Screen>
  );
}
