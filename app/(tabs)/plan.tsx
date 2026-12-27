import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { TaskCard } from '../../components/TaskCard';
import { Icon } from '../../components/Icons';
import { SegmentedControl, TextField, Toggle } from '../../components/controls';
import { useTheme } from '../../theme';
import { backlogTasks, tasksForDate, useTasks } from '../../lib/store/tasks';
import { useStudy } from '../../lib/store/study';
import { useSettings } from '../../lib/store/settings';
import { generateSevenDayPlan, WeekPlanProposal } from '../../lib/study/scheduler';
import { addDaysISO, CATEGORY_LABEL, minToLabel, PRIORITY_GLYPH, todayISO } from '../../lib/types';
import { useToast } from '../../components/Toast';
import { monthDayLabel } from '../../lib/format';

type ViewKey = 'tomorrow' | 'week' | 'backlog' | 'routines' | 'study';
const DAY_NAMES = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function PlanScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const [view, setView] = useState<ViewKey>('tomorrow');
  const tasks = useTasks((s) => s.tasks);
  const routines = useTasks((s) => s.routines);
  const addTask = useTasks((s) => s.addTask);
  const updateTask = useTasks((s) => s.updateTask);
  const setStatus = useTasks((s) => s.setStatus);
  const addRoutine = useTasks((s) => s.addRoutine);
  const updateRoutine = useTasks((s) => s.updateRoutine);
  const removeRoutine = useTasks((s) => s.removeRoutine);

  const settings = useSettings();
  const subjects = useStudy((s) => s.subjects);
  const exams = useStudy((s) => s.exams);
  const examTopics = useStudy((s) => s.examTopics);
  const habits = useStudy((s) => s.habits);
  const addHabit = useStudy((s) => s.addHabit);
  const removeHabit = useStudy((s) => s.removeHabit);

  const tomorrowISO = addDaysISO(todayISO(), 1);
  const tomorrow = useMemo(() => tasksForDate(tasks, tomorrowISO), [tasks, tomorrowISO]);
  const backlog = useMemo(() => backlogTasks(tasks), [tasks]);
  const [newRoutine, setNewRoutine] = useState('');
  const [newHabit, setNewHabit] = useState('');
  // All 7 days auto-show by default; track only explicitly hidden dates.
  const [hiddenDates, setHiddenDates] = useState<Record<string, boolean>>({});
  const [proposal, setProposal] = useState<WeekPlanProposal | null>(null);

  const weekIsos = useMemo(() => Array.from({ length: 7 }, (_, i) => addDaysISO(todayISO(), i)), []);
  const allHidden = weekIsos.every((iso) => hiddenDates[iso]);

  const toggleDate = (iso: string) => {
    setHiddenDates((prev) => ({ ...prev, [iso]: !prev[iso] }));
  };

  const toggleAllDates = () => {
    if (allHidden) {
      setHiddenDates({});
    } else {
      const next: Record<string, boolean> = {};
      weekIsos.forEach((iso) => {
        next[iso] = true;
      });
      setHiddenDates(next);
    }
  };

  const buildProposal = () => {
    const plan = generateSevenDayPlan({
      tasks,
      exams,
      examTopics,
      wakeMin: settings.wakeMin,
      sleepMin: settings.sleepMin,
      dailyGoalMin: settings.dailyGoalMin,
      preferredSessionMin: settings.preferredSessionMin,
      shortBreakMin: settings.shortBreakMin,
    });
    setProposal(plan);
  };

  const applyProposal = () => {
    if (!proposal) return;
    let placed = 0;
    for (const block of proposal.blocks) {
      if (block.blockType !== 'study') continue;
      if (block.taskId) {
        updateTask(block.taskId, { date: block.date, startMin: block.startMin });
      } else {
        addTask({
          name: block.title,
          date: block.date,
          startMin: block.startMin,
          durationMin: block.durationMin,
          category: 'study',
          priority: 'should',
          subjectId: block.subjectId,
          reminderMinBefore: 10,
        });
      }
      placed += 1;
    }
    setProposal(null);
    toast.show({ message: `Scheduled ${placed} focus blocks across your week.` });
  };

  return (
    <Screen>
      <Text variant="display">Plan</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Arrange what comes next — with deterministic scheduling that never overwrites locked blocks.
      </Text>

      <SegmentedControl<ViewKey>
        options={[
          { key: 'tomorrow', label: 'Tomorrow' },
          { key: 'week', label: 'Week' },
          { key: 'backlog', label: 'Backlog' },
          { key: 'routines', label: 'Routines' },
          { key: 'study', label: 'Study' },
        ]}
        value={view}
        onChange={setView}
        style={{ marginTop: t.spacing.lg }}
      />

      {view === 'tomorrow' && (
        <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
          {tomorrow.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: t.spacing.xl }}>
              <Text variant="title" center>Tomorrow is a blank page</Text>
              <Text variant="body" color={c.sub} center style={{ marginTop: 6 }}>
                Add tasks with + or generate a gentle 7-day plan in the Study tab.
              </Text>
            </Card>
          ) : (
            tomorrow.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onPress={() => router.push(`/task/${task.id}`)}
                onToggleComplete={() => setStatus(task.id, task.status === 'completed' ? 'not_started' : 'completed')}
              />
            ))
          )}
          {backlog.length > 0 && (
            <Card variant="tonal">
              <Text variant="body" color={c.sub}>
                {backlog.length} in the backlog — pull one in if tomorrow feels light.
              </Text>
            </Card>
          )}
        </View>
      )}

      {view === 'week' && (
        <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="caption" color={c.sub}>All upcoming events shown by default</Text>
            <Pressable
              accessibilityRole="button"
              onPress={toggleAllDates}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: t.radius.pill, backgroundColor: c.surfaceAlt }}
            >
              <Text variant="caption" color={c.sageDeep} style={{ fontFamily: 'Karla_700Bold' }}>
                {allHidden ? 'Show all' : 'Hide all'}
              </Text>
            </Pressable>
          </View>

          {weekIsos.map((iso, i) => {
            const dayTasks = tasksForDate(tasks, iso);
            const d = new Date(`${iso}T12:00:00`);
            const label =
              i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${d.toLocaleDateString('en-US', { weekday: 'long' })}, ${monthDayLabel(d)}`;
            const expanded = !hiddenDates[iso];
            return (
              <Card key={iso} style={{ padding: 0, overflow: 'hidden' }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  onPress={() => toggleDate(iso)}
                  style={{ padding: t.spacing.lg, minHeight: 68, justifyContent: 'center' }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="cardTitle">{label}</Text>
                      <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
                        {dayTasks.length === 0 ? 'No events scheduled' : `${dayTasks.length} ${dayTasks.length === 1 ? 'event' : 'events'}`}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text variant="bodyBold" color={c.sageDeep}>{expanded ? 'Hide' : 'Show'}</Text>
                      <Icon name={expanded ? 'chevronDown' : 'chevronRight'} size={18} color={c.sageDeep} />
                    </View>
                  </View>
                </Pressable>
                {expanded && (
                  <View style={{ gap: t.spacing.sm, paddingHorizontal: t.spacing.md, paddingBottom: t.spacing.md }}>
                    {dayTasks.length === 0 ? (
                      <View style={{ padding: t.spacing.md, backgroundColor: c.surfaceAlt, borderRadius: t.radius.md }}>
                        <Text variant="body" color={c.sub} center>This day is open.</Text>
                      </View>
                    ) : (
                      dayTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          compact
                          onPress={() => router.push(`/task/${task.id}`)}
                          onToggleComplete={() => setStatus(task.id, task.status === 'completed' ? 'not_started' : 'completed')}
                        />
                      ))
                    )}
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      )}

      {view === 'backlog' && (
        <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
          {backlog.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: t.spacing.xl }}>
              <Text variant="title" center>The backlog is empty</Text>
              <Text variant="body" color={c.sub} center style={{ marginTop: 6 }}>
                Someday-things live here safely out of today’s way.
              </Text>
            </Card>
          ) : (
            backlog.map((task) => (
              <Card key={task.id}>
                <Text variant="cardTitle">{PRIORITY_GLYPH[task.priority]} {task.name}</Text>
                <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
                  {CATEGORY_LABEL[task.category]} · {task.durationMin} min
                </Text>
                <View style={{ flexDirection: 'row', gap: t.spacing.md, marginTop: 10 }}>
                  <Button
                    title="Do tomorrow"
                    kind="secondary"
                    compact
                    style={{ flex: 1 }}
                    onPress={() => {
                      updateTask(task.id, { date: tomorrowISO });
                      toast.show({ message: 'Pulled into tomorrow.' });
                    }}
                  />
                  <Button
                    title="Today"
                    kind="secondary"
                    compact
                    style={{ flex: 1 }}
                    onPress={() => {
                      updateTask(task.id, { date: todayISO() });
                      toast.show({ message: 'Added to today.' });
                    }}
                  />
                </View>
              </Card>
            ))
          )}
        </View>
      )}

      {view === 'routines' && (
        <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
          <Card>
            <Text variant="label" color={c.sub}>New routine</Text>
            <TextField
              value={newRoutine}
              onChangeText={setNewRoutine}
              placeholder="Morning pages, evening stretch…"
              style={{ marginTop: 8 }}
            />
            <Button
              title="Add routine"
              compact
              disabled={newRoutine.trim().length < 2}
              onPress={() => {
                addRoutine({ name: newRoutine.trim() });
                setNewRoutine('');
              }}
              style={{ marginTop: t.spacing.md }}
            />
          </Card>
          {routines.map((r) => (
            <Card key={r.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text variant="cardTitle" style={{ flex: 1 }}>{r.name}</Text>
                <Toggle value={r.enabled} onChange={(v) => updateRoutine(r.id, { enabled: v })} label={`${r.name} enabled`} />
              </View>
              <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
                {minToLabel(r.startMin)} · {r.durationMin} min
              </Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
                {DAY_NAMES.map((dn, di) => {
                  const on = r.days.includes(di);
                  return (
                    <Pressable
                      key={di}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      onPress={() =>
                        updateRoutine(r.id, { days: on ? r.days.filter((x) => x !== di) : [...r.days, di] })
                      }
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: on ? c.sage : c.surfaceAlt,
                      }}
                    >
                      <Text variant="bodyBold" color={on ? c.onSage : c.sub} style={{ fontSize: 12 }}>{dn}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Pressable accessibilityRole="button" onPress={() => removeRoutine(r.id)} style={{ minHeight: 36, justifyContent: 'center', marginTop: 6 }}>
                <Text variant="caption" color={c.terra}>Remove routine</Text>
              </Pressable>
            </Card>
          ))}
        </View>
      )}

      {view === 'study' && (
        <View style={{ gap: t.spacing.md, marginTop: t.spacing.lg }}>
          <Card variant="glass">
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text variant="cardTitle">Subjects & Exams</Text>
                <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
                  {subjects.length} subjects · {exams.length} exams · {examTopics.filter((x) => !x.completed).length} open topics
                </Text>
              </View>
              <Button title="Open" kind="secondary" compact onPress={() => router.push('/subjects' as never)} />
            </View>
          </Card>

          <Card>
            <Text variant="cardTitle">7-Day Auto-Scheduler</Text>
            <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
              Proposes focus blocks around locked & fixed appointments, respecting your daily cap ({settings.dailyGoalMin} min/day) and breaks ({settings.shortBreakMin}m). Always waits for your approval.
            </Text>
            <Button title={proposal ? 'Regenerate proposal' : 'Generate 7-day proposal'} icon="sparkles" compact onPress={buildProposal} style={{ marginTop: t.spacing.md }} />
            {proposal && (
              <View style={{ marginTop: t.spacing.md, gap: 8 }}>
                <Text variant="label" color={c.sageDeep}>
                  Proposed: {proposal.totalSessions} blocks · {proposal.totalPlannedMinutes} min
                </Text>
                {proposal.blocks.filter((b) => b.blockType === 'study').slice(0, 8).map((b) => (
                  <View key={b.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.border }}>
                    <Text variant="body" style={{ flex: 1 }} numberOfLines={1}>{b.title}</Text>
                    <Text variant="caption" color={c.sub}>
                      {b.date.slice(5)} · {minToLabel(b.startMin)} ({b.durationMin}m)
                    </Text>
                  </View>
                ))}
                {proposal.blocks.filter((b) => b.blockType === 'study').length === 0 ? (
                  <Text variant="caption" color={c.sub}>No unscheduled flexible tasks or open exam topics to place right now.</Text>
                ) : (
                  <Button title="Approve & add to schedule" icon="check" compact onPress={applyProposal} style={{ marginTop: 6 }} />
                )}
                {proposal.unscheduledCount > 0 && (
                  <Text variant="caption" color={c.terra}>
                    {proposal.unscheduledCount} item(s) could not fit inside your daily cap — kept untouched.
                  </Text>
                )}
              </View>
            )}
          </Card>

          <Card>
            <Text variant="cardTitle">Habits</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: t.spacing.sm }}>
              <TextField value={newHabit} onChangeText={setNewHabit} placeholder="e.g., 20 min reading" style={{ flex: 1 }} />
              <Button
                title="Add"
                compact
                disabled={newHabit.trim().length < 2}
                onPress={() => {
                  addHabit(newHabit.trim());
                  setNewHabit('');
                }}
              />
            </View>
            {habits.map((h) => (
              <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12 }}>
                <Text variant="body">{h.title}</Text>
                <Pressable onPress={() => removeHabit(h.id)} hitSlop={8}>
                  <Icon name="trash" size={16} color={c.terra} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>
      )}
    </Screen>
  );
}
