// Study Rhythm continuity & Smart Insights engines adapted from StudyFlow.
import { DaySnapshot, Exam, FocusSession, StudyDayMarker, Subject, addDaysISO, todayISO } from '../types';

export interface DailyAggregate {
  day: string;
  seconds: number;
  sessions: number;
}

export interface HourlyAggregate {
  hour: number;
  seconds: number;
  sessions: number;
}

export interface RhythmDay {
  date: string;
  status: 'study' | 'rest' | 'exception' | 'upcoming' | 'today_open' | 'missed';
  seconds: number;
  marker: StudyDayMarker | null;
}

export interface RhythmSummary {
  today: string;
  todayStatus: RhythmDay['status'];
  awaitingToday: boolean;
  currentStreakDays: number;
  studyDaysInStreak: number;
  restDaysInStreak: number;
  exceptionDaysInStreak: number;
  studyDaysLast30: number;
  longestStreakDays: number;
  calendar: RhythmDay[];
}

export interface InsightItem {
  id: string;
  kind: 'window' | 'subject' | 'trend' | 'rhythm' | 'warning';
  title: string;
  text: string;
}

export function aggregateSessions(sessions: FocusSession[], snapshots: Record<string, DaySnapshot>) {
  const dailyMap = new Map<string, DailyAggregate>();
  const hourlyMap = new Map<number, HourlyAggregate>();
  const subjectWeek = new Map<string, { subjectId: string; seconds: number; sessions: number }>();
  const subjectAll = new Map<string, { subjectId: string; seconds: number; sessions: number }>();
  const today = todayISO();
  const weekStart = addDaysISO(today, -6);

  for (const s of sessions) {
    if (s.status === 'abandoned' || s.elapsedSeconds <= 0) continue;
    const d = new Date(s.startedAt);
    if (Number.isNaN(d.getTime())) continue;
    const day = todayISO(d);
    const prev = dailyMap.get(day) ?? { day, seconds: 0, sessions: 0 };
    prev.seconds += s.elapsedSeconds;
    prev.sessions += 1;
    dailyMap.set(day, prev);

    const h = d.getHours();
    const hp = hourlyMap.get(h) ?? { hour: h, seconds: 0, sessions: 0 };
    hp.seconds += s.elapsedSeconds;
    hp.sessions += 1;
    hourlyMap.set(h, hp);

    if (s.subjectId) {
      const sa = subjectAll.get(s.subjectId) ?? { subjectId: s.subjectId, seconds: 0, sessions: 0 };
      sa.seconds += s.elapsedSeconds;
      sa.sessions += 1;
      subjectAll.set(s.subjectId, sa);
      if (day >= weekStart && day <= today) {
        const sw = subjectWeek.get(s.subjectId) ?? { subjectId: s.subjectId, seconds: 0, sessions: 0 };
        sw.seconds += s.elapsedSeconds;
        sw.sessions += 1;
        subjectWeek.set(s.subjectId, sw);
      }
    }
  }

  // Merge legacy Northern Day DaySnapshot focusMinutes if a day has no recorded FocusSessions yet.
  for (const snap of Object.values(snapshots)) {
    if (snap.focusMinutes > 0 && !dailyMap.has(snap.date)) {
      dailyMap.set(snap.date, {
        day: snap.date,
        seconds: snap.focusMinutes * 60,
        sessions: Math.max(1, snap.completedCount),
      });
    }
  }

  return {
    daily: [...dailyMap.values()],
    hourly: [...hourlyMap.values()],
    subjectWeek: [...subjectWeek.values()],
    subjectAll: [...subjectAll.values()],
  };
}

