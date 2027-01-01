import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { PriorityChip } from '../../components/chips';
import { MiniAmbienceBar } from '../../components/MiniAmbienceBar';
import {
  normalizeRoomTheme,
  Room,
  ROOM_THEME_OPTIONS,
  RoomTimeState,
  useLiveRoomState,
} from '../../components/Room';
import { PET_OPTIONS, RoomPet } from '../../components/RoomPet';
import { Icon, IconName } from '../../components/Icons';
import { useIsTablet, useTheme } from '../../theme';
import { useSettings } from '../../lib/store/settings';
import { useTasks, tasksForDate } from '../../lib/store/tasks';
import { useWeather } from '../../lib/store/weather';
import { formatTemp } from '../../lib/weather';
import { addDaysISO, minToLabel, Mood, todayISO } from '../../lib/types';
import { useToast } from '../../components/Toast';

function statusLine(total: number, done: number, state: RoomTimeState): string {
  if (total === 0) {
    return state === 'night'
      ? 'Nothing on today. The hearth is warm anyway.'
      : 'Nothing on today. An open, quiet sanctuary.';
  }
  if (done === 0) return 'The day is still ahead of you.';
  if (done === total) return 'Everything done. Your space is glowing.';
  if (done / total >= 0.5) return 'More than halfway — the light feels warmer.';
  return 'The room is beginning to brighten.';
}

const TIME_NOTE: Record<RoomTimeState, string> = {
  morning: 'Morning · soft alpine light',
  afternoon: 'Afternoon · clear and warm',
  sunset: 'Sunset · lamp & hearth glow',
  night: 'Night · quiet starlight',
};

const MOOD_LABEL: Record<Mood, string> = {
  calm: 'Calm',
  productive: 'Productive',
  chaotic: 'Chaotic',
  heavy: 'Heavy',
};

