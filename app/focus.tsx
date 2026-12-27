// Upgraded StudyFlow Focus Room: 25m / 60m / Custom / Flowtime, timestamp-based recovery,
// pulsing aura ring, resume point note, inline brain dump, ambience mini-bar, and real session logging.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ProgressRing } from '../components/ProgressRing';
import { PriorityChip } from '../components/chips';
import { TextField } from '../components/controls';
import { MiniAmbienceBar } from '../components/MiniAmbienceBar';
import { Icon } from '../components/Icons';
import { useTheme } from '../theme';
import { useTasks, tasksForDate } from '../lib/store/tasks';
import { useStudy } from '../lib/store/study';
import { useSettings } from '../lib/store/settings';
import {
  checkpointFocusState,
  elapsedFocusSeconds,
  flowtimeBreakSuggestionMinutes,
  validateCustomDurationMinutes,
} from '../lib/study/focus';
import { ActiveFocusState, FocusMode, makeId, secondsToClock, todayISO } from '../lib/types';
import { useToast } from '../components/Toast';

export default function FocusScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();

  const focusTaskId = useTasks((s) => s.focusTaskId);
  const task = useTasks((s) => s.tasks.find((x) => x.id === s.focusTaskId));
  const tasks = useTasks((s) => s.tasks);
  const setStatus = useTasks((s) => s.setStatus);
  const updateTask = useTasks((s) => s.updateTask);
  const setFocusTask = useTasks((s) => s.setFocusTask);

  const activeFocus = useStudy((s) => s.activeFocus);
  const setActiveFocus = useStudy((s) => s.setActiveFocus);
  const recordFocusSession = useStudy((s) => s.recordFocusSession);
  const addBrainDump = useStudy((s) => s.addBrainDump);
  const autoRestart = useSettings((s) => s.autoRestartFocus);

  const [mode, setMode] = useState<FocusMode>(activeFocus?.mode ?? 'pomodoro');
  const [targetSec, setTargetSec] = useState<number>(
    activeFocus?.targetSeconds ?? (task ? task.durationMin * 60 : 25 * 60)
  );
  const [elapsedSec, setElapsedSec] = useState<number>(() =>
    activeFocus ? elapsedFocusSeconds(activeFocus, Date.now()) : 0
  );
  const [running, setRunning] = useState<boolean>(activeFocus?.running ?? false);
  const [customMin, setCustomMin] = useState('');
  const [resumeNote, setResumeNote] = useState(task?.resumePoint ?? '');
  const [dumpText, setDumpText] = useState('');
  const sessionRef = useRef<ActiveFocusState | null>(activeFocus);

  const startOrResume = (overrideMode?: FocusMode, overrideTargetSec?: number) => {
    const now = Date.now();
    const m = overrideMode ?? mode;
    const tgt = overrideTargetSec ?? targetSec;
    const cur = sessionRef.current;
    const next: ActiveFocusState = {
      taskId: task?.id ?? '',
      subjectId: task?.subjectId ?? null,
      mode: m,
      targetSeconds: m === 'flowtime' ? 0 : tgt,
      elapsedSeconds: overrideMode ? 0 : cur?.elapsedSeconds ?? elapsedSec,
      running: true,
      startedAt: now,
      firstStartedAt: overrideMode ? now : cur?.firstStartedAt ?? now,
      sessionId: overrideMode ? makeId('fs') : cur?.sessionId ?? makeId('fs'),
    };
    sessionRef.current = next;
    setActiveFocus(next);
    setMode(m);
    setTargetSec(next.targetSeconds);
    setElapsedSec(next.elapsedSeconds);
    setRunning(true);
    if (task && task.status === 'not_started') {
      updateTask(task.id, { status: 'in_progress' });
    }
  };

  const pauseSession = () => {
    if (!sessionRef.current) return;
    const now = Date.now();
    const ck = checkpointFocusState(sessionRef.current, now);
    const pausedState: ActiveFocusState = { ...ck, running: false, startedAt: null };
    sessionRef.current = pausedState;
    setActiveFocus(pausedState);
    setElapsedSec(pausedState.elapsedSeconds);
    setRunning(false);
  };

  // Start cleanly when arriving for a new task with no active session
  useEffect(() => {
    if (!activeFocus && task) {
      startOrResume('pomodoro', Math.max(60, task.durationMin * 60));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tick off wall-clock timestamps every second (drift-free!)
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const cur = sessionRef.current;
      if (!cur) return;
      const now = Date.now();
      const nextElapsed = elapsedFocusSeconds(cur, now);
      setElapsedSec(nextElapsed);

      // Persist checkpoint every ~15s for crash recovery
      if (cur.startedAt && now - cur.startedAt > 15_000) {
        const ck = checkpointFocusState(cur, now);
        sessionRef.current = ck;
        setActiveFocus(ck);
      }

      if (cur.mode !== 'flowtime' && cur.targetSeconds > 0 && nextElapsed >= cur.targetSeconds) {
        // Log completed session
        recordFocusSession({
          id: cur.sessionId ?? makeId('fs'),
          taskId: cur.taskId || null,
          subjectId: cur.subjectId,
          taskTitle: task?.name,
          mode: cur.mode,
          targetMinutes: Math.round(cur.targetSeconds / 60),
          startedAt: new Date(cur.firstStartedAt ?? now).toISOString(),
          endedAt: new Date(now).toISOString(),
          elapsedSeconds: nextElapsed,
          status: 'completed',
          notes: resumeNote.trim(),
        });
        if (task) {
          updateTask(task.id, {
            actualMinutes: (task.actualMinutes ?? 0) + Math.round(nextElapsed / 60),
            ...(resumeNote.trim() ? { resumePoint: resumeNote.trim(), resumeUpdatedAt: new Date().toISOString() } : {}),
          });
        }
        if (autoRestart && (cur.mode === 'pomodoro' || cur.mode === 'deep')) {
          toast.show({ message: 'Session saved — starting next block.' });
          startOrResume(cur.mode, cur.targetSeconds);
        } else {
          const doneState: ActiveFocusState = { ...cur, elapsedSeconds: nextElapsed, running: false, startedAt: null };
          sessionRef.current = doneState;
          setActiveFocus(doneState);
          setRunning(false);
          toast.show({ message: 'Focus target reached — well done.' });
        }
      }
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, autoRestart]);

  const finishAndSave = (markTaskDone: boolean) => {
    const cur = sessionRef.current;
    const finalSec = cur ? elapsedFocusSeconds(cur, Date.now()) : elapsedSec;
    if (finalSec >= 10) {
      recordFocusSession({
        id: cur?.sessionId ?? makeId('fs'),
        taskId: task?.id ?? null,
        subjectId: task?.subjectId ?? null,
        taskTitle: task?.name,
        mode,
        targetMinutes: mode === 'flowtime' ? Math.round(finalSec / 60) : Math.round(targetSec / 60),
        startedAt: new Date(cur?.firstStartedAt ?? Date.now() - finalSec * 1000).toISOString(),
        endedAt: new Date().toISOString(),
        elapsedSeconds: finalSec,
        status: markTaskDone || (mode !== 'flowtime' && finalSec >= targetSec) ? 'completed' : 'partial',
        notes: resumeNote.trim(),
      });
    }
    if (task) {
      updateTask(task.id, {
        actualMinutes: (task.actualMinutes ?? 0) + Math.round(finalSec / 60),
        ...(resumeNote.trim() ? { resumePoint: resumeNote.trim(), resumeUpdatedAt: new Date().toISOString() } : {}),
      });
      if (markTaskDone) setStatus(task.id, 'completed');
    }
    sessionRef.current = null;
    setActiveFocus(null);
    setFocusTask(null);
    toast.show({ message: markTaskDone ? 'Done. The room just got a little brighter.' : 'Focus session saved.' });
    router.back();
  };

  const remaining = mode === 'flowtime' ? elapsedSec : Math.max(0, targetSec - elapsedSec);
  const progress = mode === 'flowtime' ? (elapsedSec % 1500) / 1500 : targetSec > 0 ? elapsedSec / targetSec : 0;
  const breakHint = mode === 'flowtime' ? flowtimeBreakSuggestionMinutes(elapsedSec) : 0;

  const open = useMemo(
    () => tasksForDate(tasks, todayISO()).filter((x) => x.id !== focusTaskId && x.status !== 'completed' && x.status !== 'skipped'),
    [tasks, focusTaskId]
  );

  return (
    <Screen padBottom={40}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Exit focus"
          onPress={() => {
            if (running) pauseSession();
            router.back();
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}
        >
          <Icon name="close" size={18} color={c.sub} />
          <Text variant="bodyBold" color={c.sub}>Exit</Text>
        </Pressable>
        {task ? <PriorityChip priority={task.priority} /> : <Text variant="label" color={c.sageDeep}>Open focus</Text>}
      </View>

      {/* Presets & Flowtime selector */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: t.spacing.sm }}>
        {([
          { label: '25m', mode: 'pomodoro' as FocusMode, sec: 25 * 60 },
          { label: '60m', mode: 'deep' as FocusMode, sec: 60 * 60 },
          { label: 'Flowtime', mode: 'flowtime' as FocusMode, sec: 0 },
        ]).map((preset) => {
          const active = mode === preset.mode && (preset.mode === 'flowtime' || targetSec === preset.sec);
          return (
            <Pressable
              key={preset.label}
              onPress={() => startOrResume(preset.mode, preset.sec)}
              style={{
                flex: 1,
                minHeight: 40,
                borderRadius: t.radius.pill,
                backgroundColor: active ? c.sage : c.surfaceAlt,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text variant="caption" color={active ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Custom minutes */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <TextField
          value={customMin}
          onChangeText={setCustomMin}
          placeholder="Custom min (1–480)"
          keyboardType="number-pad"
          style={{ flex: 1, minHeight: 42, paddingVertical: 8 }}
        />
        <Button
          title="Set"
          kind="secondary"
          compact
          onPress={() => {
            const v = validateCustomDurationMinutes(customMin);
            if (!v.ok) {
              toast.show({ message: v.error });
              return;
            }
            setCustomMin('');
            startOrResume('pomodoro', v.minutes * 60);
          }}
        />
      </View>

      {/* Hero Timer Ring */}
      <View style={{ alignItems: 'center', marginTop: t.spacing.xl }}>
        <Text variant="label" color={c.sub}>{mode === 'flowtime' ? 'Flowtime session' : 'Focusing on'}</Text>
        <Text variant="headline" center style={{ marginTop: 4 }} numberOfLines={2}>
          {task ? task.name : 'Quiet deep work'}
        </Text>

        <View style={{ marginTop: t.spacing.lg, alignItems: 'center', justifyContent: 'center' }}>
          <ProgressRing
            size={218}
            strokeWidth={13}
            progress={progress}
            pulsing={running}
            color={mode === 'flowtime' ? c.blue : c.sage}
          />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <Text variant="display" style={{ fontSize: 42, lineHeight: 48 }}>
              {mode !== 'flowtime' && remaining <= 0 ? 'Done' : secondsToClock(remaining)}
            </Text>
            <Text variant="caption" color={c.sub}>
              {mode === 'flowtime'
                ? running ? 'elapsed · open-ended' : 'paused · flowtime'
                : remaining <= 0 ? 'time reached' : running ? 'remaining' : 'paused'}
            </Text>
          </View>
        </View>

        {breakHint > 0 && (
          <Card variant="tonal" style={{ marginTop: t.spacing.md, paddingVertical: 10 }}>
            <Text variant="caption" color={c.sageDeep} center style={{ fontFamily: 'Karla_700Bold' }}>
              Gentle suggestion: you’ve earned a {breakHint}-minute break whenever you pause.
            </Text>
          </Card>
        )}

        {activeFocus?.needsRecovery && (
          <Text variant="caption" color={c.terra} style={{ marginTop: 6 }}>
            Recovered from your last checkpoint — resume when ready.
          </Text>
        )}
      </View>

      {/* Controls */}
      <View style={{ marginTop: t.spacing.xl, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={running ? 'Pause' : elapsedSec > 0 ? 'Resume' : 'Start'}
            icon={running ? 'pause' : 'play'}
            style={{ flex: 1 }}
            onPress={() => (running ? pauseSession() : startOrResume())}
          />
          {mode !== 'flowtime' && (
            <Button
              title="+10 min"
              kind="secondary"
              style={{ width: 112 }}
              onPress={() => {
                const nextTgt = targetSec + 600;
                setTargetSec(nextTgt);
                if (sessionRef.current) {
                  const next = { ...sessionRef.current, targetSeconds: nextTgt };
                  sessionRef.current = next;
                  setActiveFocus(next);
                }
              }}
            />
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={task ? 'Complete task' : 'Finish & log'}
            icon="check"
            kind="secondary"
            compact
            style={{ flex: 1 }}
            onPress={() => finishAndSave(Boolean(task))}
          />
          <Button
            title="Save progress"
            kind="tertiary"
            compact
            onPress={() => finishAndSave(false)}
          />
        </View>
      </View>

      {/* Ambience Studio link / mini-bar */}
      <View style={{ marginTop: t.spacing.lg, gap: 8 }}>
        <MiniAmbienceBar onOpen={() => router.push('/ambience' as never)} />
        <Button
          title="Open Ambience & My Music"
          icon="waves"
          kind="glass"
          compact
          onPress={() => router.push('/ambience' as never)}
        />
      </View>

      {/* Resume Point & Brain Dump capture */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <Text variant="label" color={c.sub}>Resume point (where I left off)</Text>
        <TextField
          value={resumeNote}
          onChangeText={setResumeNote}
          placeholder="e.g., Finished page 42, next is problem #3…"
          accessibilityLabel="Resume point"
        />
        <Text variant="label" color={c.sub} style={{ marginTop: 4 }}>Distraction brain dump</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextField
            value={dumpText}
            onChangeText={setDumpText}
            placeholder="Park a thought without losing focus…"
            style={{ flex: 1 }}
          />
          <Button
            title="Park"
            compact
            kind="secondary"
            disabled={!dumpText.trim()}
            onPress={() => {
              addBrainDump(dumpText.trim());
              setDumpText('');
              toast.show({ message: 'Parked in your inbox.' });
            }}
          />
        </View>
      </Card>

      {open[0] && (
        <Text variant="body" color={c.sub} center style={{ marginTop: t.spacing.lg }}>
          Next up: <Text variant="bodyBold">{open[0].name}</Text>
        </Text>
      )}
    </Screen>
  );
}