export function calculateStudyRhythm(
  daily: DailyAggregate[],
  markers: StudyDayMarker[],
  today = todayISO(),
  calendarDays = 35
): RhythmSummary {
  const studyMap = new Map<string, number>();
  for (const row of daily) {
    if (row.seconds > 0) studyMap.set(row.day, (studyMap.get(row.day) ?? 0) + row.seconds);
  }
  const markerMap = new Map<string, StudyDayMarker>();
  for (const m of markers) markerMap.set(m.date, m);

  const statusFor = (date: string): RhythmDay['status'] => {
    if ((studyMap.get(date) ?? 0) > 0) return 'study';
    const marker = markerMap.get(date);
    if (marker) return marker.dayType;
    if (date > today) return 'upcoming';
    return date === today ? 'today_open' : 'missed';
  };

  const futureDays = calendarDays >= 14 ? 7 : 0;
  const pastDays = calendarDays - futureDays - 1;
  const calendar: RhythmDay[] = [];
  for (let offset = -pastDays; offset <= futureDays; offset += 1) {
    const date = addDaysISO(today, offset);
    calendar.push({
      date,
      status: statusFor(date),
      seconds: studyMap.get(date) ?? 0,
      marker: markerMap.get(date) ?? null,
    });
  }

  const thirtyStart = addDaysISO(today, -29);
  const studyDaysLast30 = [...studyMap.keys()].filter((d) => d >= thirtyStart && d <= today).length;

  const todayStatus = statusFor(today);
  const awaitingToday = todayStatus === 'today_open';
  let cursor = awaitingToday ? addDaysISO(today, -1) : today;
  const includedReverse: RhythmDay[] = [];
  for (let i = 0; i < 3650; i += 1) {
    const st = statusFor(cursor);
    if (st === 'missed') break;
    includedReverse.push({ date: cursor, status: st, seconds: studyMap.get(cursor) ?? 0, marker: markerMap.get(cursor) ?? null });
    cursor = addDaysISO(cursor, -1);
  }
  let earliestStudy = -1;
  for (let i = 0; i < includedReverse.length; i += 1) {
    if (includedReverse[i].status === 'study') earliestStudy = i;
  }
  const included = earliestStudy >= 0 ? includedReverse.slice(0, earliestStudy + 1).reverse() : [];

  // Longest streak
  let longest = 0;
  if (studyMap.size > 0) {
    const sorted = [...studyMap.keys()].sort();
    let cur = sorted[0];
    const last = sorted[sorted.length - 1];
    let run = 0;
    let hasStudy = false;
    while (cur <= last) {
      if ((studyMap.get(cur) ?? 0) > 0) {
        run += 1;
        hasStudy = true;
      } else if (markerMap.has(cur) && hasStudy) {
        run += 1;
      } else {
        run = 0;
        hasStudy = false;
      }
      if (run > longest) longest = run;
      cur = addDaysISO(cur, 1);
    }
  }

  return {
    today,
    todayStatus,
    awaitingToday: awaitingToday && included.length > 0,
    currentStreakDays: included.length,
    studyDaysInStreak: included.filter((d) => d.status === 'study').length,
    restDaysInStreak: included.filter((d) => d.status === 'rest').length,
    exceptionDaysInStreak: included.filter((d) => d.status === 'exception').length,
    studyDaysLast30,
    longestStreakDays: longest,
    calendar,
  };
}

export interface HeatmapCell {
  day: string;
  seconds: number;
  sessions: number;
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
}

export function buildHeatmap(daily: DailyAggregate[], today = todayISO(), weeks = 12) {
  const map = new Map<string, DailyAggregate>();
  for (const r of daily) map.set(r.day, r);

  const totalDays = Math.min(weeks, 26) * 7;
  let start = addDaysISO(today, -(totalDays - 1));
  const startDow = new Date(`${start}T12:00:00`).getDay();
  start = addDaysISO(start, -startDow);

  const columns: (HeatmapCell | null)[][] = [];
  let totalSeconds = 0;
  let cursor = start;
  while (cursor <= today) {
    const col: (HeatmapCell | null)[] = [];
    for (let dow = 0; dow < 7; dow += 1) {
      if (cursor > today) {
        col.push(null);
      } else {
        const row = map.get(cursor);
        const seconds = row?.seconds ?? 0;
        const mins = seconds / 60;
        const level: 0 | 1 | 2 | 3 | 4 =
          mins <= 0 ? 0 : mins < 25 ? 1 : mins < 60 ? 2 : mins < 120 ? 3 : 4;
        col.push({ day: cursor, seconds, sessions: row?.sessions ?? 0, level, isToday: cursor === today });
        totalSeconds += seconds;
      }
      cursor = addDaysISO(cursor, 1);
    }
    columns.push(col);
  }
  return { weeks: columns, totalSeconds };
}

export function weeklyComparison(daily: DailyAggregate[], today = todayISO()) {
  const map = new Map<string, DailyAggregate>();
  for (const r of daily) map.set(r.day, r);
  const sum = (from: number, to: number) => {
    let seconds = 0;
    let sessions = 0;
    for (let i = from; i <= to; i += 1) {
      const r = map.get(addDaysISO(today, i));
      if (r) {
        seconds += r.seconds;
        sessions += r.sessions;
      }
    }
    return { seconds, sessions, avgSeconds: sessions ? seconds / sessions : 0 };
  };
  const thisWeek = sum(-6, 0);
  const lastWeek = sum(-13, -7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDaysISO(today, i - 6);
    const r = map.get(day);
    return {
      day,
      label: new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      seconds: r?.seconds ?? 0,
      sessions: r?.sessions ?? 0,
      isToday: day === today,
    };
  });
  return {
    thisWeek,
    lastWeek,
    days,
    pctDelta: lastWeek.seconds > 0 ? Math.round(((thisWeek.seconds - lastWeek.seconds) / lastWeek.seconds) * 100) : null,
  };
}

function formatHour(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  if (norm === 0) return '12 AM';
  if (norm === 12) return '12 PM';
  return norm < 12 ? `${norm} AM` : `${norm - 12} PM`;
}

