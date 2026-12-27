// Enhanced quick-capture date & time parser folded from StudyFlow.
import { addDaysISO, todayISO } from '../types';

export interface QuickCaptureResult {
  title: string;
  date: string | null;
  startMin: number | null;
  hasDate: boolean;
  hasTime: boolean;
  needsTimeClarification: boolean;
  hourRaw: number | null;
  minuteRaw: number;
  error: string | null;
}

const WEEKDAYS: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

function weekdayOffset(target: number, now: Date, forceNext = false): number {
  const offset = (target - now.getDay() + 7) % 7;
  return forceNext && offset === 0 ? 7 : offset;
}

export function parseQuickCapture(input: string, now = new Date()): QuickCaptureResult {
  const source = String(input ?? '').normalize('NFKC').trim();
  const spans: { start: number; end: number }[] = [];
  let dateOffset: number | null = null;

  const dayAfter = /\bday\s+after\s+tomorrow\b/i.exec(source);
  const tomorrow = /\btomorrow\b/i.exec(source);
  const todayMatch = /\btoday\b/i.exec(source);
  const nextWd = /\bnext\s+(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)\b/i.exec(source);
  const wd = /\b(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)\b/i.exec(source);

  if (dayAfter) {
    dateOffset = 2;
    spans.push({ start: dayAfter.index, end: dayAfter.index + dayAfter[0].length });
  } else if (tomorrow) {
    dateOffset = 1;
    spans.push({ start: tomorrow.index, end: tomorrow.index + tomorrow[0].length });
  } else if (todayMatch) {
    dateOffset = 0;
    spans.push({ start: todayMatch.index, end: todayMatch.index + todayMatch[0].length });
  } else if (nextWd) {
    dateOffset = weekdayOffset(WEEKDAYS[nextWd[1].slice(0, 3).toLowerCase()], now, true);
    spans.push({ start: nextWd.index, end: nextWd.index + nextWd[0].length });
  } else if (wd) {
    dateOffset = weekdayOffset(WEEKDAYS[wd[1].slice(0, 3).toLowerCase()], now);
    spans.push({ start: wd.index, end: wd.index + wd[0].length });
  }

  let hour: number | null = null;
  let minute = 0;
  let suffix = '';
  const atTime = /\b(?:at|by)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i.exec(source);
  const suffixed = /(?<!\d)(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i.exec(source);
  const clock24 = /(?<!\d)(\d{1,2}):(\d{2})(?!\d)/.exec(source);

  const timeMatch = atTime ?? suffixed ?? clock24;
  if (timeMatch) {
    hour = Number(timeMatch[1]);
    minute = Number(timeMatch[2] || 0);
    suffix = (timeMatch[3] || '').toLowerCase();
    spans.push({ start: timeMatch.index, end: timeMatch.index + timeMatch[0].length });
  }

  // Strip matched spans cleanly
  let title = source;
  for (const s of spans.sort((a, b) => b.start - a.start)) {
    title = `${title.slice(0, s.start)} ${title.slice(s.end)}`;
  }
  title = title
    .replace(/\b(?:due|on)\s*$/i, '')
    .replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const date = dateOffset !== null ? addDaysISO(todayISO(now), dateOffset) : null;
  if (hour === null) {
    return {
      title,
      date,
      startMin: null,
      hasDate: dateOffset !== null,
      hasTime: false,
      needsTimeClarification: false,
      hourRaw: null,
      minuteRaw: 0,
      error: null,
    };
  }
  if (minute < 0 || minute > 59 || hour < 0 || hour > 23) {
    return {
      title,
      date,
      startMin: null,
      hasDate: dateOffset !== null,
      hasTime: true,
      needsTimeClarification: false,
      hourRaw: hour,
      minuteRaw: minute,
      error: 'Use a valid time between 00:00 and 23:59.',
    };
  }
  if (suffix === 'am' || suffix === 'pm') {
    if (hour < 1 || hour > 12) {
      return {
        title,
        date,
        startMin: null,
        hasDate: dateOffset !== null,
        hasTime: true,
        needsTimeClarification: false,
        hourRaw: hour,
        minuteRaw: minute,
        error: 'With AM/PM, the hour must be between 1 and 12.',
      };
    }
    const h24 = (hour % 12) + (suffix === 'pm' ? 12 : 0);
    return {
      title,
      date: date ?? todayISO(now),
      startMin: h24 * 60 + minute,
      hasDate: dateOffset !== null,
      hasTime: true,
      needsTimeClarification: false,
      hourRaw: hour,
      minuteRaw: minute,
      error: null,
    };
  }
  if (hour === 0 || hour >= 13) {
    return {
      title,
      date: date ?? todayISO(now),
      startMin: hour * 60 + minute,
      hasDate: dateOffset !== null,
      hasTime: true,
      needsTimeClarification: false,
      hourRaw: hour,
      minuteRaw: minute,
      error: null,
    };
  }
  return {
    title,
    date: date ?? todayISO(now),
    startMin: null,
    hasDate: dateOffset !== null,
    hasTime: true,
    needsTimeClarification: true,
    hourRaw: hour,
    minuteRaw: minute,
    error: null,
  };
}
