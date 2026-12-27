import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EncodingType, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon, IconName } from '../../components/Icons';
import { AVATAR_OPTIONS, UserAvatar } from '../../components/Avatar';
import { normalizeRoomTheme, ROOM_THEME_OPTIONS } from '../../components/Room';
import { PET_OPTIONS } from '../../components/RoomPet';
import { SegmentedControl, TextField, Toggle } from '../../components/controls';
import { AppTourModal } from '../../components/AppTourModal';
import { useTheme } from '../../theme';
import { Appearance, PlanningStyle, useSettings } from '../../lib/store/settings';
import { useTasks } from '../../lib/store/tasks';
import { useStudy } from '../../lib/store/study';
import { useWeather } from '../../lib/store/weather';
import { getProviderSpec } from '../../lib/study/ai';
import { buildWorkspaceBackup, validateAndApplyBackup } from '../../lib/study/backup';
import { formatTemp, formatWind } from '../../lib/weather';
import {
  checkForAppUpdate,
  downloadAndInstallApk,
  formatBytesMB,
  getInstalledVersion,
  UpdateInfo,
} from '../../lib/updater';
import { minToLabel, todayISO } from '../../lib/types';
import { useToast } from '../../components/Toast';

function NavRow({
  icon,
  title,
  subtitle,
  color,
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      android_ripple={{ color: t.colors.ripple }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: t.colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="cardTitle">{title}</Text>
        <Text variant="caption" color={t.colors.sub}>{subtitle}</Text>
      </View>
      <Icon name="chevronRight" size={18} color={t.colors.faint} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const s = useSettings();
  const toast = useToast();
  const snapshots = useTasks((x) => x.snapshots);
  const focusSessions = useStudy((x) => x.focusSessions);
  const hasDemoData = useTasks((x) => x.tasks.some((task) => task.isDemo));
  const loadDemoData = useTasks((x) => x.loadDemoData);
  const clearDemoData = useTasks((x) => x.clearDemoData);
  const loadStudyDemo = useStudy((x) => x.loadStudyDemoData);
  const clearStudyDemo = useStudy((x) => x.clearStudyDemoData);
  const weatherSnap = useWeather((x) => x.snapshot);
  const tempUnit = useWeather((x) => x.tempUnit);
  const windUnit = useWeather((x) => x.windUnit);
  const [tourOpen, setTourOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [installingUpdate, setInstallingUpdate] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);
  const appVersion = getInstalledVersion();

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateError('');
    try {
      const info = await checkForAppUpdate();
      setUpdateInfo(info);
      toast.show({
        message: info.hasUpdate
          ? `Update ${info.tagName} is available.`
          : `You’re up to date (v${info.currentVersion}).`,
      });
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : 'Could not check for updates.');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleInstallUpdate = async () => {
    if (!updateInfo || installingUpdate) return;
    setInstallingUpdate(true);
    setInstallProgress(0);
    setUpdateError('');
    try {
      const outcome = await downloadAndInstallApk(updateInfo, (f) => setInstallProgress(f));
      if (outcome === 'installed') {
        toast.show({ message: 'Opening installer…' });
      } else {
        toast.show({ message: 'Opened update download in browser.' });
      }
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : 'Could not install update.');
    } finally {
      setInstallingUpdate(false);
    }
  };

  const activeProvider = getProviderSpec(s.aiProvider);
  const activeRoom = normalizeRoomTheme(s.roomTheme);
  const stats = useMemo(() => {
    const all = Object.values(snapshots);
    const totalSec = focusSessions.reduce((acc, fs) => acc + (fs.status === 'abandoned' ? 0 : fs.elapsedSeconds), 0);
    return {
      days: all.length,
      done: all.reduce((n, d) => n + d.completedCount, 0),
      focusH: Math.round((totalSec / 3600) * 10) / 10,
    };
  }, [snapshots, focusSessions]);

  const pickAvatarImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        toast.show({ message: 'Photo library permission is needed to upload an avatar.' });
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        s.set({ avatarUri: res.assets[0].uri });
        toast.show({ message: 'Avatar photo updated.' });
      }
    } catch {
      toast.show({ message: 'Could not select image.' });
    }
  };

  const exportBackup = async () => {
    try {
      const json = JSON.stringify(buildWorkspaceBackup(), null, 2);
      const file = new File(Paths.cache, `northern-day-backup-${todayISO()}.json`);
      file.write(json, { encoding: EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export Northern Day Backup' });
      } else {
        toast.show({ message: `Saved backup to ${file.name}` });
      }
    } catch {
      toast.show({ message: 'Could not export backup.' });
    }
  };

  const importBackup = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (res.canceled || !res.assets?.[0]) return;
      const file = new File(res.assets[0].uri);
      const raw = await file.text();
      const applied = validateAndApplyBackup(raw);
      toast.show({ message: applied.ok ? applied.summary : applied.error });
    } catch {
      toast.show({ message: 'Failed to read backup file.' });
    }
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <UserAvatar avatarId={s.avatarId} avatarUri={s.avatarUri} size={64} />
        <View style={{ flex: 1 }}>
          <Text variant="display">{s.name ? s.name : 'You'}</Text>
          <Text variant="body" color={c.sub} style={{ marginTop: 2 }}>
            {stats.days === 0 && focusSessions.length === 0
              ? 'Your Northern Day rhythm gathers here.'
              : `${stats.days} days closed · ${stats.done} tasks done · ${stats.focusH}h logged focus`}
          </Text>
        </View>
      </View>

      {/* Name & Avatar Picker / Image Upload */}
      <Card style={{ marginTop: t.spacing.lg, gap: 14 }}>
        <View>
          <Text variant="label" color={c.sub}>Display name</Text>
          <TextField
            value={s.name}
            onChangeText={(v) => s.set({ name: v })}
            placeholder="Your name"
            style={{ marginTop: 8 }}
          />
        </View>
        <View>
          <Text variant="label" color={c.sub}>Profile avatar</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {AVATAR_OPTIONS.map((av) => {
              const active = !s.avatarUri && s.avatarId === av.id;
              return (
                <Pressable
                  key={av.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => s.set({ avatarId: av.id, avatarUri: null })}
                  style={{ alignItems: 'center', width: 60, gap: 4 }}
                >
                  <View
                    style={{
                      padding: 2,
                      borderRadius: 99,
                      borderWidth: active ? 2 : 0,
                      borderColor: c.sage,
                    }}
                  >
                    <UserAvatar avatarId={av.id} size={46} />
                  </View>
                  <Text
                    variant="caption"
                    color={active ? c.sageDeep : c.sub}
                    style={{ fontSize: 10, fontFamily: active ? 'Karla_700Bold' : 'Karla_400Regular' }}
                  >
                    {av.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Button title="Upload photo" icon="upload" kind="secondary" compact style={{ flex: 1 }} onPress={pickAvatarImage} />
            {s.avatarUri && (
              <Button title="Use emblem" kind="tertiary" compact onPress={() => s.set({ avatarUri: null })} />
            )}
          </View>
        </View>
      </Card>

      {/* Integrations Hub */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Connected features</Text>
      <Card variant="glass" style={{ marginTop: t.spacing.md, paddingVertical: 8 }}>
        <NavRow
          icon="sparkles"
          title="AI Agent"
          subtitle={`Optional · ${activeProvider.shortName} (BYO key)`}
          color={c.sageDeep}
          onPress={() => router.push('/ai-settings' as never)}
        />
        <View style={{ height: 1, backgroundColor: c.border }} />
        <NavRow
          icon="calendar"
          title="Calendar Sync"
          subtitle={
            s.calendarConnected || s.googleConnected || s.icsSubscriptions.length > 0
              ? `Active · ${s.selectedCalendarIds.length || 'All'} device, Google & ${s.icsSubscriptions.length} feeds`
              : 'iOS, Android, Google Calendar & .ics feeds'
          }
          color={c.blueText}
          onPress={() => router.push('/calendar-sync' as never)}
        />
        <View style={{ height: 1, backgroundColor: c.border }} />
        <NavRow
          icon="sun"
          title="Local Weather"
          subtitle={
            weatherSnap
              ? `${weatherSnap.location.name} · ${formatTemp(weatherSnap.tempC, tempUnit)}, ${formatWind(weatherSnap.windKph, windUnit)}`
              : 'GPS or manual city · Imperial / Metric units'
          }
          color={c.amber}
          onPress={() => router.push('/weather-settings' as never)}
        />
        <View style={{ height: 1, backgroundColor: c.border }} />
        <NavRow
          icon="chart"
          title="Insights & Rhythm"
          subtitle="12-week heatmap, streaks & rest markers"
          color={c.terra}
          onPress={() => router.push('/insights' as never)}
        />
        <View style={{ height: 1, backgroundColor: c.border }} />
        <NavRow
          icon="book"
          title="Subjects & Exams"
          subtitle="Course colors, exam countdowns & topics"
          color={c.sageDeep}
          onPress={() => router.push('/subjects' as never)}
        />
      </Card>

      {/* Appearance & Room Theme */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Appearance</Text>
      <Card style={{ marginTop: t.spacing.md, gap: t.spacing.lg }}>
        <View>
          <Text variant="label" color={c.sub}>Theme (Sepia Light / Velvet Dark)</Text>
          <SegmentedControl<Appearance>
            options={[
              { key: 'system', label: 'System' },
              { key: 'light', label: 'Sepia Light' },
              { key: 'dark', label: 'Dark' },
            ]}
            value={s.appearance}
            onChange={(v) => s.set({ appearance: v })}
            style={{ marginTop: 8 }}
          />
        </View>
        <View>
          <Text variant="label" color={c.sub}>Room style</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {ROOM_THEME_OPTIONS.map((opt) => {
              const selected = activeRoom === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => s.set({ roomTheme: opt.id })}
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: t.radius.pill,
                    backgroundColor: selected ? c.sage : c.surfaceAlt,
                  }}
                >
                  <Text variant="caption" color={selected ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View>
          <Text variant="label" color={c.sub}>Room pet</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {PET_OPTIONS.map((opt) => {
              const selected = (s.petType ?? 'bunny') === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => s.set({ petType: opt.id })}
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: t.radius.pill,
                    backgroundColor: selected ? c.sage : c.surfaceAlt,
                  }}
                >
                  <Text variant="caption" color={selected ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <SettingRow label="Reduce motion" note="Calmer transitions, static Room & ring.">
          <Toggle value={s.reduceMotion} onChange={(v) => s.set({ reduceMotion: v })} label="Reduce motion" />
        </SettingRow>
        <SettingRow label="High contrast" note="Solid surfaces and stronger outlines.">
          <Toggle value={s.highContrast} onChange={(v) => s.set({ highContrast: v })} label="High contrast" />
        </SettingRow>
      </Card>

      {/* Planning & Focus */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Planning & Focus</Text>
      <Card style={{ marginTop: t.spacing.md, gap: t.spacing.lg }}>
        <View>
          <Text variant="label" color={c.sub}>Planning style</Text>
          <SegmentedControl<PlanningStyle>
            options={[
              { key: 'structured', label: 'Structured' },
              { key: 'flexible', label: 'Flexible' },
              { key: 'minimal', label: 'Minimal' },
            ]}
            value={s.planningStyle}
            onChange={(v) => s.set({ planningStyle: v })}
            style={{ marginTop: 8 }}
          />
        </View>
        <SettingRow label="Day window" note={`${minToLabel(s.wakeMin)} – ${minToLabel(s.sleepMin)}`}>
          <Text variant="caption" color={c.sub}>Cap: {s.dailyGoalMin}m/d</Text>
        </SettingRow>
        <SettingRow label="Auto-restart focus" note="Automatically begin the next timed block after completion.">
          <Toggle value={s.autoRestartFocus} onChange={(v) => s.set({ autoRestartFocus: v })} label="Auto restart focus" />
        </SettingRow>
        <Button title="Notification settings" kind="secondary" compact onPress={() => router.push('/notification-settings')} />
      </Card>

      {/* Backup & Restore */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Data & Privacy</Text>
      <Card style={{ marginTop: t.spacing.md, gap: t.spacing.md }}>
        <Text variant="body" color={c.sub}>
          All tasks, routines, subjects, focus history, and insights stay locally on your device. Backups exclude API keys. AI is optional and opt-in.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Export JSON" icon="upload" kind="secondary" compact style={{ flex: 1 }} onPress={exportBackup} />
          <Button title="Restore JSON" icon="download" kind="secondary" compact style={{ flex: 1 }} onPress={importBackup} />
        </View>
        <SettingRow label="Private lock screen" note="Hide task names on reminder notifications.">
          <Toggle value={s.privacyMode} onChange={(v) => s.set({ privacyMode: v })} label="Private lock screen" />
        </SettingRow>
        <View style={{ height: 1, backgroundColor: c.border }} />
        <NavRow
          icon="shield"
          title="About & Privacy Policy"
          subtitle="Optional AI disclosure, permissions & local-first terms"
          color={c.blueText}
          onPress={() => router.push('/about' as never)}
        />
      </Card>

      {/* Tour & Testing */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Explore & Testing</Text>
      <Card style={{ marginTop: t.spacing.md, gap: t.spacing.md }}>
        <Button title="Replay guided tour" icon="tour" kind="secondary" compact onPress={() => setTourOpen(true)} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={hasDemoData ? 'Reset demo data' : 'Load demo data'}
            kind="secondary"
            compact
            style={{ flex: 1 }}
            onPress={() => {
              loadDemoData();
              loadStudyDemo();
              toast.show({ message: hasDemoData ? 'Demo data reset.' : 'Sample tasks, subjects & sessions loaded.' });
            }}
          />
          {hasDemoData && (
            <Button
              title="Remove demo"
              kind="tertiary"
              compact
              onPress={() => {
                clearDemoData();
                clearStudyDemo();
                toast.show({ message: 'Demo data removed safely.' });
              }}
            />
          )}
        </View>
      </Card>

      {/* App Updates */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Updates</Text>
      <Card style={{ marginTop: t.spacing.md, gap: t.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text variant="taskTitle">Northern Day v{appVersion}</Text>
            <Text variant="caption" color={c.sub}>
              {updateInfo
                ? updateInfo.hasUpdate
                  ? `${updateInfo.tagName} available${updateInfo.apkSizeBytes ? ` · ${formatBytesMB(updateInfo.apkSizeBytes)}` : ''}`
                  : 'You’re running the latest release'
                : 'Check GitHub Releases for newer APKs'}
            </Text>
          </View>
          {updateInfo && !updateInfo.hasUpdate && (
            <Icon name="check" size={18} color={c.sageDeep} strokeWidth={2.6} />
          )}
        </View>

        {!!updateError && (
          <View
            accessibilityRole="alert"
            style={{ padding: 10, borderRadius: t.radius.sm, backgroundColor: c.mustFill }}
          >
            <Text variant="caption" color={c.mustText}>{updateError}</Text>
          </View>
        )}

        {updateInfo?.hasUpdate && !!updateInfo.notesPreview && (
          <View style={{ padding: 10, borderRadius: t.radius.sm, backgroundColor: c.surfaceAlt }}>
            <Text variant="caption" color={c.sub}>{updateInfo.notesPreview}</Text>
          </View>
        )}

        {installingUpdate && (
          <View style={{ gap: 4 }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: c.trackFill, overflow: 'hidden' }}>
              <View style={{ height: 6, width: `${Math.max(5, Math.round(installProgress * 100))}%`, backgroundColor: c.sage, borderRadius: 3 }} />
            </View>
            <Text variant="caption" color={c.sub}>
              Downloading update… {Math.round(installProgress * 100)}%
            </Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={checkingUpdate ? 'Checking…' : 'Check for updates'}
            icon="refresh"
            kind="secondary"
            compact
            style={{ flex: 1 }}
            disabled={checkingUpdate || installingUpdate}
            onPress={handleCheckUpdate}
          />
          {updateInfo?.hasUpdate && (
            <Button
              title={installingUpdate ? 'Installing…' : 'Install update'}
              icon="download"
              compact
              style={{ flex: 1 }}
              disabled={installingUpdate}
              onPress={handleInstallUpdate}
            />
          )}
        </View>
      </Card>

      <Text variant="caption" color={c.faint} center style={{ marginTop: t.spacing.xl }}>
        Northern Day v{appVersion} · {todayISO()}
      </Text>

      <AppTourModal visible={tourOpen} onClose={() => setTourOpen(false)} />
    </Screen>
  );
}

function SettingRow({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text variant="taskTitle">{label}</Text>
        {note && <Text variant="caption" color={t.colors.sub} style={{ marginTop: 2 }}>{note}</Text>}
      </View>
      {children}
    </View>
  );
}
