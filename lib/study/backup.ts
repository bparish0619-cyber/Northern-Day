// Versioned JSON workspace backup & validated restore folded from StudyFlow.
// API keys are intentionally NEVER included in backups.
import { useSettings } from '../store/settings';
import { useTasks } from '../store/tasks';
import { useStudy } from '../store/study';
import { useWeather } from '../store/weather';

export interface WorkspaceBackup {
  application: 'Northern Day';
  formatVersion: 1;
  exportedAt: string;
  data: {
    tasks: unknown[];
    routines: unknown[];
    snapshots: Record<string, unknown>;
    subjects: unknown[];
    exams: unknown[];
    examTopics: unknown[];
    focusSessions: unknown[];
    habits: unknown[];
    habitLogs: Record<string, string[]>;
    brainDump: unknown[];
    studyDayMarkers: unknown[];
    icsSubscriptions: unknown[];
    preferences: Record<string, unknown>;
  };
}

export function buildWorkspaceBackup(): WorkspaceBackup {
  const s = useSettings.getState();
  const t = useTasks.getState();
  const st = useStudy.getState();
  const w = useWeather.getState();

  return {
    application: 'Northern Day',
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    data: {
      tasks: t.tasks,
      routines: t.routines,
      snapshots: t.snapshots,
      subjects: st.subjects,
      exams: st.exams,
      examTopics: st.examTopics,
      focusSessions: st.focusSessions,
      habits: st.habits,
      habitLogs: st.habitLogs,
      brainDump: st.brainDump,
      studyDayMarkers: st.studyDayMarkers,
      icsSubscriptions: s.icsSubscriptions,
      preferences: {
        name: s.name,
        wakeMin: s.wakeMin,
        sleepMin: s.sleepMin,
        lunchMin: s.lunchMin,
        dinnerMin: s.dinnerMin,
        planningStyle: s.planningStyle,
        notificationLevel: s.notificationLevel,
        quietStartMin: s.quietStartMin,
        quietEndMin: s.quietEndMin,
        privacyMode: s.privacyMode,
        roomTheme: s.roomTheme,
        appearance: s.appearance,
        reduceMotion: s.reduceMotion,
        highContrast: s.highContrast,
        dailyGoalMin: s.dailyGoalMin,
        preferredSessionMin: s.preferredSessionMin,
        shortBreakMin: s.shortBreakMin,
        autoRestartFocus: s.autoRestartFocus,
        aiProvider: s.aiProvider,
        aiModels: s.aiModels,
        aiPersona: s.aiPersona,
        tempUnit: w.tempUnit,
        savedLocation: w.savedLocation,
        weatherMode: w.mode,
      },
    },
  };
}

export function validateAndApplyBackup(rawJson: string): { ok: true; summary: string } | { ok: false; error: string } {
  let parsed: any;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
  if (!parsed || typeof parsed !== 'object' || parsed.application !== 'Northern Day' || parsed.formatVersion !== 1 || !parsed.data) {
    return { ok: false, error: 'Unsupported backup format. Choose a Northern Day v1 JSON backup.' };
  }
  const d = parsed.data;
  if (!Array.isArray(d.tasks) || !Array.isArray(d.routines)) {
    return { ok: false, error: 'Backup is missing valid tasks or routines arrays.' };
  }

  useTasks.setState({
    tasks: d.tasks,
    routines: d.routines,
    snapshots: d.snapshots && typeof d.snapshots === 'object' ? d.snapshots : {},
  });

  useStudy.setState({
    subjects: Array.isArray(d.subjects) ? d.subjects : [],
    exams: Array.isArray(d.exams) ? d.exams : [],
    examTopics: Array.isArray(d.examTopics) ? d.examTopics : [],
    focusSessions: Array.isArray(d.focusSessions) ? d.focusSessions : [],
    habits: Array.isArray(d.habits) ? d.habits : [],
    habitLogs: d.habitLogs && typeof d.habitLogs === 'object' ? d.habitLogs : {},
    brainDump: Array.isArray(d.brainDump) ? d.brainDump : [],
    studyDayMarkers: Array.isArray(d.studyDayMarkers) ? d.studyDayMarkers : [],
  });

  if (d.preferences && typeof d.preferences === 'object') {
    const p = d.preferences;
    useSettings.getState().set({
      ...(typeof p.name === 'string' ? { name: p.name } : {}),
      ...(typeof p.wakeMin === 'number' ? { wakeMin: p.wakeMin } : {}),
      ...(typeof p.sleepMin === 'number' ? { sleepMin: p.sleepMin } : {}),
      ...(typeof p.lunchMin === 'number' ? { lunchMin: p.lunchMin } : {}),
      ...(typeof p.dinnerMin === 'number' ? { dinnerMin: p.dinnerMin } : {}),
      ...(p.appearance === 'system' || p.appearance === 'light' || p.appearance === 'dark' ? { appearance: p.appearance } : {}),
      ...(typeof p.reduceMotion === 'boolean' ? { reduceMotion: p.reduceMotion } : {}),
      ...(typeof p.highContrast === 'boolean' ? { highContrast: p.highContrast } : {}),
      ...(typeof p.dailyGoalMin === 'number' ? { dailyGoalMin: p.dailyGoalMin } : {}),
      ...(typeof p.preferredSessionMin === 'number' ? { preferredSessionMin: p.preferredSessionMin } : {}),
      ...(typeof p.shortBreakMin === 'number' ? { shortBreakMin: p.shortBreakMin } : {}),
      ...(typeof p.autoRestartFocus === 'boolean' ? { autoRestartFocus: p.autoRestartFocus } : {}),
      ...(Array.isArray(d.icsSubscriptions) ? { icsSubscriptions: d.icsSubscriptions } : {}),
    });
    if (p.tempUnit === 'F' || p.tempUnit === 'C') useWeather.getState().setUnit(p.tempUnit);
  }

  return {
    ok: true,
    summary: `Restored ${d.tasks.length} tasks, ${(d.subjects ?? []).length} subjects, and ${(d.focusSessions ?? []).length} focus sessions.`,
  };
}
