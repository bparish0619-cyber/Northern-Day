// Deterministic, explainable energy-fit & gentle rescue recommendations adapted from StudyFlow.
import { Task, todayISO } from '../types';

export type EnergyChoice = 'high' | 'medium' | 'low';

export interface EnergyRecommendation {
  task: Task;
  remainingMinutes: number;
  score: number;
  isUrgent: boolean;
  fitLabel: string;
  reason: string;
}

export interface RescueRecommendation {
  status: 'ready' | 'no_tasks' | 'no_time';
  message: string;
  availableMinutes: number;
  action: {
    task: Task;
    durationMinutes: number;
    remainingMinutes: number;
    fitLabel: string;
    reason: string;
  } | null;
}

const PRIORITY_WEIGHT = { must: 110, should: 60, optional: 20 } as const;

function remainingMinutesFor(task: Task): number {
  return Math.max(0, Math.ceil(task.durationMin - (task.actualMinutes ?? 0)));
}

function dateUrgency(task: Task, today: string): { score: number; urgent: boolean; reason: string } {
  if (!task.date) return { score: 0, urgent: false, reason: 'In backlog' };
  if (task.date < today) return { score: 95, urgent: true, reason: 'Carried from earlier' };
  if (task.date === today) return { score: 75, urgent: task.priority === 'must', reason: 'Planned for today' };
  const diff = Math.round((new Date(`${task.date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  if (diff <= 1) return { score: 50, urgent: false, reason: 'Coming up tomorrow' };
  if (diff <= 3) return { score: 30, urgent: false, reason: `In ${diff} days` };
  if (diff <= 7) return { score: 14, urgent: false, reason: 'This week' };
  return { score: 0, urgent: false, reason: '' };
}

function energyFit(level: EnergyChoice, minutes: number, taskEnergy?: 'low' | 'high') {
  if (level === 'high') {
    if (taskEnergy === 'high') return { score: 42, label: 'Deep-work match', reason: 'Marked for your strongest hours' };
    if (minutes >= 60) return { score: 28, label: 'Deep-work fit', reason: 'A longer block makes good use of high energy' };
    if (minutes >= 30) return { score: 14, label: 'Steady progress', reason: 'A focused block fits high energy well' };
    return { score: -8, label: 'Quick task', reason: 'Short win available, though you have room for deeper work' };
  }
  if (level === 'low') {
    if (taskEnergy === 'low') return { score: 38, label: 'Light match', reason: 'Gentle task marked for low energy' };
    if (minutes <= 20) return { score: 40, label: 'Quick win', reason: 'A short task is a manageable next step' };
    if (minutes <= 35) return { score: 28, label: 'Gentle start', reason: 'Compact enough to feel approachable' };
    if (minutes <= 60) return { score: 10, label: 'Small first step', reason: 'Try just the first 15 minutes' };
    return { score: -18, label: 'Long session', reason: 'Consider breaking this down before starting' };
  }
  if (minutes >= 25 && minutes <= 60) return { score: 30, label: 'Balanced fit', reason: 'A moderate block matches steady energy' };
  if (minutes < 25) return { score: 12, label: 'Easy momentum', reason: 'Short task to build rhythm' };
  return { score: 4, label: 'Steady focus', reason: 'A reasonable session when paced with a break' };
}

export function recommendEnergyTasks(
  tasks: Task[],
  energyLevel: EnergyChoice,
  now = new Date(),
  limit = 3
): EnergyRecommendation[] {
  const today = todayISO(now);
  const open = tasks.filter(
    (t) =>
      t.status !== 'completed' &&
      t.status !== 'skipped' &&
      t.status !== 'rescheduled' &&
      t.category !== 'meal' &&
      t.category !== 'break' &&
      remainingMinutesFor(t) > 0
  );

  const ranked = open
    .map((task) => {
      const remainingMinutes = remainingMinutesFor(task);
      const deadline = dateUrgency(task, today);
      const fit = energyFit(energyLevel, remainingMinutes, task.energy);
      const priority = PRIORITY_WEIGHT[task.priority];
      const isUrgent = task.priority === 'must' && (task.date === today || (task.date != null && task.date < today));
      const reasons = [isUrgent ? '▲ Must for today' : deadline.reason, fit.reason].filter(Boolean);
      return {
        task,
        remainingMinutes,
        score: priority + deadline.score + fit.score,
        isUrgent,
        fitLabel: fit.label,
        reason: reasons.join(' · '),
      };
    })
    .sort(
      (a, b) =>
        Number(b.isUrgent) - Number(a.isUrgent) ||
        b.score - a.score ||
        a.task.name.localeCompare(b.task.name)
    );

  return ranked.slice(0, Math.max(0, limit));
}

export function recommendRescueAction(
  tasks: Task[],
  energyLevel: EnergyChoice,
  now = new Date(),
  sleepMin = 23 * 60
): RescueRecommendation {
  const recs = recommendEnergyTasks(tasks, energyLevel, now, 5);
  if (recs.length === 0) {
    return {
      status: 'no_tasks',
      message: 'Nothing unfinished needs rescuing right now.',
      availableMinutes: 0,
      action: null,
    };
  }
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const availableMinutes = Math.max(0, sleepMin - nowMin);
  if (availableMinutes < 5) {
    return {
      status: 'no_time',
      message: 'It’s close to wind-down time. Resting counts as progress tonight.',
      availableMinutes,
      action: null,
    };
  }
  const top = recs[0];
  const preferred = energyLevel === 'low' ? 15 : 20;
  const durationMinutes = Math.min(preferred, availableMinutes, top.remainingMinutes);
  return {
    status: 'ready',
    message: 'One tiny step — your schedule stays untouched.',
    availableMinutes,
    action: {
      task: top.task,
      durationMinutes: Math.max(5, durationMinutes),
      remainingMinutes: top.remainingMinutes,
      fitLabel: top.fitLabel,
      reason: top.reason,
    },
  };
}
