import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { SegmentedControl, TextField, Toggle } from '../components/controls';
import { useTheme } from '../theme';
import { useSettings } from '../lib/store/settings';
import {
  connectAndSyncCalendar,
  DeviceCalendarInfo,
  listDeviceCalendars,
  runAutoCalendarSyncIfDue,
  syncAllIcsFeeds,
  syncGoogleCalendar,
} from '../lib/calendar';
import { saveGoogleToken } from '../lib/secureKeys';
import { IcsSubscription, makeId } from '../lib/types';
import { useToast } from '../components/Toast';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_DISCOVERY = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

export default function CalendarSyncScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const s = useSettings();

  const [deviceCals, setDeviceCals] = useState<DeviceCalendarInfo[]>([]);
  const [draftSelected, setDraftSelected] = useState<string[]>(s.selectedCalendarIds);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // ICS feed form
  const [feedName, setFeedName] = useState('');
  const [feedUrl, setFeedUrl] = useState('');
  const [feedSource, setFeedSource] = useState<IcsSubscription['sourceLabel']>('iOS / iCloud');

  // Google OAuth client ID (optional, user-supplied so no secret lives in repo)
  const [clientIdInput, setClientIdInput] = useState(s.googleClientId);

  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'northernday' });
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: s.googleClientId || 'unconfigured',
      scopes: ['https://www.googleapis.com/auth/calendar.events'],
      redirectUri,
      usePKCE: true,
    },
    GOOGLE_DISCOVERY
  );

  // Auto-load device calendars if already connected so choices appear right away
  useEffect(() => {
    if (!s.calendarConnected) return;
    listDeviceCalendars()
      .then((list) => {
        setDeviceCals(list);
        setLoaded(true);
        if (s.selectedCalendarIds.length > 0) {
          setDraftSelected(s.selectedCalendarIds.filter((id) => list.some((cal) => cal.id === id)));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (response?.type === 'success' && response.params.code && s.googleClientId) {
      AuthSession.exchangeCodeAsync(
        {
          clientId: s.googleClientId,
          code: response.params.code,
          redirectUri,
          extraParams: { code_verifier: request?.codeVerifier ?? '' },
        },
        GOOGLE_DISCOVERY
      )
        .then(async (tokenRes) => {
          await saveGoogleToken(tokenRes.accessToken);
          s.set({ googleConnected: true });
          const syncRes = await syncGoogleCalendar({
            windowDays: s.syncWindowDays,
            exportTasks: s.twoWayExportEnabled,
          });
          if (syncRes.email) s.set({ googleAccountEmail: syncRes.email });
          toast.show({ message: `Google synced: ${syncRes.imported} imported, ${syncRes.exported} exported.` });
        })
        .catch((err) => {
          setStatusMsg(err instanceof Error ? err.message : 'Google token exchange failed.');
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const loadCalendars = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const list = await listDeviceCalendars();
      setDeviceCals(list);
      setLoaded(true);
      if (list.length === 0) {
        setStatusMsg('No calendars found or permission denied. Check system Settings → Permissions → Calendar.');
      } else {
        setStatusMsg(`Found ${list.length} calendars. Tap each calendar you want to include, then tap “Save selection & sync”.`);
      }
    } catch {
      setStatusMsg('Could not read device calendars.');
    } finally {
      setBusy(false);
    }
  };

  const toggleDraftId = (id: string) => {
    setDraftSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const saveAndSyncDevice = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      s.set({ selectedCalendarIds: draftSelected });
      const res = await connectAndSyncCalendar({
        selectedCalendarIds: draftSelected,
        windowDays: s.syncWindowDays,
        exportTasks: s.twoWayExportEnabled,
      });
      if (res.status === 'synced') {
        s.set({ calendarConnected: true });
        if (!loaded) {
          const list = await listDeviceCalendars();
          setDeviceCals(list);
          setLoaded(true);
        }
        const label =
          draftSelected.length === 0 ? `all ${res.calendarsCount}` : `${draftSelected.length} selected`;
        setStatusMsg(`Saved ${label} calendar${res.calendarsCount === 1 ? '' : 's'} — ${res.imported} imported, ${res.exported} exported.`);
        toast.show({ message: `Saved & synced (${res.imported} new events).` });
      } else if (res.status === 'denied') {
        setStatusMsg('Calendar permission was denied. Enable it in system Settings to sync.');
      } else {
        setStatusMsg('No device calendars were found.');
      }
    } catch (err: any) {
      setStatusMsg(err instanceof Error ? err.message : 'Calendar sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const addIcsFeed = () => {
    const url = feedUrl.trim();
    if (!url || !feedName.trim()) return;
    const next: IcsSubscription = {
      id: makeId('ics'),
      name: feedName.trim(),
      url,
      sourceLabel: feedSource,
      enabled: true,
    };
    s.set({ icsSubscriptions: [...s.icsSubscriptions, next] });
    setFeedName('');
    setFeedUrl('');
    toast.show({ message: `Added ${next.name} feed.` });
  };

  const runIcsSync = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await syncAllIcsFeeds(s.icsSubscriptions, s.syncWindowDays);
      const stamp = Date.now();
      s.set({
        icsSubscriptions: s.icsSubscriptions.map((sub) => (sub.enabled ? { ...sub, lastSyncedAt: stamp } : sub)),
      });
      setStatusMsg(
        res.failed.length > 0
          ? `Imported ${res.imported}. Issues: ${res.failed.join('; ')}`
          : `Feeds synced: ${res.imported} new events imported.`
      );
    } finally {
      setBusy(false);
    }
  };

  const hasUnsavedChanges =
    JSON.stringify([...draftSelected].sort()) !== JSON.stringify([...s.selectedCalendarIds].sort());

  const intervalLabel =
    s.calendarAutoSyncIntervalMin === 0
      ? 'On app open'
      : s.calendarAutoSyncIntervalMin >= 60
      ? `Every ${s.calendarAutoSyncIntervalMin / 60}h`
      : `Every ${s.calendarAutoSyncIntervalMin}m`;

  const lastSyncText = s.calendarLastAutoSyncAt
    ? new Date(s.calendarLastAutoSyncAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : 'Not yet synced';

  const handleSyncAllNow = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await runAutoCalendarSyncIfDue({ force: true });
      if (res.ran) {
        setStatusMsg(`Synced all sources (${res.summary}).`);
        toast.show({ message: `Synced · ${res.imported} new event${res.imported === 1 ? '' : 's'}.` });
      } else {
        setStatusMsg('Connect a device calendar, .ics feed, or Google account first.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Calendar Sync</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Automatic syncing for iOS/iCloud, Android device calendars, .ics feeds, and Google Calendar.
      </Text>

      {!!statusMsg && (
        <Card variant="tonal" style={{ marginTop: t.spacing.md, borderWidth: 1, borderColor: c.sage }}>
          <Text variant="bodyBold" color={c.sageDeep}>{statusMsg}</Text>
        </Card>
      )}

      {/* Compact Live Sync Summary + Quick Sync Button */}
      <Card variant="glass" style={{ marginTop: t.spacing.md, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text variant="label" color={c.sageDeep}>
              {s.calendarAutoSync ? `Auto-sync ON · ${intervalLabel}` : 'Auto-sync OFF'}
            </Text>
            <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
              Last synced: {lastSyncText}
              {s.calendarLastAutoSyncSummary ? ` · ${s.calendarLastAutoSyncSummary}` : ''}
            </Text>
          </View>
          <Button title={busy ? 'Syncing…' : 'Sync now'} icon="refresh" compact disabled={busy} onPress={handleSyncAllNow} />
        </View>
      </Card>

      <View style={{ gap: 10, marginTop: t.spacing.md }}>
        {/* 1. Auto-Sync & Sync Preferences */}
        <CollapsibleSection
          title="Auto-sync & preferences"
          subtitle={`${s.calendarAutoSync ? intervalLabel : 'Manual'} · Next ${s.syncWindowDays}d${s.twoWayExportEnabled ? ' · Two-way' : ''}`}
          icon="refresh"
          iconColor={c.sageDeep}
          badge={s.calendarAutoSync ? 'Auto' : undefined}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text variant="taskTitle">Automatic calendar sync</Text>
              <Text variant="caption" color={c.sub}>
                Silently refreshes connected calendars when you open the app and on a calm schedule.
              </Text>
            </View>
            <Toggle value={s.calendarAutoSync} onChange={(v) => s.set({ calendarAutoSync: v })} label="Automatic calendar sync" />
          </View>

          {s.calendarAutoSync && (
            <View>
              <Text variant="label" color={c.sub}>Auto-sync frequency</Text>
              <SegmentedControl<string>
                options={[
                  { key: '0', label: 'Open' },
                  { key: '15', label: '15m' },
                  { key: '30', label: '30m' },
                  { key: '60', label: '1h' },
                  { key: '180', label: '3h' },
                ]}
                value={String(s.calendarAutoSyncIntervalMin)}
                onChange={(v) => s.set({ calendarAutoSyncIntervalMin: Number(v) as 0 | 15 | 30 | 60 | 180 })}
                style={{ marginTop: 6 }}
              />
            </View>
          )}

          <View>
            <Text variant="label" color={c.sub}>Sync window</Text>
            <SegmentedControl<string>
              options={[
                { key: '7', label: 'Next 7 days' },
                { key: '14', label: 'Next 14 days' },
              ]}
              value={String(s.syncWindowDays)}
              onChange={(v) => s.set({ syncWindowDays: v === '14' ? 14 : 7 })}
              style={{ marginTop: 6 }}
            />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text variant="taskTitle">Two-way export</Text>
              <Text variant="caption" color={c.sub}>Push scheduled Northern Day tasks back to your calendar.</Text>
            </View>
            <Toggle value={s.twoWayExportEnabled} onChange={(v) => s.set({ twoWayExportEnabled: v })} label="Two way export" />
          </View>
        </CollapsibleSection>

        {/* 2. Guided 3-step Device Calendar Selector */}
        <CollapsibleSection
          title="Device & iOS calendars"
          subtitle={
            s.calendarConnected
              ? s.selectedCalendarIds.length === 0
                ? 'Connected · All device calendars'
                : `Connected · ${s.selectedCalendarIds.length} chosen`
              : 'Tap to load & choose phone calendars'
          }
          icon="calendar"
          iconColor={c.blueText}
          badge={s.calendarConnected ? `${s.selectedCalendarIds.length || 'All'}` : undefined}
        >
          <Text variant="caption" color={c.sub}>
            1. Load calendars → 2. Check the ones you want → 3. Save selection & sync.
          </Text>

          <Button
            title={busy ? 'Loading…' : loaded ? 'Refresh calendar list' : '1. Load device calendars'}
            icon="refresh"
            kind="secondary"
            compact
            disabled={busy}
            onPress={loadCalendars}
          />

          {deviceCals.length > 0 && (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="label" color={c.sub}>
                  2. Select ({draftSelected.length === 0 ? 'All' : `${draftSelected.length} chosen`})
                </Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Pressable onPress={() => setDraftSelected(deviceCals.map((cal) => cal.id))}>
                    <Text variant="caption" color={c.sageDeep} style={{ fontFamily: 'Karla_700Bold' }}>Select all</Text>
                  </Pressable>
                  <Pressable onPress={() => setDraftSelected([])}>
                    <Text variant="caption" color={c.sub} style={{ fontFamily: 'Karla_700Bold' }}>Reset</Text>
                  </Pressable>
                </View>
              </View>

              {deviceCals.map((cal) => {
                const checked = draftSelected.includes(cal.id);
                return (
                  <Pressable
                    key={cal.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => toggleDraftId(cal.id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      padding: 10,
                      borderRadius: t.radius.sm,
                      borderWidth: checked ? 1.6 : 1,
                      borderColor: checked ? c.sage : c.border,
                      backgroundColor: checked ? c.primaryContainer : c.surfaceAlt,
                    }}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        borderWidth: checked ? 0 : 1.6,
                        borderColor: c.borderStrong,
                        backgroundColor: checked ? c.sage : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {checked && <Icon name="check" size={13} color={c.onSage} strokeWidth={2.8} />}
                    </View>
                    <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: cal.color }} />
                    <View style={{ flex: 1 }}>
                      <Text variant="taskTitle" color={checked ? c.onPrimaryContainer : c.ink}>{cal.title}</Text>
                      <Text variant="caption" color={checked ? c.onPrimaryContainer : c.sub} style={{ opacity: checked ? 0.82 : 1 }}>
                        {cal.sourceName}{cal.allowsModifications ? ' · writable' : ' · read-only'}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Button
            title={
              busy
                ? 'Saving & syncing…'
                : hasUnsavedChanges
                ? '3. Save selection & sync *'
                : '3. Save selection & sync'
            }
            icon="check"
            compact
            disabled={busy}
            onPress={saveAndSyncDevice}
          />
        </CollapsibleSection>

        {/* 3. iCloud / Google .ics Feeds */}
        <CollapsibleSection
          title="iCloud / Google .ics feeds"
          subtitle={
            s.icsSubscriptions.length > 0
              ? `${s.icsSubscriptions.length} feed${s.icsSubscriptions.length === 1 ? '' : 's'} connected`
              : 'Sync public webcal:// or secret .ics links'
          }
          icon="compass"
          iconColor={c.amber}
          badge={s.icsSubscriptions.length > 0 ? String(s.icsSubscriptions.length) : undefined}
        >
          <Text variant="caption" color={c.sub}>
            Paste an iOS iCloud share link (webcal://) or Google Calendar secret iCal address (.ics) to sync cross-platform without OAuth.
          </Text>
          <SegmentedControl<IcsSubscription['sourceLabel']>
            options={[
              { key: 'iOS / iCloud', label: 'iOS / iCloud' },
              { key: 'Google', label: 'Google' },
              { key: 'Other', label: 'Other' },
            ]}
            value={feedSource}
            onChange={setFeedSource}
          />
          <TextField value={feedName} onChangeText={setFeedName} placeholder="Feed name…" />
          <TextField
            value={feedUrl}
            onChangeText={setFeedUrl}
            placeholder="https://… or webcal://…"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title="Add feed" icon="plus" kind="secondary" compact style={{ flex: 1 }} onPress={addIcsFeed} disabled={!feedName.trim() || !feedUrl.trim()} />
            {s.icsSubscriptions.length > 0 && (
              <Button title="Sync feeds" icon="refresh" compact style={{ flex: 1 }} onPress={runIcsSync} disabled={busy} />
            )}
          </View>
          {s.icsSubscriptions.map((sub) => (
            <View key={sub.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.border }}>
              <View style={{ flex: 1 }}>
                <Text variant="taskTitle">{sub.name}</Text>
                <Text variant="caption" color={c.sub}>{sub.sourceLabel}</Text>
              </View>
              <Pressable
                onPress={() => s.set({ icsSubscriptions: s.icsSubscriptions.filter((x) => x.id !== sub.id) })}
                hitSlop={8}
              >
                <Icon name="trash" size={16} color={c.terra} />
              </Pressable>
            </View>
          ))}
        </CollapsibleSection>

        {/* 4. Direct Google Calendar OAuth */}
        <CollapsibleSection
          title="Direct Google Calendar API"
          subtitle={
            s.googleConnected
              ? `Connected${s.googleAccountEmail ? ` · ${s.googleAccountEmail}` : ''}`
              : 'Optional PKCE OAuth connection'
          }
          icon="sparkles"
          iconColor={c.terra}
          badge={s.googleConnected ? 'On' : undefined}
        >
          <Text variant="caption" color={c.sub}>
            Optional direct PKCE OAuth connection. Enter your Google Cloud OAuth Client ID (redirect URI: {redirectUri}).
          </Text>
          <TextField
            value={clientIdInput}
            onChangeText={setClientIdInput}
            placeholder="xxxx.apps.googleusercontent.com"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              title="Save Client ID"
              kind="secondary"
              compact
              style={{ flex: 1 }}
              onPress={() => {
                s.set({ googleClientId: clientIdInput.trim() });
                toast.show({ message: 'Google Client ID saved.' });
              }}
            />
            <Button
              title={s.googleConnected ? 'Sync Google' : 'Sign in Google'}
              compact
              style={{ flex: 1 }}
              disabled={!s.googleClientId || busy}
              onPress={async () => {
                if (s.googleConnected) {
                  setBusy(true);
                  try {
                    const res = await syncGoogleCalendar({
                      windowDays: s.syncWindowDays,
                      exportTasks: s.twoWayExportEnabled,
                    });
                    setStatusMsg(`Google Calendar synced: ${res.imported} imported, ${res.exported} exported.`);
                  } catch (err: any) {
                    setStatusMsg(err instanceof Error ? err.message : 'Google sync failed.');
                  } finally {
                    setBusy(false);
                  }
                } else {
                  await promptAsync();
                }
              }}
            />
          </View>
          {s.googleConnected && (
            <Button
              title="Disconnect Google Calendar"
              kind="tertiary"
              compact
              onPress={async () => {
                await saveGoogleToken('');
                s.set({ googleConnected: false, googleAccountEmail: '' });
                toast.show({ message: 'Disconnected Google Calendar.' });
              }}
            />
          )}
        </CollapsibleSection>
      </View>
    </Screen>
  );
}
