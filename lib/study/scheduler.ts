// Deterministic 7-day study & focus block scheduler folded from StudyFlow.
import { Exam, ExamTopic, Task, addDaysISO, makeId, todayISO } from '../types';

export interface ProposedBlock {
  id: string;
  date: string;
  startMin: number;
  durationMin: number;
  title: string;
  blockType: 'study' | 'break';
  taskId: string | null;
  examTopicId: string | null;
  subjectId: string | null;
}

export interface DayPlanSummary {
  date: string;
  plannedMinutes: number;
  sessionCount: number;
}

export interface WeekPlanProposal {
  blocks: ProposedBlock[];
  dailySummaries: DayPlanSummary[];
  totalPlannedMinutes: number;
  totalSessions: number;
  unscheduledCount: number;
}

function subtractBusy(free: [number, number][], busy: [number, number][]): [number, number][] {
  let slots = [...free];
  for (const [bStart, bEnd] of [...busy].sort((a, b) => a[0] - b[0])) {
    const next: [number, number][] = [];
    for (const [sStart, sEnd] of slots) {
      if (bEnd <= sStart || bStart >= sEnd) {
        next.push([sStart, sEnd]);
        continue;
      }
      if (bStart > sStart) next.push([sStart, bStart]);
      if (bEnd < sEnd) next.push([bEnd, sEnd]);
    }
    slots = next;
  }
  return slots.filter(([a, b]) => b - a >= 15);
}

const PRIORITY_SCORE = { must: 100, should: 60, optional: 25 } as const;

export function generateSevenDayPlan(params: {
  tasks: Task[];
  exams: Exam[];
  examTopics: ExamTopic[];
  wakeMin: number;
  sleepMin: number;
  dailyGoalMin?: number;
  preferredSessionMin?: number;
  shortBreakMin?: number;
  availableDays?: number[];
  now?: Date;
}): WeekPlanProposal {
  const now = params.now ?? new Date();
  const startDate = todayISO(now);
  const dailyGoal = Math.max(30, params.dailyGoalMin ?? 180);
  const sessionMin = Math.max(15, Math.min(120, params.preferredSessionMin ?? 45));
  const breakMin = Math.max(0, Math.min(30, params.shortBreakMin ?? 10));
  const availableDays = params.availableDays ?? [0, 1, 2, 3, 4, 5, 6];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const examMap = new Map(params.exams.map((e) => [e.id, e]));

  type WorkItem = {
    id: string;
    kind: 'task' | 'topic';
    title: string;
    remaining: number;
    score: number;
    subjectId: string | null;
    maxDate: string | null;
  };

  const workQueue: WorkItem[] = [];

  for (const t of params.tasks) {
    if (t.status === 'completed' || t.status === 'skipped' || t.status === 'rescheduled') continue;
    if (t.startMin != null || t.locked || t.flexibility === 'fixed') continue;
    if (t.category === 'meal' || t.category === 'break') continue;
    const rem = Math.max(0, t.durationMin - (t.actualMinutes ?? 0));
    if (rem <= 0) continue;
    let urgency = 0;
    if (t.date && t.date <= startDate) urgency = 60;
    else if (t.date) {
      const diff = Math.round((new Date(`${t.date}T12:00:00`).getTime() - new Date(`${startDate}T12:00:00`).getTime()) / 86400000);
      if (diff <= 2) urgency = 40;
      else if (diff <= 5) urgency = 20;
    }
    workQueue.push({
      id: t.id,
      kind: 'task',
      title: t.name,
      remaining: rem,
      score: PRIORITY_SCORE[t.priority] + urgency,
      subjectId: t.subjectId ?? null,
      maxDate: null,
    });
  }

  for (const topic of params.examTopics) {
    if (topic.completed || topic.estimateMinutes <= 0) continue;
    const exam = examMap.get(topic.examId);
    if (!exam) continue;
    const examDay = exam.startsAt.slice(0, 10);
    if (examDay < startDate) continue;
    const daysLeft = Math.max(0, Math.round((new Date(`${examDay}T12:00:00`).getTime() - new Date(`${startDate}T12:00:00`).getTime()) / 86400000));
    const urgency = daysLeft <= 1 ? 80 : daysLeft <= 3 ? 58 : daysLeft <= 7 ? 38 : 16;
    workQueue.push({
      id: topic.id,
      kind: 'topic',
      title: `${exam.title}: ${topic.title}`,
      remaining: topic.estimateMinutes,
      score: 50 + topic.importance * 9 + topic.difficulty * 6 + urgency,
      subjectId: exam.subjectId,
      maxDate: examDay,
    });
  }

  workQueue.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

  const blocks: ProposedBlock[] = [];
  const dailySummaries: DayPlanSummary[] = [];
  let totalPlannedMinutes = 0;
  let totalSessions = 0;

  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDaysISO(startDate, offset);
    const dow = new Date(`${date}T12:00:00`).getDay();
    if (!availableDays.includes(dow)) {
      dailySummaries.push({ date, plannedMinutes: 0, sessionCount: 0 });
      continue;
    }

    const dayStart = offset === 0 ? Math.max(params.wakeMin, Math.ceil((nowMin + 10) / 15) * 15) : params.wakeMin;
    if (dayStart >= params.sleepMin - 15) {
      dailySummaries.push({ date, plannedMinutes: 0, sessionCount: 0 });
      continue;
    }

    const busy: [number, number][] = params.tasks
      .filter((t) => t.date === date && t.startMin != null && t.status !== 'skipped' && t.status !== 'rescheduled')
      .map((t) => [t.startMin!, t.startMin! + t.durationMin]);

    const freeSlots = subtractBusy([[dayStart, params.sleepMin]], busy);
    let plannedToday = 0;
    let sessionsToday = 0;

    for (const [slotStart, slotEnd] of freeSlots) {
      let cursor = slotStart;
      while (plannedToday < dailyGoal && cursor + 15 <= slotEnd) {
        const work = workQueue.find((w) => w.remaining > 0 && (!w.maxDate || date <= w.maxDate));
        if (!work) break;
        const room = Math.min(sessionMin, work.remaining, dailyGoal - plannedToday, slotEnd - cursor);
        if (room < 15 && room !== work.remaining) break;
        blocks.push({
          id: makeId('prop'),
          date,
          startMin: cursor,
          durationMin: room,
          title: work.title,
          blockType: 'study',
          taskId: work.kind === 'task' ? work.id : null,
          examTopicId: work.kind === 'topic' ? work.id : null,
          subjectId: work.subjectId,
        });
        work.remaining -= room;
        plannedToday += room;
        sessionsToday += 1;
        cursor += room;

        const hasMore = workQueue.some((w) => w.remaining > 0 && (!w.maxDate || date <= w.maxDate));
        if (breakMin > 0 && hasMore && plannedToday < dailyGoal && cursor + breakMin + 15 <= slotEnd) {
          blocks.push({
            id: makeId('brk'),
            date,
            startMin: cursor,
            durationMin: breakMin,
            title: 'Short break',
            blockType: 'break',
            taskId: null,
            examTopicId: null,
            subjectId: null,
          });
          cursor += breakMin;
        }
      }
    }

    totalPlannedMinutes += plannedToday;
    totalSessions += sessionsToday;
    dailySummaries.push({ date, plannedMinutes: plannedToday, sessionCount: sessionsToday });
  }

  return {
    blocks,
    dailySummaries,
    totalPlannedMinutes,
    totalSessions,
    unscheduledCount: workQueue.filter((w) => w.remaining > 0).length,
  };
}