export default function RoomScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const isTablet = useIsTablet();
  const state = useLiveRoomState();
  const roomTheme = useSettings((s) => s.roomTheme);
  const petType = useSettings((s) => s.petType);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  const setSettings = useSettings((s) => s.set);
  const tasks = useTasks((s) => s.tasks);
  const snapshots = useTasks((s) => s.snapshots);
  const setStatus = useTasks((s) => s.setStatus);
  const setFocusTask = useTasks((s) => s.setFocusTask);
  const weatherSnap = useWeather((s) => s.snapshot);
  const tempUnit = useWeather((s) => s.tempUnit);

  const activeTheme = normalizeRoomTheme(roomTheme);
  const today = useMemo(() => tasksForDate(tasks, todayISO()), [tasks]);
  const done = today.filter((x) => x.status === 'completed').length;
  const completion = today.length ? done / today.length : 0;

  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const open = today.filter((x) => x.status !== 'completed' && x.status !== 'skipped' && x.status !== 'rescheduled');
  const current =
    open.find((x) => x.startMin != null && x.startMin <= nowMin && x.startMin + x.durationMin > nowMin) ?? open[0];
  const next = open.find((x) => x !== current && (x.startMin == null || x.startMin >= nowMin));

  const past = useMemo(() => {
    const out = [];
    for (let i = 6; i >= 1; i--) {
      const iso = addDaysISO(todayISO(), -i);
      const snap = snapshots[iso];
      if (snap) out.push(snap);
    }
    return out;
  }, [snapshots]);

  const tiles: { icon: IconName; title: string; subtitle: string; color: string; route: string }[] = [
    { icon: 'waves', title: 'Ambience', subtitle: '8 offline sounds & music', color: c.sageDeep, route: '/ambience' },
    { icon: 'chart', title: 'Insights', subtitle: 'Heatmap & rhythm', color: c.blueText, route: '/insights' },
    { icon: 'sparkles', title: 'AI Companion', subtitle: 'Chat & translate', color: c.terra, route: '/study-ai' },
    { icon: 'book', title: 'Subjects', subtitle: 'Courses & exams', color: c.amber, route: '/subjects' },
  ];

  return (
    <Screen>
      <Text variant="display">Your room</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 2 }}>
        {TIME_NOTE[state]}
        {weatherSnap ? ` · ${weatherSnap.conditionLabel}, ${formatTemp(weatherSnap.tempC, tempUnit)}` : ''}
      </Text>

      <View style={{ marginTop: t.spacing.lg }}>
        <Room completion={completion} height={isTablet ? 330 : 268} showPetHud />
      </View>

      {/* Visible Alternative Room Theme Picker */}
      <Text variant="label" color={c.sub} style={{ marginTop: t.spacing.lg }}>Choose your room</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
      >
        {ROOM_THEME_OPTIONS.map((opt) => {
          const selected = activeTheme === opt.id;
          return (
            <Pressable
              key={opt.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setSettings({ roomTheme: opt.id })}
              style={{ width: 142 }}
            >
              <View
                style={{
                  borderRadius: t.radius.md,
                  borderWidth: selected ? 2.2 : 1,
                  borderColor: selected ? c.sage : c.border,
                  overflow: 'hidden',
                }}
              >
                <Room
                  state={state}
                  themeOverride={opt.id}
                  animatePet={false}
                  showWeatherBadge={false}
                  height={72}
                  completion={completion}
                />
              </View>
              <Text
                variant="caption"
                color={selected ? c.sageDeep : c.ink}
                style={{ fontFamily: selected ? 'Karla_700Bold' : 'Karla_600SemiBold', marginTop: 5 }}
                numberOfLines={1}
              >
                {opt.label}
              </Text>
              <Text variant="caption" color={c.faint} numberOfLines={1} style={{ fontSize: 10 }}>
                {opt.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Animated Room Pet Selector */}
      <Text variant="label" color={c.sub} style={{ marginTop: t.spacing.md }}>Choose your pet</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
      >
        {PET_OPTIONS.map((opt) => {
          const selected = (petType ?? 'bunny') === opt.id;
          return (
            <Pressable
              key={opt.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setSettings({ petType: opt.id })}
              style={{
                width: 96,
                paddingVertical: 10,
                paddingHorizontal: 8,
                borderRadius: t.radius.md,
                backgroundColor: selected ? (t.dark ? '#304732' : c.primaryContainer) : c.surface,
                borderWidth: selected ? 2 : 1,
                borderColor: selected ? c.sage : c.border,
                alignItems: 'center',
                gap: 4,
              }}
            >
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: t.dark ? 'rgba(242,232,213,0.12)' : 'rgba(46,36,28,0.06)',
                }}
              >
                <RoomPet
                  pet={opt.id}
                  size={48}
                  completion={completion}
                  animate={selected}
                  reduceMotion={reduceMotion}
                />
              </View>
              <Text
                variant="caption"
                color={selected ? (t.dark ? '#F5F0E6' : c.onPrimaryContainer) : c.ink}
                style={{ fontFamily: selected ? 'Karla_700Bold' : 'Karla_600SemiBold' }}
                numberOfLines={1}
              >
                {opt.label}
              </Text>
              <Text variant="caption" color={selected ? (t.dark ? '#D6DFD1' : c.onPrimaryContainer) : c.faint} style={{ fontSize: 9.5, opacity: selected ? 0.9 : 1 }} numberOfLines={1}>
                {opt.note}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ marginTop: t.spacing.sm }}>
        <MiniAmbienceBar onOpen={() => router.push('/ambience' as never)} />
      </View>

      <Text variant="title" style={{ marginTop: t.spacing.lg }}>
        {statusLine(today.length, done, state)}
      </Text>

      {today.length > 0 && (
        <>
          <View style={{ height: 7, backgroundColor: c.trackFill, borderRadius: 4, marginTop: t.spacing.md, overflow: 'hidden' }}>
            <View style={{ height: 7, width: `${Math.round(completion * 100)}%`, backgroundColor: c.sage, borderRadius: 4 }} />
          </View>
          <Text variant="caption" color={c.sub} style={{ marginTop: 6 }}>
            {done} of {today.length} done today
          </Text>
        </>
      )}

      {/* Studio Quick Grid */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm, marginTop: t.spacing.lg }}>
        {tiles.map((tile) => (
          <Pressable
            key={tile.route}
            accessibilityRole="button"
            onPress={() => router.push(tile.route as never)}
            style={{ width: '48.5%' }}
          >
            <Card variant="glass" style={{ minHeight: 84 }}>
              <Icon name={tile.icon} size={20} color={tile.color} />
              <Text variant="cardTitle" style={{ marginTop: 8 }}>{tile.title}</Text>
              <Text variant="caption" color={c.sub} numberOfLines={1}>{tile.subtitle}</Text>
            </Card>
          </Pressable>
        ))}
      </View>

      {current && (
        <Card style={{ marginTop: t.spacing.lg, padding: t.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
            <Text variant="label" color={c.sageDeep}>Now</Text>
            <View style={{ flex: 1 }} />
            <PriorityChip priority={current.priority} />
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push(`/task/${current.id}`)} style={{ marginTop: 4 }}>
            <Text variant="cardTitle" numberOfLines={1}>{current.name}</Text>
            <Text variant="caption" color={c.sub}>
              {current.startMin != null ? `${minToLabel(current.startMin)} · ` : ''}
              {current.durationMin} min
            </Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: t.spacing.sm, marginTop: t.spacing.sm }}>
            <Button
              title="Focus"
              icon="play"
              compact
              style={{ flex: 1 }}
              onPress={() => {
                setFocusTask(current.id);
                router.push('/focus');
              }}
            />
            <Button
              title="Done"
              icon="check"
              compact
              kind="secondary"
              style={{ flex: 1 }}
              onPress={() => {
                setStatus(current.id, 'completed');
                toast.show({
                  message: 'Nice — one more thing done.',
                  actionLabel: 'Undo',
                  onAction: () => setStatus(current.id, 'not_started'),
                });
              }}
            />
          </View>
        </Card>
      )}

      {next && (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/task/${next.id}`)}>
          <Card variant="tonal" style={{ marginTop: t.spacing.sm, padding: t.spacing.md, flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
            <Text variant="label" color={c.blueText}>Next</Text>
            <Text variant="taskTitle" numberOfLines={1} style={{ flex: 1 }}>{next.name}</Text>
            {next.startMin != null && <Text variant="caption" color={c.sub}>{minToLabel(next.startMin)}</Text>}
          </Card>
        </Pressable>
      )}

      <Text variant="title" style={{ marginTop: t.spacing.xxl }}>
        The days before
      </Text>
      {past.length === 0 ? (
        <Text variant="body" color={c.sub} style={{ marginTop: t.spacing.sm }}>
          Your days gather here as you close them in the evening check-in.
        </Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md, marginTop: t.spacing.md }}>
          {past.map((snap) => {
            const ratio = snap.plannedCount ? snap.completedCount / snap.plannedCount : 0;
            const d = new Date(`${snap.date}T12:00:00`);
            return (
              <View key={snap.date} style={{ width: isTablet ? 160 : 100 }}>
                <Room state="afternoon" showWeatherBadge={false} animatePet={false} weatherOverride={null} completion={ratio} height={isTablet ? 85 : 54} />
                <Text variant="caption" style={{ marginTop: 6 }}>
                  {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  {snap.mood ? ` · ${MOOD_LABEL[snap.mood]}` : ''}
                </Text>
                <Text variant="caption" color={c.sub}>
                  {snap.completedCount} of {snap.plannedCount} done
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
