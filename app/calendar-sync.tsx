import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { SegmentedControl, TextField, Toggle } from '../components/controls';
import { useTheme } from '../theme';
import { useSettings } from '../lib/store/settings';
import {
  connectAndSyncCalendar,
  DeviceCalendarInfo,
  listDeviceCalendars,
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

  const loadDeviceCals = async () => {
    const list = await listDeviceCalendars();
    setDeviceCals(list);
    return list;
  };

  const toggleCalendarId = (id: string) => {
    const cur = s.selectedCalendarIds;
    s.set({
      selectedCalendarIds: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    });
  };

  const runDeviceSync = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      const res = await connectAndSyncCalendar({
        selectedCalendarIds: s.selectedCalendarIds,
        windowDays: s.syncWindowDays,
        exportTasks: s.twoWayExportEnabled,
      });
      if (res.status === 'synced') {
        s.set({ calendarConnected: true });
        await loadDeviceCals();
        setStatusMsg(`Device synced (${res.calendarsCount} calendars): ${res.imported} imported, ${res.exported} exported.`);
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

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Calendar Sync</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Sync iOS / iCloud EventKit, Android device calendars, Google Calendar API, or any .ics / webcal:// feed.
      </Text>

      {!!statusMsg && (
        <Card variant="tonal" style={{ marginTop: t.spacing.md }}>
          <Text variant="bodyBold" color={c.sageDeep}>{statusMsg}</Text>
        </Card>
      )}

      {/* Sync Preferences */}
      <Card style={{ marginTop: t.spacing.lg, gap: 12 }}>
        <Text variant="label" color={c.sub}>Sync window</Text>
        <SegmentedControl<string>
          options={[
            { key: '7', label: 'Next 7 days' },
            { key: '14', label: 'Next 14 days' },
          ]}
          value={String(s.syncWindowDays)}
          onChange={(v) => s.set({ syncWindowDays: v === '14' ? 14 : 7 })}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text variant="taskTitle">Two-way export</Text>
            <Text variant="caption" color={c.sub}>Push scheduled Northern Day tasks back to your calendar.</Text>
          </View>
          <Toggle value={s.twoWayExportEnabled} onChange={(v) => s.set({ twoWayExportEnabled: v })} label="Two way export" />
        </View>
      </Card>

      {/* Device Calendar (iOS EventKit & Android Calendar Provider) */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>iOS & Device Calendar</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <Text variant="caption" color={c.sub}>
          On iOS, this connects directly to iCloud / Apple Calendar via EventKit. On Android, it syncs any Google or Exchange calendar already signed into your phone.
        </Text>
        <Button
          title={busy ? 'Syncing…' : s.calendarConnected ? 'Sync device calendars now' : 'Connect & sync device'}
          icon="calendar"
          disabled={busy}
          onPress={runDeviceSync}
        />
        {deviceCals.length > 0 && (
          <View style={{ gap: 6, marginTop: 6 }}>
            <Text variant="label" color={c.sub}>Choose calendars (empty = all)</Text>
            {deviceCals.map((cal) => {
              const on = s.selectedCalendarIds.includes(cal.id);
              return (
                <Pressable
                  key={cal.id}
                  onPress={() => toggleCalendarId(cal.id)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    padding: 10,
                    borderRadius: t.radius.sm,
                    backgroundColor: on ? c.primaryContainer : c.surfaceAlt,
                  }}
                >
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cal.color }} />
                  <View style={{ flex: 1 }}>
                    <Text variant="taskTitle">{cal.title}</Text>
                    <Text variant="caption" color={c.sub}>{cal.sourceName}</Text>
                  </View>
                  {on && <Icon name="check" size={16} color={c.onPrimaryContainer} />}
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      {/* iCloud / Google .ics Feeds */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>iCloud / Google .ics Feeds</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <Text variant="caption" color={c.sub}>
          Paste a public iOS iCloud share link (webcal://) or Google Calendar secret iCal address (.ics) to sync cross-platform with zero OAuth setup.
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
        <TextField value={feedName} onChangeText={setFeedName} placeholder="Feed label (e.g., Personal iCloud)" />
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
      </Card>

      {/* Direct Google Calendar OAuth */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Direct Google Calendar API</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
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
      </Card>
    </Screen>
  );
}
