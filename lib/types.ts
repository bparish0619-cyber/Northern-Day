export type Priority = 'must' | 'should' | 'optional';

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'missed'
  | 'rescheduled'
  | 'skipped'
  | 'waiting'
  | 'overdue';

export type Category =
  | 'work'
  | 'study'
  | 'health'
  | 'errand'
  | 'personal'
  | 'appointment'
  | 'routine'
  | 'meal'
  | 'break'
  | 'travel';

export type Energy = 'very_low' | 'low' | 'okay' | 'good';
export type Mood = 'calm' | 'productive' | 'chaotic' | 'heavy';
export type Flexibility = 'fixed' | 'flexible';
export type CalendarSource = 'device' | 'google' | 'ics';

export type AvatarId =
  | 'cabin'
  | 'peaks'
  | 'pine'
  | 'sun'
  | 'moon'
  | 'lantern'
  | 'compass'
  | 'leaf';

export type PetType = 'puppy' | 'kitty' | 'bunny' | 'chicken' | 'raven';

export interface Subtask {
  id: string;
  name: string;
  done: boolean;
}

export interface Task {
  id: string;
  name: string;
  /** ISO date 'YYYY-MM-DD' the task is scheduled on; null = backlog */
  date: string | null;
  /** minutes from midnight; null = unscheduled within the day */
  startMin: number | null;
  durationMin: number;
  actualMinutes?: number;
  priority: Priority;
  category: Category;
  status: TaskStatus;
  flexibility: Flexibility;
  locked?: boolean;
  energy?: 'low' | 'high';
  reminderMinBefore: number | null;
  notes?: string;
  subtasks: Subtask[];
  /** optional subject link */
  subjectId?: string | null;
  /** bookmark where you left off during a focus session */
  resumePoint?: string;
  resumeUpdatedAt?: string | null;
  /** id of the routine that generated this task, if any */
  routineId?: string;
  /** stable calendar event occurrence key, used to avoid duplicate imports */
  calendarEventKey?: string;
  calendarSource?: CalendarSource;
  /** remote event id when exported back to device/Google calendar */
  exportedCalendarEventId?: string;
  /** true for reversible sample content loaded from Profile during testing */
  isDemo?: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface Routine {
  id: string;
  name: string;
  category: Category;
  startMin: number;
  durationMin: number;
  /** 0 = Sunday … 6 = Saturday */
  days: number[];
  enabled: boolean;
  isDemo?: boolean;
}

export interface DaySnapshot {
  /** ISO date 'YYYY-MM-DD' */
  date: string;
  mood?: Mood;
  reflection?: string;
  plannedCount: number;
  completedCount: number;
  focusMinutes: number;
  closedAt?: number;
  isDemo?: boolean;
}

// --- Subjects, exams, focus sessions, habits, brain dump ---

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  instructor: string;
  semester: string;
  description: string;
  archived: boolean;
  isDemo?: boolean;
}

export interface ExamTopic {
  id: string;
  examId: string;
  title: string;
  estimateMinutes: number;
  difficulty: number; // 1..5
  importance: number; // 1..5
  completed: boolean;
  notes: string;
}

export interface Exam {
  id: string;
  subjectId: string | null;
  title: string;
  /** ISO timestamp or YYYY-MM-DDTHH:MM */
  startsAt: string;
  difficulty: number; // 1..5
  importance: number; // 1..5
  preparationMinutes: number;
  notes: string;
  isDemo?: boolean;
}

export type FocusMode = 'pomodoro' | 'deep' | 'flowtime' | 'short' | 'long';

export interface FocusSession {
  id: string;
  taskId: string | null;
  subjectId: string | null;
  taskTitle?: string;
  subjectName?: string;
  mode: FocusMode;
  targetMinutes: number;
  startedAt: string;
  endedAt: string | null;
  elapsedSeconds: number;
  status: 'completed' | 'partial' | 'abandoned';
  notes: string;
  isDemo?: boolean;
}

