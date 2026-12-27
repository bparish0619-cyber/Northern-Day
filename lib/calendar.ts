// Unified calendar sync: iOS EventKit / Android Device Calendar (read + optional export),
// Google Calendar REST API (PKCE OAuth), and iCloud/Google .ics feed subscriptions.
import * as Calendar from 'expo-calendar';
import { IcsSubscription, Task, todayISO } from './types';
import { useTasks } from './store/tasks';
import { loadGoogleToken } from './secureKeys';
import { syncIcsSubscription } from './ics';

export type CalendarSyncResult =
  | { status: 'synced'; imported: number; exported: number; found: number; calendarsCount: number }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'unavailable' };

export interface DeviceCalendarInfo {
  id: string;
  title: string;
  sourceName: string;
  color: string;
  allowsModifications: boolean;
}

export async function listDeviceCalendars(): Promise<DeviceCalendarInfo[]> {
  const perm = await Calendar.requestCalendarPermissions();
  if (!perm.granted) return [];
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  return calendars.map((c) => ({
    id: c.id,
    title: c.title,
    sourceName: c.source?.name ?? 'Device',
    color: c.color ?? '#5E7F5B',
    allowsModifications: Boolean(c.allowsModifications),
  }));
}

/** Syncs device calendars (iOS/iCloud EventKit on iOS; Google/Exchange/local on Android). */
export async function connectAndSyncCalendar(options?: {
  selectedCalendarIds?: string[];
  windowDays?: number;
  exportTasks?: boolean;
}): Promise<CalendarSyncResult> {
  const permission = await Calendar.requestCalendarPermissions();
  if (!permission.granted) {
    return { status: 'denied', canAskAgain: permission.canAskAgain };
  }

  const allCalendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  if (allCalendars.length === 0) return { status: 'unavailable' };

  const selected =
    options?.selectedCalendarIds && options.selectedCalendarIds.length > 0
      ? allCalendars.filter((c) => options.selectedCalendarIds!.includes(c.id))
      : allCalendars;
  const targetCalendars = selected.length > 0 ? selected : allCalendars;

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + (options?.windowDays ?? 7));

  const events = await Calendar.listEvents(targetCalendars, start, end);
  const timedEvents = events.filter((event) => !event.allDay && event.title?.trim());
  const taskStore = useTasks.getState();
  const existingKeys = new Set(
    taskStore.tasks.map((task) => task.calendarEventKey).filter((key): key is string => Boolean(key))
  );
  let imported = 0;

  for (const event of timedEvents) {
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    if (Number.isNaN(eventStart.getTime()) || Number.isNaN(eventEnd.getTime())) continue;
    const key = `device:${event.calendarId}:${event.id}:${eventStart.toISOString()}`;
    if (existingKeys.has(key)) continue;

    taskStore.addTask({
      name: event.title.trim(),
      date: todayISO(eventStart),
      startMin: eventStart.getHours() * 60 + eventStart.getMinutes(),
      durationMin: Math.max(5, Math.round((eventEnd.getTime() - eventStart.getTime()) / 60000)),
      priority: 'must',
      category: 'appointment',
      flexibility: 'fixed',
      locked: true,
      reminderMinBefore: null,
      notes: [event.location ? `Location: ${event.location}` : '', 'Imported from your device calendar.']
        .filter(Boolean)
        .join('\n'),
      calendarEventKey: key,
      calendarSource: 'device',
    });
    existingKeys.add(key);
    imported += 1;
  }

  let exported = 0;
  if (options?.exportTasks) {
    const writable = targetCalendars.find((c) => c.allowsModifications) ?? allCalendars.find((c) => c.allowsModifications);
    if (writable) {
      const toExport = taskStore.tasks.filter(
        (t) =>
          !t.calendarEventKey &&
          !t.exportedCalendarEventId &&
          !t.isDemo &&
          t.date != null &&
          t.startMin != null &&
          t.status !== 'skipped' &&
          t.status !== 'completed'
      );
      for (const task of toExport) {
        try {
          const eventId = await exportTaskToDeviceCalendar(task, writable.id);
          if (eventId) {
            taskStore.updateTask(task.id, { exportedCalendarEventId: eventId });
            exported += 1;
          }
        } catch {
          // keep going for remaining tasks
        }
      }
    }
  }

  return { status: 'synced', imported, exported, found: timedEvents.length, calendarsCount: targetCalendars.length };
}

