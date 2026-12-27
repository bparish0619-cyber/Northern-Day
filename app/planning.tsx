import React, { useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { TextField } from '../components/controls';
import { VoiceMicButton } from '../components/VoiceMicButton';
import { CategoryChip, PlainChip, PriorityChip } from '../components/chips';
import { useTheme } from '../theme';
import { parseBrainDump, ParsedTask } from '../lib/parse';
import { decipherVoiceToTasks } from '../lib/study/ai';
import { loadAiKey } from '../lib/secureKeys';
import { buildDayTimeline, findConflicts } from '../lib/schedule';
import { useSettings } from '../lib/store/settings';
import { useTasks } from '../lib/store/tasks';
import { useToast } from '../components/Toast';
import {
  CATEGORIES, durationLabel, makeId, minToLabel, Priority, PRIORITY_GLYPH, Task, todayISO,
} from '../lib/types';

type Step = 1 | 2 | 3 | 4;

interface Draft extends ParsedTask {
  id: string;
  energy?: 'low' | 'high';
}

const NEXT_PRIORITY: Record<Priority, Priority> = { must: 'should', should: 'optional', optional: 'must' };
const DURATIONS = [15, 20, 30, 40, 45, 60, 90, 120];

export default function PlanningScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const { wakeMin, sleepMin, lunchMin, aiProvider, aiModels } = useSettings();
  const addTask = useTasks((s) => s.addTask);

  const [step, setStep] = useState<Step>(1);
  const [dump, setDump] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const voiceBaseRef = useRef('');

  const patch = (id: string, p: Partial<Draft>) =>
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const handleVoiceResult = (transcript: string, isFinal: boolean) => {
    const prefix = voiceBaseRef.current.trim();
    const combined = prefix ? `${prefix}\n${transcript}` : transcript;
    setDump(combined);
    if (isFinal) {
      voiceBaseRef.current = combined;
    }
  };

  const handleShapeWithAi = async () => {
    if (aiBusy || dump.trim().length < 2) return;
    const apiKey = await loadAiKey(aiProvider);
    if (!apiKey) {
      toast.show({ message: 'Add an AI key in Settings, or use Shape my day.' });
      return;
    }
    setAiBusy(true);
    try {
      const items = await decipherVoiceToTasks({
        text: dump,
        provider: aiProvider,
        model: aiModels[aiProvider],
        apiKey,
      });
      if (items.length === 0) {
        toast.show({ message: 'No tasks detected. Falling back to local sort.' });
        setDrafts(parseBrainDump(dump).map((p) => ({ ...p, id: makeId('d') })));
      } else {
        setDrafts(
          items.map((item) => ({
            id: makeId('d'),
            name: item.name,
            durationMin: item.durationMin,
            priority: item.priority,
            category: item.category,
            date: todayISO(),
            startMin: item.startMin,
            flexibility: item.startMin != null ? 'fixed' : 'flexible',
          }))
        );
      }
      setStep(2);
    } catch {
      toast.show({ message: 'AI sort unavailable. Using local sort instead.' });
      setDrafts(parseBrainDump(dump).map((p) => ({ ...p, id: makeId('d') })));
      setStep(2);
    } finally {
      setAiBusy(false);
    }
  };

  const scheduled = useMemo(() => {
    if (step !== 4) return [];
    const withLunch: Draft[] = [
      ...drafts,
      { id: '__lunch__', name: 'Lunch', category: 'meal', durationMin: 45, priority: 'should', date: todayISO(), startMin: lunchMin, flexibility: 'fixed' },
    ];
    const asTasks: Task[] = withLunch.map((d) => ({
      id: d.id, name: d.name, date: todayISO(), startMin: d.startMin, durationMin: d.durationMin,
      priority: d.priority, category: d.category, status: 'not_started', flexibility: d.flexibility,
      reminderMinBefore: 15, subtasks: [], createdAt: 0, energy: d.energy,
    }));
    const placements = buildDayTimeline(asTasks, wakeMin, sleepMin);
    return asTasks
      .map((x) => ({ ...x, startMin: placements.get(x.id) ?? null }))
      .sort((a, b) => (a.startMin ?? 1e9) - (b.startMin ?? 1e9));
  }, [step, drafts, wakeMin, sleepMin, lunchMin]);

  const conflicts = useMemo(() => findConflicts(scheduled), [scheduled]);
  const unplaced = scheduled.filter((x) => x.startMin == null);

  const confirm = () => {
    for (const x of scheduled) {
      if (x.id === '__lunch__') {
        addTask({ name: 'Lunch', category: 'meal', durationMin: 45, priority: 'should', date: todayISO(), startMin: x.startMin, flexibility: 'fixed', reminderMinBefore: null });
      } else {
        addTask({
          name: x.name, category: x.category, durationMin: x.durationMin, priority: x.priority,
          date: todayISO(), startMin: x.startMin, flexibility: x.flexibility, energy: x.energy,
        });
      }
    }
    router.replace('/(tabs)/today');
  };

  return (
    <Screen padBottom={48}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (step === 1 ? router.back() : setStep((s) => (s - 1) as Step))}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}
        >
          <Icon name="chevronLeft" size={20} color={c.sub} />
          <Text variant="bodyBold" color={c.sub}>Back</Text>
        </Pressable>
        <Text variant="label" color={c.sub}>Plan · {step} of 4</Text>
      </View>

      {step === 1 && (
        <>
          <Text variant="display" style={{ marginTop: 8 }}>What’s on your{'\n'}mind today?</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 6 }}>
            Type or speak freely — sort locally or with AI.
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: t.spacing.lg }}>
            <Text variant="label" color={c.sub}>Your list</Text>
            <VoiceMicButton
              continuous
              compact={false}
              label="Voice capture"
              onResult={(text, isFinal) => {
                if (dump !== voiceBaseRef.current && !text) return;
                handleVoiceResult(text, isFinal);
              }}
              onError={(msg) => toast.show({ message: msg })}
            />
          </View>

          <TextField
            value={dump}
            onChangeText={(v) => {
              setDump(v);
              voiceBaseRef.current = v;
            }}
            placeholder="Add items or speak naturally…"
            multiline
            numberOfLines={8}
            style={{ marginTop: t.spacing.sm, minHeight: 168, textAlignVertical: 'top' }}
            accessibilityLabel="Plan my day input"
          />

          <View style={{ gap: 10, marginTop: t.spacing.xl }}>
            <Button
              title="Shape my day"
              disabled={dump.trim().length < 2 || aiBusy}
              onPress={() => {
                setDrafts(parseBrainDump(dump).map((p) => ({ ...p, id: makeId('d') })));
                setStep(2);
              }}
            />
            <Button
              title={aiBusy ? 'Sorting with AI…' : 'Sort with AI'}
              kind="secondary"
              icon="sparkles"
              disabled={dump.trim().length < 2 || aiBusy}
              onPress={handleShapeWithAi}
            />
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Text variant="display" style={{ marginTop: 8 }}>Did we get{'\n'}these right?</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 6 }}>
            Tap a chip to adjust. Nothing is saved yet.
          </Text>
          <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
            {drafts.map((d) => (
              <Card key={d.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="cardTitle" style={{ flex: 1 }}>{d.name}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${d.name}`} hitSlop={8}
                    onPress={() => setDrafts((x) => x.filter((y) => y.id !== d.id))}>
                    <Icon name="close" size={18} color={c.faint} />
                  </Pressable>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Priority ${d.priority}, tap to change`}
                    onPress={() => patch(d.id, { priority: NEXT_PRIORITY[d.priority] })}>
                    <PriorityChip priority={d.priority} />
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Category ${d.category}, tap to change`}
                    onPress={() => patch(d.id, { category: CATEGORIES[(CATEGORIES.indexOf(d.category) + 1) % CATEGORIES.length] })}>
                    <CategoryChip category={d.category} />
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Duration ${d.durationMin} minutes, tap to change`}
                    onPress={() => {
                      const i = DURATIONS.findIndex((x) => x >= d.durationMin);
                      patch(d.id, { durationMin: DURATIONS[(i + 1) % DURATIONS.length] });
                    }}>
                    <PlainChip label={durationLabel(d.durationMin)} />
                  </Pressable>
                  {d.startMin != null && <PlainChip label={minToLabel(d.startMin)} selected />}
                </View>
              </Card>
            ))}
          </View>
          <Button title="Continue" disabled={drafts.length === 0} onPress={() => setStep(3)} style={{ marginTop: t.spacing.xl }} />
        </>
      )}

      {step === 3 && (
        <>
          <Text variant="display" style={{ marginTop: 8 }}>When’s your{'\n'}best energy?</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 6 }}>
            Mark deep focus tasks — ▲ musts are always protected.
          </Text>
          <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
            {drafts.map((d) => (
              <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text variant="taskTitle">{PRIORITY_GLYPH[d.priority]} {d.name}</Text>
                  <Text variant="caption" color={c.sub}>{durationLabel(d.durationMin)}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${d.name}: ${d.energy === 'high' ? 'deep focus' : 'light'} — tap to switch`}
                  onPress={() => patch(d.id, { energy: d.energy === 'high' ? 'low' : 'high' })}
                >
                  <PlainChip label={d.energy === 'high' ? 'Deep focus' : 'Light'} selected={d.energy === 'high'} />
                </Pressable>
              </Card>
            ))}
          </View>
          <Button title="Build my timeline" onPress={() => setStep(4)} style={{ marginTop: t.spacing.xl }} />
        </>
      )}

      {step === 4 && (
        <>
          <Text variant="display" style={{ marginTop: 8 }}>Here’s a gentle plan</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 6 }}>
            Lunch is protected. Open space is kept on purpose.
          </Text>

          {conflicts.length > 0 && (
            <Card style={{ marginTop: t.spacing.lg, backgroundColor: c.mustFill, borderColor: c.terra }}>
              <Text variant="taskTitle" color={c.mustText}>{conflicts[0].message}</Text>
              <View style={{ flexDirection: 'row', gap: t.spacing.lg, marginTop: 8 }}>
                <Pressable accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}
                  onPress={() => {
                    const later = conflicts[0].b;
                    if (later.id !== '__lunch__') {
                      patch(later.id, { startMin: null, flexibility: 'flexible' });
                    } else {
                      patch(conflicts[0].a.id, { startMin: null, flexibility: 'flexible' });
                    }
                  }}>
                  <Text variant="bodyBold" color={c.mustText}>Let it move</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}
                  onPress={() => {
                    const a = conflicts[0].a;
                    if (a.id !== '__lunch__') patch(a.id, { durationMin: Math.max(15, Math.round((a.durationMin * 0.7) / 5) * 5) });
                  }}>
                  <Text variant="bodyBold" color={c.mustText}>Shorten</Text>
                </Pressable>
              </View>
            </Card>
          )}

          <View style={{ gap: t.spacing.sm, marginTop: t.spacing.lg }}>
            {scheduled.map((x) => (
              <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
                <Text variant="bodyBold" color={c.sub} style={{ width: 46 }}>
                  {x.startMin != null ? minToLabel(x.startMin).replace(/ (AM|PM)/, '') : '—'}
                </Text>
                <Card style={{ flex: 1, paddingVertical: 10, backgroundColor: x.id === '__lunch__' ? c.surfaceAlt : c.surface }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text variant="taskTitle" style={{ flex: 1 }}>
                      {x.name} {x.id !== '__lunch__' ? PRIORITY_GLYPH[x.priority] : '· protected'}
                    </Text>
                    <Text variant="caption" color={c.sub}>
                      {x.flexibility === 'fixed' ? 'fixed' : `${x.durationMin}m`}
                    </Text>
                  </View>
                  {x.energy === 'high' && (
                    <Text variant="caption" color={c.sageDeep}>deep focus</Text>
                  )}
                </Card>
              </View>
            ))}
          </View>

          {unplaced.length > 0 && (
            <Card variant="tonal" style={{ marginTop: t.spacing.md }}>
              <Text variant="body" color={c.sub}>
                {unplaced.length} {unplaced.length === 1 ? 'task stays' : 'tasks stay'} flexible so your day doesn’t feel squeezed.
              </Text>
            </Card>
          )}

          <Button title="Add to today" onPress={confirm} style={{ marginTop: t.spacing.xl }} />
          <Pressable accessibilityRole="button" onPress={() => setStep(2)} style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}>
            <Text variant="body" color={c.sub}>↺ Edit tasks</Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}