export interface ActiveFocusState {
  taskId: string;
  subjectId: string | null;
  mode: FocusMode;
  targetSeconds: number;
  elapsedSeconds: number;
  running: boolean;
  startedAt: number | null;
  firstStartedAt: number | null;
  sessionId: string | null;
  needsRecovery?: boolean;
  recoveryGapSeconds?: number;
}

export interface Habit {
  id: string;
  title: string;
  targetPerWeek: number;
  active: boolean;
  createdAt: number;
  isDemo?: boolean;
}

export interface BrainDumpItem {
  id: string;
  content: string;
  state: 'open' | 'resolved' | 'converted';
  createdTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface StudyDayMarker {
  date: string; // YYYY-MM-DD
  dayType: 'rest' | 'exception';
  note: string;
  updatedAt: string;
}

// --- Multi-provider AI ---

export type AiProviderId = 'openai' | 'gemini' | 'claude' | 'grok' | 'meta_muse';

export interface AiPersona {
  name: string;
  description: string;
  systemPrompt: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  provider?: AiProviderId;
  model?: string;
  createdAt: number;
}

// --- Weather ---

export type WeatherCondition =
  | 'clear'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm';

export type TempUnit = 'F' | 'C';
export type WindUnit = 'mph' | 'kmh' | 'ms' | 'kn';
export type PrecipUnit = 'in' | 'mm';
export type UnitSystem = 'imperial' | 'metric';

export interface SavedLocation {
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
  source: 'gps' | 'manual';
}

export interface WeatherHourPoint {
  time: string; // ISO
  tempC: number;
  condition: WeatherCondition;
  precipProb: number;
  precipMm?: number;
}

export interface WeatherDayPoint {
  date: string; // YYYY-MM-DD
  minC: number;
  maxC: number;
  condition: WeatherCondition;
  precipProb: number;
  precipMm?: number;
}

export interface WeatherSnapshot {
  location: SavedLocation;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  precipMm?: number;
  rainMm?: number;
  weatherCode: number;
  condition: WeatherCondition;
  conditionLabel: string;
  isDay: boolean;
  sunrise?: string;
  sunset?: string;
  fetchedAt: number;
  hourly: WeatherHourPoint[];
  daily: WeatherDayPoint[];
}

// --- Calendar subscriptions ---

export interface IcsSubscription {
  id: string;
  name: string;
  url: string;
  sourceLabel: 'iOS / iCloud' | 'Google' | 'Other';
  lastSyncedAt?: number;
  enabled: boolean;
}

// --- Labels & helpers ---

export const PRIORITY_GLYPH: Record<Priority, string> = {
  must: '▲',
  should: '●',
  optional: '○',
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  must: 'Must',
  should: 'Should',
  optional: 'Optional',
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
  missed: 'Missed',
  rescheduled: 'Rescheduled',
  skipped: 'Skipped',
  waiting: 'Waiting',
  overdue: 'Overdue',
};

export const STATUS_GLYPH: Record<TaskStatus, string> = {
  not_started: '',
  in_progress: '▶',
  completed: '✓',
  missed: '!',
  rescheduled: '↺',
  skipped: '–',
  waiting: '…',
  overdue: '!',
};

export const CATEGORY_LABEL: Record<Category, string> = {
  work: 'Work',
  study: 'Study',
  health: 'Health',
  errand: 'Errand',
  personal: 'Personal',
  appointment: 'Appointment',
  routine: 'Routine',
  meal: 'Meal',
  break: 'Break',
  travel: 'Travel',
};

export const CATEGORIES: Category[] = [
  'work', 'study', 'health', 'errand', 'personal',
  'appointment', 'routine', 'meal', 'break', 'travel',
];

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

export function minToLabel(min: number): string {
  const h24 = Math.floor(min / 60);
  const m = min % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const ampm = h24 < 12 ? 'AM' : 'PM';
  return m === 0 ? `${h}:00 ${ampm}` : `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function minToClock24(min: number): string {
  const clamped = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

export function durationLabel(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function secondsToClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

let idCounter = 0;
export function makeId(prefix = 't'): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}