export async function exportTaskToDeviceCalendar(task: Task, calendarId: string): Promise<string | null> {
  if (!task.date || task.startMin == null) return null;
  const startDate = new Date(`${task.date}T00:00:00`);
  startDate.setMinutes(task.startMin);
  const endDate = new Date(startDate.getTime() + task.durationMin * 60_000);
  return Calendar.createEventAsync(calendarId, {
    title: task.name,
    startDate,
    endDate,
    notes: task.notes ?? 'Planned in Northern Day',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

// --- Direct Google Calendar REST API sync (requires user OAuth token from Settings) ---

export async function syncGoogleCalendar(options?: {
  windowDays?: number;
  exportTasks?: boolean;
}): Promise<{ imported: number; exported: number; found: number; email?: string }> {
  const token = await loadGoogleToken();
  if (!token) {
    throw new Error('Connect Google Calendar first in Profile → Calendar Sync.');
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + (options?.windowDays ?? 14));

  const url =
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime` +
    `&timeMin=${encodeURIComponent(start.toISOString())}&timeMax=${encodeURIComponent(end.toISOString())}&maxResults=100`;

  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401 || res.status === 403) {
    throw new Error('Google Calendar sign-in expired or denied. Reconnect in Calendar Sync settings.');
  }
  if (!res.ok) throw new Error(`Google Calendar returned HTTP ${res.status}.`);
  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];
  const taskStore = useTasks.getState();
  const existingKeys = new Set(
    taskStore.tasks.map((t) => t.calendarEventKey).filter((k): k is string => Boolean(k))
  );

  let found = 0;
  let imported = 0;
  for (const ev of items) {
    const startRaw = ev?.start?.dateTime;
    const endRaw = ev?.end?.dateTime;
    if (!startRaw || !endRaw || !ev?.summary?.trim()) continue;
    const eventStart = new Date(startRaw);
    const eventEnd = new Date(endRaw);
    if (Number.isNaN(eventStart.getTime()) || Number.isNaN(eventEnd.getTime())) continue;
    found += 1;
    const key = `google:primary:${ev.id}:${eventStart.toISOString()}`;
    if (existingKeys.has(key)) continue;

    taskStore.addTask({
      name: String(ev.summary).trim(),
      date: todayISO(eventStart),
      startMin: eventStart.getHours() * 60 + eventStart.getMinutes(),
      durationMin: Math.max(5, Math.round((eventEnd.getTime() - eventStart.getTime()) / 60000)),
      priority: 'must',
      category: 'appointment',
      flexibility: 'fixed',
      locked: true,
      reminderMinBefore: null,
      notes: [ev.location ? `Location: ${ev.location}` : '', 'Synced from Google Calendar.'].filter(Boolean).join('\n'),
      calendarEventKey: key,
      calendarSource: 'google',
    });
    existingKeys.add(key);
    imported += 1;
  }

  let exported = 0;
  if (options?.exportTasks) {
    const toExport = taskStore.tasks.filter(
      (t) =>
        !t.calendarEventKey &&
        !t.exportedCalendarEventId &&
        !t.isDemo &&
        t.date != null &&
        t.startMin != null &&
        t.status !== 'completed' &&
        t.status !== 'skipped'
    );
    for (const task of toExport) {
      const startDt = new Date(`${task.date}T00:00:00`);
      startDt.setMinutes(task.startMin!);
      const endDt = new Date(startDt.getTime() + task.durationMin * 60_000);
      const createRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: task.name,
          description: task.notes ?? 'Planned in Northern Day',
          start: { dateTime: startDt.toISOString() },
          end: { dateTime: endDt.toISOString() },
        }),
      });
      if (createRes.ok) {
        const created = await createRes.json();
        if (created?.id) {
          taskStore.updateTask(task.id, { exportedCalendarEventId: created.id });
          exported += 1;
        }
      }
    }
  }

  return { imported, exported, found, email: typeof data?.summary === 'string' ? data.summary : undefined };
}

export async function syncAllIcsFeeds(
  subscriptions: IcsSubscription[],
  windowDays = 14
): Promise<{ imported: number; failed: string[] }> {
  let imported = 0;
  const failed: string[] = [];
  for (const sub of subscriptions.filter((s) => s.enabled)) {
    try {
      const res = await syncIcsSubscription(sub, windowDays);
      imported += res.imported;
    } catch (err: any) {
      failed.push(err instanceof Error ? err.message : `Failed ${sub.name}`);
    }
  }
  return { imported, failed };
}