export function buildInsights(params: {
  daily: DailyAggregate[];
  hourly: HourlyAggregate[];
  subjectWeek: { subjectId: string; seconds: number; sessions: number }[];
  subjects: Subject[];
  exams: Exam[];
  today?: string;
}): InsightItem[] {
  const today = params.today ?? todayISO();
  const insights: InsightItem[] = [];
  const weekly = weeklyComparison(params.daily, today);
  const subjectById = new Map(params.subjects.map((s) => [s.id, s]));

  // Best 2-hour window
  const totalSessions = params.hourly.reduce((sum, h) => sum + h.sessions, 0);
  if (totalSessions >= 3) {
    const hrs = Array.from({ length: 24 }, (_, h) => params.hourly.find((x) => x.hour === h) ?? { hour: h, seconds: 0, sessions: 0 });
    let best: { start: number; seconds: number } | null = null;
    for (let h = 0; h < 24; h += 1) {
      const sec = hrs[h].seconds + hrs[(h + 1) % 24].seconds;
      if (!best || sec > best.seconds) best = { start: h, seconds: sec };
    }
    const totalSec = hrs.reduce((s, h) => s + h.seconds, 0);
    if (best && best.seconds >= 25 * 60 && totalSec > 0) {
      insights.push({
        id: 'best-window',
        kind: 'window',
        title: `Peak focus window: ${formatHour(best.start)}–${formatHour(best.start + 2)}`,
        text: `${Math.round((best.seconds / totalSec) * 100)}% of your focus happens in these two hours. Protect this slot for deep work.`,
      });
    }
  }

  // Top subject this week
  if (params.subjectWeek.length > 0 && weekly.thisWeek.seconds >= 20 * 60) {
    const sorted = [...params.subjectWeek].sort((a, b) => b.seconds - a.seconds);
    const top = sorted[0];
    const subj = subjectById.get(top.subjectId);
    if (subj) {
      const share = Math.round((top.seconds / Math.max(1, weekly.thisWeek.seconds)) * 100);
      insights.push({
        id: 'top-subject',
        kind: 'subject',
        title: `${subj.name} led with ${share}% of your focus`,
        text: `${Math.round(top.seconds / 60)} min across ${top.sessions} session${top.sessions === 1 ? '' : 's'} in the last 7 days.`,
      });
    }
  }

  // Session trend
  if (weekly.thisWeek.sessions >= 2 && weekly.lastWeek.sessions >= 2) {
    const diffPct = weekly.lastWeek.avgSeconds > 0
      ? Math.round(((weekly.thisWeek.avgSeconds - weekly.lastWeek.avgSeconds) / weekly.lastWeek.avgSeconds) * 100)
      : 0;
    if (Math.abs(diffPct) >= 10) {
      insights.push({
        id: 'session-trend',
        kind: 'trend',
        title: `Average session is ${diffPct > 0 ? 'up' : 'down'} ${Math.abs(diffPct)}%`,
        text: `${Math.round(weekly.thisWeek.avgSeconds / 60)} min avg this week vs ${Math.round(weekly.lastWeek.avgSeconds / 60)} min last week.`,
      });
    }
  }

  // Upcoming exam needing attention
  const weekSecBySubj = new Map(params.subjectWeek.map((r) => [r.subjectId, r.seconds]));
  const upcoming = params.exams
    .map((exam) => {
      const day = exam.startsAt.slice(0, 10);
      const daysLeft = Math.round((new Date(`${day}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
      return { exam, daysLeft };
    })
    .filter((x) => x.daysLeft >= 0 && x.daysLeft <= 21)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  for (const { exam, daysLeft } of upcoming) {
    if (!exam.subjectId) continue;
    const sec = weekSecBySubj.get(exam.subjectId) ?? 0;
    const share = weekly.thisWeek.seconds ? (sec / weekly.thisWeek.seconds) * 100 : 0;
    if (sec === 0 || share < 10) {
      const subjName = subjectById.get(exam.subjectId)?.name ?? exam.title;
      insights.push({
        id: `exam-${exam.id}`,
        kind: 'warning',
        title: `${subjName} exam in ${daysLeft === 0 ? 'today' : `${daysLeft}d`}`,
        text:
          sec === 0
            ? `No focus recorded on ${subjName} in the last 7 days. A single 15-minute session breaks the ice.`
            : `Only ${Math.round(sec / 60)} min logged this week — consider adding a review block.`,
      });
      break;
    }
  }

  return insights;
}

export function examCountdowns(exams: Exam[], subjects: Subject[], subjectAll: { subjectId: string; seconds: number }[], today = todayISO()) {
  const subjMap = new Map(subjects.map((s) => [s.id, s]));
  const studied = new Map(subjectAll.map((r) => [r.subjectId, r.seconds]));
  return exams
    .map((exam) => {
      const day = exam.startsAt.slice(0, 10);
      const daysLeft = Math.round((new Date(`${day}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
      const subj = exam.subjectId ? subjMap.get(exam.subjectId) : undefined;
      return {
        exam,
        daysLeft,
        subjectName: subj?.name ?? null,
        color: subj?.color ?? '#B55B3A',
        studiedMinutes: exam.subjectId ? Math.round((studied.get(exam.subjectId) ?? 0) / 60) : 0,
      };
    })
    .filter((x) => x.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
