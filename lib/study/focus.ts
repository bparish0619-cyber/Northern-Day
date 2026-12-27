// Pure timestamp-based focus timing and Flowtime helpers adapted from StudyFlow.
import { ActiveFocusState, FocusMode } from '../types';

export const FOCUS_DURATION_PRESETS = [25, 60] as const;
export const CUSTOM_DURATION_MIN_MINUTES = 1;
export const CUSTOM_DURATION_MAX_MINUTES = 480;
const FOCUS_MODES: FocusMode[] = ['pomodoro', 'deep', 'flowtime', 'short', 'long'];

function safeSeconds(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function safeTargetSeconds(state?: Partial<ActiveFocusState> | null): number {
  const n = Number(state?.targetSeconds);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 25 * 60;
}

/** Gentle Flowtime break suggestion: after 15m suggest 5m, +5m per 25m interval, max 20m. */
export function flowtimeBreakSuggestionMinutes(elapsedSeconds: number): number {
  const seconds = Number(elapsedSeconds);
  const minutes = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds / 60) : 0;
  if (minutes < 15) return 0;
  return Math.min(20, Math.max(5, Math.floor(minutes / 25) * 5));
}

export function elapsedFocusSeconds(state: Partial<ActiveFocusState> | null, now = Date.now()): number {
  if (!state || typeof state !== 'object') return 0;
  const base = safeSeconds(state.elapsedSeconds);
  const live =
    state.running && typeof state.startedAt === 'number' && Number.isFinite(state.startedAt) && Number.isFinite(now)
      ? Math.max(0, Math.floor((now - state.startedAt) / 1000))
      : 0;
  const elapsed = base + live;
  if (state.mode === 'flowtime') return elapsed;
  return Math.min(safeTargetSeconds(state), elapsed);
}

export function checkpointFocusState(state: ActiveFocusState, now = Date.now()): ActiveFocusState {
  if (!state.running || state.startedAt == null) return state;
  return {
    ...state,
    elapsedSeconds: elapsedFocusSeconds(state, now),
    startedAt: now,
  };
}

export function normalizeFocusState(state: unknown): ActiveFocusState | null {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  const raw = state as Record<string, unknown>;
  const mode: FocusMode = FOCUS_MODES.includes(raw.mode as FocusMode) ? (raw.mode as FocusMode) : 'pomodoro';
  const ts = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
  const startedAt = ts(raw.startedAt);
  return {
    taskId: typeof raw.taskId === 'string' ? raw.taskId : '',
    subjectId: typeof raw.subjectId === 'string' ? raw.subjectId : null,
    mode,
    targetSeconds: mode === 'flowtime' ? safeSeconds(raw.targetSeconds) : safeTargetSeconds({ targetSeconds: Number(raw.targetSeconds) }),
    elapsedSeconds: safeSeconds(raw.elapsedSeconds),
    running: raw.running === true && startedAt !== null,
    startedAt,
    firstStartedAt: ts(raw.firstStartedAt),
    sessionId: typeof raw.sessionId === 'string' && raw.sessionId ? raw.sessionId : null,
  };
}

export function recoverFocusState(
  state: unknown,
  now = Date.now(),
  maxTrustedGapSeconds = 120
): ActiveFocusState | null {
  const normalized = normalizeFocusState(state);
  if (!normalized) return null;
  const raw = state as Record<string, unknown>;
  if (!normalized.running) {
    if (raw.running === true) {
      return { ...normalized, needsRecovery: true, recoveryGapSeconds: 0 };
    }
    return normalized;
  }

  const gapSeconds = Math.max(0, Math.floor((now - (normalized.startedAt ?? now)) / 1000));
  const trusted = Number.isFinite(maxTrustedGapSeconds) ? Math.max(0, maxTrustedGapSeconds) : 120;
  const canTrustGap = gapSeconds <= trusted;
  const recoveredBase = normalized.elapsedSeconds + (canTrustGap ? gapSeconds : 0);
  const recoveredElapsed =
    normalized.mode === 'flowtime'
      ? recoveredBase
      : Math.min(normalized.targetSeconds, recoveredBase);

  return {
    ...normalized,
    elapsedSeconds: recoveredElapsed,
    running: false,
    startedAt: null,
    needsRecovery: true,
    recoveryGapSeconds: canTrustGap ? 0 : gapSeconds,
  };
}

export function isFocusSessionComplete(state: Partial<ActiveFocusState> | null): boolean {
  if (!state || state.mode === 'flowtime') return false;
  const target = Number(state.targetSeconds);
  return Number.isFinite(target) && target > 0 && safeSeconds(state.elapsedSeconds) >= target;
}

export function shouldAutoRestartFocus(state: Partial<ActiveFocusState> | null, enabled: boolean): boolean {
  return Boolean(enabled) && (state?.mode === 'pomodoro' || state?.mode === 'deep') && isFocusSessionComplete(state);
}

export function validateCustomDurationMinutes(input: string): { ok: true; minutes: number } | { ok: false; error: string } {
  const text = String(input ?? '').trim();
  if (!text) return { ok: false, error: 'Enter a length in minutes.' };
  const minutes = Number(text);
  if (!Number.isFinite(minutes) || !Number.isInteger(minutes)) {
    return { ok: false, error: 'Use a whole number of minutes.' };
  }
  if (minutes < CUSTOM_DURATION_MIN_MINUTES || minutes > CUSTOM_DURATION_MAX_MINUTES) {
    return { ok: false, error: `Choose between ${CUSTOM_DURATION_MIN_MINUTES} and ${CUSTOM_DURATION_MAX_MINUTES} minutes.` };
  }
  return { ok: true, minutes };
}
