import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Room } from '../../components/Room';
import { GlassSurface } from '../../components/GlassSurface';
import { Icon, weatherIconName } from '../../components/Icons';
import { TextField } from '../../components/controls';
import { AppTourModal } from '../../components/AppTourModal';
import { UserAvatar } from '../../components/Avatar';
import { VoiceMicButton } from '../../components/VoiceMicButton';
import { useIsTablet, useTheme } from '../../theme';
import { useSettings } from '../../lib/store/settings';
import { tasksForDate, useTasks } from '../../lib/store/tasks';
import { useStudy } from '../../lib/store/study';
import { useWeather } from '../../lib/store/weather';
import { formatTemp } from '../../lib/weather';
import { decipherVoiceToTasks } from '../../lib/study/ai';
import { loadAiKey } from '../../lib/secureKeys';
import { EnergyChoice, recommendEnergyTasks, recommendRescueAction } from '../../lib/study/energy';
import { parseQuickCapture } from '../../lib/study/quickCapture';
import { minToLabel, todayISO } from '../../lib/types';
import { longDateLabel } from '../../lib/format';
import { TaskCard } from '../../components/TaskCard';
import { freeSlots } from '../../lib/schedule';
import { useToast } from '../../components/Toast';

function greeting(name: string): string {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name}` : part;
}

export default function TodayScreen() {
  const t = useTheme();
  const c = t.colors;
  const isTablet = useIsTablet();
  const router = useRouter();
  const toast = useToast();
  const scrollRef = useRef<ScrollView>(null);

  const name = useSettings((s) => s.name);
  const avatarId = useSettings((s) => s.avatarId);
  const avatarUri = useSettings((s) => s.avatarUri);
  const wakeMin = useSettings((s) => s.wakeMin);
  const sleepMin = useSettings((s) => s.sleepMin);
  const tourSeen = useSettings((s) => s.tourSeen);
  const aiProvider = useSettings((s) => s.aiProvider);
  const aiModels = useSettings((s) => s.aiModels);
  const setSettings = useSettings((s) => s.set);

  const tasks = useTasks((s) => s.tasks);
  const addTask = useTasks((s) => s.addTask);
  const setStatus = useTasks((s) => s.setStatus);
  const setFocusTask = useTasks((s) => s.setFocusTask);

  const habits = useStudy((s) => s.habits);
  const habitLogs = useStudy((s) => s.habitLogs);
  const toggleHabit = useStudy((s) => s.toggleHabitForDate);
  const brainDump = useStudy((s) => s.brainDump);
  const addBrainDump = useStudy((s) => s.addBrainDump);
  const updateBrainDumpState = useStudy((s) => s.updateBrainDumpState);

  const weatherSnap = useWeather((s) => s.snapshot);
  const tempUnit = useWeather((s) => s.tempUnit);

  const [energy, setEnergy] = useState<EnergyChoice>('medium');
  const [dumpInput, setDumpInput] = useState('');
  const [aiDumpBusy, setAiDumpBusy] = useState(false);
  const voiceBaseRef = useRef('');

  const todayKey = todayISO();
  const today = useMemo(() => tasksForDate(tasks, todayKey), [tasks, todayKey]);
  const done = today.filter((x) => x.status === 'completed');
  const free = useMemo(() => freeSlots(today, wakeMin, sleepMin, 45), [sleepMin, today, wakeMin]);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const completion = today.length ? done.length / today.length : 0;

  const energyRecs = useMemo(() => recommendEnergyTasks(tasks, energy, new Date(), 2), [tasks, energy]);
  const rescue = useMemo(() => recommendRescueAction(tasks, energy, new Date(), sleepMin), [tasks, energy, sleepMin]);
  const openDump = useMemo(() => brainDump.filter((b) => b.state === 'open').slice(0, 3), [brainDump]);
  const todayHabitIds = habitLogs[todayKey] ?? [];

  const captureThought = () => {
    const clean = dumpInput.trim();
    if (!clean) return;
    addBrainDump(clean);
    setDumpInput('');
    toast.show({ message: 'Captured to inbox.' });
  };

  const organizeDumpWithAi = async (id: string, content: string) => {
    if (aiDumpBusy) return;
    const apiKey = await loadAiKey(aiProvider);
    if (!apiKey) {
      toast.show({ message: 'Add an AI key in Settings to auto-sort.' });
      return;
    }
    setAiDumpBusy(true);
    try {
      const items = await decipherVoiceToTasks({
        text: content,
        provider: aiProvider,
        model: aiModels[aiProvider],
        apiKey,
      });
      if (items.length === 0) {
        toast.show({ message: 'No tasks found in that note.' });
        return;
      }
      let firstId: string | undefined;
      for (const item of items) {
        const created = addTask({
          name: item.name,
          date: todayKey,
          startMin: item.startMin,
          durationMin: item.durationMin,
          priority: item.priority,
          category: item.category,
        });
        if (!firstId) firstId = created.id;
      }
      updateBrainDumpState(id, 'converted', firstId);
      toast.show({ message: `Added ${items.length} task${items.length === 1 ? '' : 's'} with AI.` });
    } catch {
      toast.show({ message: 'Could not organize with AI. Try + Task.' });
    } finally {
      setAiDumpBusy(false);
    }
  };

  const convertDump = (id: string, content: string) => {
    const parsed = parseQuickCapture(content);
    const created = addTask({
      name: parsed.title || content,
      date: parsed.date ?? todayKey,
      startMin: parsed.startMin,
      durationMin: 30,
      priority: 'should',
      category: 'personal',
    });
    updateBrainDumpState(id, 'converted', created.id);
    toast.show({ message: `Added “${created.name}” to your plan.` });
  };

  return (
    <Screen scrollRef={scrollRef} padBottom={160}>
      {/* Header with Profile Avatar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text variant="display">{greeting(name)}</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 2 }}>{longDateLabel()}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Open Profile" onPress={() => router.push('/(tabs)/profile')}>
          <UserAvatar avatarId={avatarId} avatarUri={avatarUri} size={48} />
        </Pressable>
      </View>

      {/* Quick Liquid Glass utility strip */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: t.spacing.md, flexWrap: 'wrap' }}>
        <Pressable accessibilityRole="button" onPress={() => router.push('/weather-settings' as never)}>
          <GlassSurface
            borderRadius={t.radius.pill}
            intensity={28}
            contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <Icon
              name={weatherSnap ? weatherIconName(weatherSnap.condition, weatherSnap.isDay) : 'location'}
              size={15}
              color={weatherSnap ? c.amber : c.sub}
            />
            <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: c.ink }}>
              {weatherSnap
                ? `${formatTemp(weatherSnap.tempC, tempUnit)} ${weatherSnap.location.name}`
                : 'Set weather'}
            </Text>
          </GlassSurface>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => router.push('/study-ai' as never)}>
          <GlassSurface
            borderRadius={t.radius.pill}
            intensity={28}
            contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <Icon name="sparkles" size={15} color={c.sageDeep} />
            <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: c.ink }}>Ask AI</Text>
          </GlassSurface>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => router.push('/insights' as never)}>
          <GlassSurface
            borderRadius={t.radius.pill}
            intensity={28}
            contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 }}
          >
            <Icon name="chart" size={15} color={c.blueText} />
            <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: c.ink }}>Insights</Text>
          </GlassSurface>
        </Pressable>
      </View>

      {/* Hero Room */}
      <View style={{ marginTop: t.spacing.lg }}>
        <Room completion={completion} height={isTablet ? 240 : 186} />
      </View>

      {/* Energy Match & Rescue */}
      <Card variant="glass" style={{ marginTop: t.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="bolt" size={16} color={c.sageDeep} />
            <Text variant="label" color={c.sageDeep}>Energy match</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['low', 'medium', 'high'] as EnergyChoice[]).map((lvl) => {
              const active = energy === lvl;
              return (
                <Pressable
                  key={lvl}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => setEnergy(lvl)}
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 6,
                    borderRadius: t.radius.pill,
                    backgroundColor: active ? c.sage : c.surfaceAlt,
                  }}
                >
                  <Text
                    variant="caption"
                    color={active ? c.onSage : c.sub}
                    style={{ fontFamily: 'Karla_700Bold', textTransform: 'capitalize' }}
                  >
                    {lvl}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {energyRecs.length > 0 ? (
          <View style={{ marginTop: t.spacing.md, gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text variant="cardTitle" numberOfLines={1}>{energyRecs[0].task.name}</Text>
                <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
                  {energyRecs[0].fitLabel} · {energyRecs[0].reason}
                </Text>
              </View>
              <Button
                title="Focus"
                compact
                icon="play"
                onPress={() => {
                  setFocusTask(energyRecs[0].task.id);
                  router.push('/focus');
                }}
              />
            </View>
            {rescue.status === 'ready' && rescue.action && energy === 'low' && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setFocusTask(rescue.action!.task.id);
                  router.push('/focus');
                }}
                style={{
                  marginTop: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  borderRadius: t.radius.sm,
                  backgroundColor: c.mustFill,
                }}
              >
                <Text variant="caption" color={c.mustText} style={{ fontFamily: 'Karla_700Bold' }}>
                  Rescue step ({rescue.action.durationMinutes} min): Start tiny on “{rescue.action.task.name}” →
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          <Text variant="body" color={c.sub} style={{ marginTop: 8 }}>
            Add a task or plan your morning to get calm energy-matched suggestions.
          </Text>
        )}
      </Card>

      {/* Empty Day */}
      {today.length === 0 && (
        <Card style={{ marginTop: t.spacing.lg, alignItems: 'center', paddingVertical: t.spacing.xl }}>
          <Text variant="title" center>A fresh, open day</Text>
          <Text variant="body" color={c.sub} center style={{ marginTop: 6 }}>
            Nothing planned yet. Brain-dump what matters and Northern Day shapes a gentle timeline.
          </Text>
          <Button title="Plan my morning" icon="sparkles" onPress={() => router.push('/planning')} style={{ marginTop: t.spacing.lg, alignSelf: 'stretch' }} />
        </Card>
      )}

      {/* Timeline */}
      {today.length > 0 && (
        <View style={{ marginTop: t.spacing.xl }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Text variant="title">Today’s timeline</Text>
            <Pressable onPress={() => router.push('/evening')}>
              <Text variant="bodyBold" color={c.sageDeep}>Evening wrap →</Text>
            </Pressable>
          </View>
          <View style={{ gap: t.spacing.md, marginTop: t.spacing.md }}>
            {today.map((task, idx) => {
              const completedSlotPassed =
                task.status === 'completed' && task.startMin != null && task.startMin + task.durationMin <= nowMin;
              return (
                <View key={task.id} style={{ flexDirection: 'row', gap: t.spacing.md }}>
                  <View style={{ width: 48, paddingTop: 14 }}>
                    {task.startMin != null ? (
                      <>
                        <Text variant="bodyBold" color={c.sub}>{minToLabel(task.startMin).replace(/ (AM|PM)/, '')}</Text>
                        <Text variant="caption" color={c.faint}>{task.durationMin}m</Text>
                      </>
                    ) : (
                      <Text variant="caption" color={c.faint}>any{'\n'}time</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <TaskCard
                      task={task}
                      index={idx}
                      onPress={() => router.push(`/task/${task.id}`)}
                      toggleAccessibilityLabel={completedSlotPassed ? `View ${task.name} to reschedule it` : undefined}
                      onToggleComplete={() => {
                        if (completedSlotPassed) {
                          router.push(`/task/${task.id}`);
                          return;
                        }
                        setStatus(task.id, task.status === 'completed' ? 'not_started' : 'completed');
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          {free.length > 0 && (
            <View style={{ marginTop: t.spacing.lg, borderWidth: 1.4, borderStyle: 'dashed', borderColor: c.borderStrong, borderRadius: t.radius.md, padding: t.spacing.md }}>
              <Text variant="body" color={c.sub} center>
                Free slot · {minToLabel(free[0][0])} – {minToLabel(free[0][1])}
              </Text>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: t.spacing.md, marginTop: t.spacing.lg }}>
            <Card style={{ flex: 1 }}>
              <Text variant="label" color={c.sub}>Day progress</Text>
              <View style={{ height: 7, backgroundColor: c.trackFill, borderRadius: 4, marginTop: 10, overflow: 'hidden' }}>
                <View style={{ height: 7, width: `${Math.round(completion * 100)}%`, backgroundColor: c.sage, borderRadius: 4 }} />
              </View>
              <Text variant="bodyBold" style={{ marginTop: 8 }}>{done.length} of {today.length}</Text>
            </Card>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="My day went wrong — replan gently"
              onPress={() => router.push('/replan')}
              style={{
                flex: 1,
                borderRadius: t.radius.md,
                borderWidth: 1.5,
                borderColor: c.terra,
                alignItems: 'center',
                justifyContent: 'center',
                padding: t.spacing.md,
                backgroundColor: c.mustFill,
                gap: 4,
              }}
            >
              <Icon name="refresh" size={18} color={c.mustText} />
              <Text variant="taskTitle" color={c.mustText} center>Repair my day</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Daily Habits */}
      {habits.length > 0 && (
        <View style={{ marginTop: t.spacing.xl }}>
          <Text variant="title">Daily habits</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: t.spacing.sm }}>
            {habits.filter((h) => h.active).map((h) => {
              const checked = todayHabitIds.includes(h.id);
              return (
                <Pressable
                  key={h.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  onPress={() => toggleHabit(h.id, todayKey)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 13,
                    paddingVertical: 9,
                    borderRadius: t.radius.pill,
                    backgroundColor: checked ? c.sage : c.surface,
                    borderWidth: 1,
                    borderColor: checked ? c.sage : c.border,
                  }}
                >
                  {checked && <Icon name="check" size={14} color={c.onSage} strokeWidth={2.5} />}
                  <Text variant="caption" color={checked ? c.onSage : c.ink} style={{ fontFamily: 'Karla_700Bold' }}>
                    {h.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* Quick Brain Dump Inbox — auto-scrolls above the keyboard on focus */}
      <View style={{ marginTop: t.spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="inbox" size={18} color={c.sub} />
          <Text variant="title">Brain dump</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: t.spacing.sm, alignItems: 'center' }}>
          <TextField
            value={dumpInput}
            onChangeText={(v) => {
              setDumpInput(v);
              voiceBaseRef.current = v;
            }}
            placeholder="Write a thought…"
            returnKeyType="done"
            onFocus={() => {
              setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 280);
            }}
            onSubmitEditing={() => {
              captureThought();
              voiceBaseRef.current = '';
            }}
            style={{ flex: 1 }}
            accessibilityLabel="Quick brain dump"
          />
          <VoiceMicButton
            onResult={(text, isFinal) => {
              const prefix = voiceBaseRef.current.trim();
              const combined = prefix ? `${prefix} ${text}` : text;
              setDumpInput(combined);
              if (isFinal) voiceBaseRef.current = combined;
            }}
            onError={(msg) => toast.show({ message: msg })}
          />
          <Button
            title="Save"
            compact
            onPress={() => {
              captureThought();
              voiceBaseRef.current = '';
            }}
            disabled={!dumpInput.trim()}
          />
        </View>
        {openDump.length > 0 && (
          <View style={{ gap: 8, marginTop: t.spacing.sm }}>
            {openDump.map((item) => (
              <Card key={item.id} variant="tonal" style={{ padding: t.spacing.md, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text variant="body" style={{ flex: 1 }}>{item.content}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sort with AI"
                  disabled={aiDumpBusy}
                  onPress={() => organizeDumpWithAi(item.id, item.content)}
                  hitSlop={8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 3, opacity: aiDumpBusy ? 0.5 : 1 }}
                >
                  <Icon name="sparkles" size={14} color={c.blueText} />
                  <Text variant="caption" color={c.blueText} style={{ fontFamily: 'Karla_700Bold' }}>AI</Text>
                </Pressable>
                <Pressable onPress={() => convertDump(item.id, item.content)} hitSlop={8}>
                  <Text variant="caption" color={c.sageDeep} style={{ fontFamily: 'Karla_700Bold' }}>+ Task</Text>
                </Pressable>
                <Pressable onPress={() => updateBrainDumpState(item.id, 'resolved')} hitSlop={8}>
                  <Icon name="check" size={16} color={c.sub} />
                </Pressable>
              </Card>
            ))}
          </View>
        )}
      </View>

      <AppTourModal visible={!tourSeen} onClose={() => setSettings({ tourSeen: true })} />
    </Screen>
  );
}
