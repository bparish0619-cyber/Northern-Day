import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { Card } from '../../components/Card';
import { CollapsibleSection } from '../../components/CollapsibleSection';
import { Button } from '../../components/Button';
import { Icon, IconName } from '../../components/Icons';
import { AVATAR_OPTIONS, UserAvatar } from '../../components/Avatar';
import { normalizeRoomTheme, ROOM_THEME_OPTIONS } from '../../components/Room';
import { PET_OPTIONS } from '../../components/RoomPet';
import { TextField } from '../../components/controls';
import { useTheme } from '../../theme';
import { useSettings } from '../../lib/store/settings';
import { useTasks } from '../../lib/store/tasks';
import { useStudy } from '../../lib/store/study';
import { useWeather } from '../../lib/store/weather';
import { getProviderSpec } from '../../lib/study/ai';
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
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        opacity: pressed ? 0.72 : 1,
      })}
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
        <Text variant="caption" color={t.colors.sub} numberOfLines={1}>{subtitle}</Text>
      </View>
      <Icon name="chevronRight" size={18} color={t.colors.faint} />
    </Pressable>
  );
}

const APPEARANCE_LABEL: Record<string, string> = {
  system: 'System',
  light: 'Sepia Light',
  dark: 'Dark',
};

const STYLE_LABEL: Record<string, string> = {
  structured: 'Structured',
  flexible: 'Flexible',
  minimal: 'Minimal',
};

export default function ProfileScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const s = useSettings();
  const toast = useToast();
  const snapshots = useTasks((x) => x.snapshots);
  const focusSessions = useStudy((x) => x.focusSessions);
  const weatherSnap = useWeather((x) => x.snapshot);
  const tempUnit = useWeather((x) => x.tempUnit);
  const windUnit = useWeather((x) => x.windUnit);

  const [editingProfile, setEditingProfile] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [installingUpdate, setInstallingUpdate] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);
  const appVersion = getInstalledVersion();

  const activeProvider = getProviderSpec(s.aiProvider);
  const activeRoomMeta = ROOM_THEME_OPTIONS.find((r) => r.id === normalizeRoomTheme(s.roomTheme)) ?? ROOM_THEME_OPTIONS[0];
  const activePetMeta = PET_OPTIONS.find((p) => p.id === (s.petType ?? 'bunny')) ?? PET_OPTIONS[2];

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
      toast.show({
        message: outcome === 'installed' ? 'Opening installer…' : 'Opened update download in browser.',
      });
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : 'Could not install update.');
    } finally {
      setInstallingUpdate(false);
    }
  };

  return (
    <Screen>
      {/* Compact Profile Identity Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => setEditingProfile((v) => !v)}>
          <UserAvatar avatarId={s.avatarId} avatarUri={s.avatarUri} size={58} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text variant="display">{s.name ? s.name : 'You'}</Text>
          <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>
            {stats.days === 0 && focusSessions.length === 0
              ? 'Your Northern Day rhythm gathers here.'
              : `${stats.days} days closed · ${stats.done} tasks done · ${stats.focusH}h focus`}
          </Text>
        </View>
        <Button
          title={editingProfile ? 'Done' : 'Edit'}
          kind="secondary"
          compact
          onPress={() => setEditingProfile((v) => !v)}
        />
      </View>

      {/* Expandable Name & Avatar Editor */}
      {editingProfile && (
        <Card style={{ marginTop: t.spacing.md, gap: 14 }}>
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
                    style={{ alignItems: 'center', width: 58, gap: 4 }}
                  >
                    <View
                      style={{
                        padding: 2,
                        borderRadius: 99,
                        borderWidth: active ? 2.2 : 0,
                        borderColor: c.sage,
                      }}
                    >
                      <UserAvatar avatarId={av.id} size={44} />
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
      )}

      {/* Collapsible Settings & Feature Menus */}
      <View style={{ gap: 10, marginTop: t.spacing.xl }}>
        <CollapsibleSection
          title="Connected features"
          subtitle={`AI (${activeProvider.shortName}) · Calendar${s.calendarAutoSync ? ' (Auto)' : ''} · Weather`}
          icon="sparkles"
          iconColor={c.sageDeep}
          defaultOpen
        >
          <View style={{ gap: 2 }}>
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
                  ? `${s.calendarAutoSync ? 'Auto-sync' : 'Active'} · ${s.selectedCalendarIds.length || 'All'} device & ${s.icsSubscriptions.length} feeds`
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
          </View>
        </CollapsibleSection>

        <CollapsibleSection
          title="Settings"
          subtitle={`${APPEARANCE_LABEL[s.appearance] ?? 'System'} · ${activeRoomMeta.label} · ${STYLE_LABEL[s.planningStyle] ?? 'Flexible'}`}
          icon="settings"
          iconColor={c.amber}
        >
          <View style={{ gap: 2 }}>
            <NavRow
              icon="compass"
              title="Appearance & Room"
              subtitle={`${APPEARANCE_LABEL[s.appearance] ?? 'System'} · ${activeRoomMeta.label} · ${activePetMeta.label}`}
              color={c.sageDeep}
              onPress={() => router.push('/appearance-settings' as never)}
            />
            <View style={{ height: 1, backgroundColor: c.border }} />
            <NavRow
              icon="settings"
              title="Planning & Focus"
              subtitle={`${STYLE_LABEL[s.planningStyle] ?? 'Flexible'} · ${minToLabel(s.wakeMin)} – ${minToLabel(s.sleepMin)}`}
              color={c.amber}
              onPress={() => router.push('/planning-settings' as never)}
            />
            <View style={{ height: 1, backgroundColor: c.border }} />
            <NavRow
              icon="lock"
              title="Data & Privacy"
              subtitle="On-device backups, tour & demo data"
              color={c.blueText}
              onPress={() => router.push('/data-settings' as never)}
            />
            <View style={{ height: 1, backgroundColor: c.border }} />
            <NavRow
              icon="shield"
              title="About & Privacy Policy"
              subtitle="Optional AI disclosure & permissions"
              color={c.terra}
              onPress={() => router.push('/about' as never)}
            />
            <View style={{ height: 1, backgroundColor: c.border }} />
            <NavRow
              icon="refresh"
              title={checkingUpdate ? 'Checking updates…' : 'Check for updates'}
              subtitle={
                updateInfo
                  ? updateInfo.hasUpdate
                    ? `${updateInfo.tagName} available${updateInfo.apkSizeBytes ? ` · ${formatBytesMB(updateInfo.apkSizeBytes)}` : ''}`
                    : `Up to date · v${appVersion}`
                  : `Current version · v${appVersion}`
              }
              color={c.sageDeep}
              onPress={handleCheckUpdate}
            />

            {!!updateError && (
              <View accessibilityRole="alert" style={{ marginVertical: 6, padding: 10, borderRadius: t.radius.sm, backgroundColor: c.mustFill }}>
                <Text variant="caption" color={c.mustText}>{updateError}</Text>
              </View>
            )}

            {updateInfo?.hasUpdate && (
              <View style={{ gap: 8, paddingTop: 6, paddingBottom: 6 }}>
                {!!updateInfo.notesPreview && (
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
                <Button
                  title={installingUpdate ? 'Installing…' : `Install ${updateInfo.tagName}`}
                  icon="download"
                  compact
                  disabled={installingUpdate}
                  onPress={handleInstallUpdate}
                />
              </View>
            )}
          </View>
        </CollapsibleSection>
      </View>

      <Text variant="caption" color={c.faint} center style={{ marginTop: t.spacing.xl }}>
        Northern Day v{appVersion} · {todayISO()}
      </Text>
    </Screen>
  );
}
