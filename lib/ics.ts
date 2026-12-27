// Lightweight iCalendar (.ics / webcal://) parser and feed importer.
// Supports iOS/iCloud public calendars, Google Calendar secret iCal URLs, and standard CalDAV exports.
import { IcsSubscription, todayISO } from './types';
import { useTasks } from './store/tasks';

interface ParsedIcsEvent {
  uid: string;
  summary: string;
  location?: string;
  start: Date;
  end: Date;
  allDay: boolean;
}

function unfoldIcs(raw: string): string[] {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n[ \t]/g, '')
    .split('\n');
}

function unescapeIcsText(val: string): string {
  return val
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function parseIcsDate(rawVal: string): { date: Date; allDay: boolean } | null {
  const clean = rawVal.trim();
  // All-day: YYYYMMDD
  if (/^\d{8}$/.test(clean)) {
    const y = Number(clean.slice(0, 4));
    const m = Number(clean.slice(4, 6)) - 1;
    const d = Number(clean.slice(6, 8));
    return { date: new Date(y, m, d, 0, 0, 0), allDay: true };
  }
  // Date-time: YYYYMMDDTHHMMSS(Z)?
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/.exec(clean);
  if (!m) return null;
  const [, yy, mo, dd, hh, mm, ss, isUtc] = m;
  const date = isUtc
    ? new Date(Date.UTC(Number(yy), Number(mo) - 1, Number(dd), Number(hh), Number(mm), Number(ss)))
    : new Date(Number(yy), Number(mo) - 1, Number(dd), Number(hh), Number(mm), Number(ss));
  return Number.isNaN(date.getTime()) ? null : { date, allDay: false };
}

export function parseIcsEvents(rawIcs: string): ParsedIcsEvent[] {
  const lines = unfoldIcs(rawIcs);
  const events: ParsedIcsEvent[] = [];
  let inEvent = false;
  let uid = '';
  let summary = '';
  let location = '';
  let start: { date: Date; allDay: boolean } | null = null;
  let end: { date: Date; allDay: boolean } | null = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      uid = '';
      summary = '';
      location = '';
      start = null;
      end = null;
      continue;
    }
    if (line === 'END:VEVENT') {
      if (inEvent && start && summary.trim()) {
        const endDate = end?.date ?? new Date(start.date.getTime() + 60 * 60_000);
        events.push({
          uid: uid || `${summary}-${start.date.toISOString()}`,
          summary: unescapeIcsText(summary),
          location: location ? unescapeIcsText(location) : undefined,
          start: start.date,
          end: endDate,
          allDay: start.allDay,
        });
      }
      inEvent = false;
      continue;
    }
    if (!inEvent) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const keyPart = line.slice(0, colon).toUpperCase();
    const valPart = line.slice(colon + 1);
    const baseKey = keyPart.split(';')[0];

    if (baseKey === 'UID') uid = valPart.trim();
    else if (baseKey === 'SUMMARY') summary = valPart;
    else if (baseKey === 'LOCATION') location = valPart;
    else if (baseKey === 'DTSTART') start = parseIcsDate(valPart);
    else if (baseKey === 'DTEND') end = parseIcsDate(valPart);
  }
  return events;
}

export function normalizeFeedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.toLowerCase().startsWith('webcal://')) {
    return `https://${trimmed.slice(9)}`;
  }
  return trimmed;
}

export async function syncIcsSubscription(
  sub: IcsSubscription,
  windowDays = 14
): Promise<{ imported: number; found: number }> {
  const url = normalizeFeedUrl(sub.url);
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('Calendar feed URL must start with https:// or webcal://');
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Feed "${sub.name}" returned HTTP ${res.status}.`);
  const text = await res.text();
  if (!text.includes('BEGIN:VCALENDAR')) {
    throw new Error(`Feed "${sub.name}" did not return a valid .ics calendar.`);
  }

  const events = parseIcsEvents(text);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + windowDays);

  const taskStore = useTasks.getState();
  const existingKeys = new Set(
    taskStore.tasks.map((t) => t.calendarEventKey).filter((k): k is string => Boolean(k))
  );

  let found = 0;
  let imported = 0;
  for (const ev of events) {
    if (ev.allDay) continue;
    if (ev.start < start || ev.start > end) continue;
    found += 1;
    const key = `ics:${sub.id}:${ev.uid}:${ev.start.toISOString()}`;
    if (existingKeys.has(key)) continue;

    taskStore.addTask({
      name: ev.summary,
      date: todayISO(ev.start),
      startMin: ev.start.getHours() * 60 + ev.start.getMinutes(),
      durationMin: Math.max(5, Math.round((ev.end.getTime() - ev.start.getTime()) / 60000)),
      priority: 'must',
      category: 'appointment',
      flexibility: 'fixed',
      locked: true,
      reminderMinBefore: null,
      notes: [ev.location ? `Location: ${ev.location}` : '', `Synced from ${sub.sourceLabel} (${sub.name}).`]
        .filter(Boolean)
        .join('\n'),
      calendarEventKey: key,
      calendarSource: 'ics',
    });
    existingKeys.add(key);
    imported += 1;
  }

  return { imported, found };
}
