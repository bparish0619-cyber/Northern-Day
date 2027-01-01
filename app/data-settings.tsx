import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EncodingType, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { Toggle } from '../components/controls';
import { AppTourModal } from '../components/AppTourModal';
import { useTheme } from '../theme';
import { useSettings } from '../lib/store/settings';
import { useTasks } from '../lib/store/tasks';
import { useStudy } from '../lib/store/study';
import { buildWorkspaceBackup, validateAndApplyBackup } from '../lib/study/backup';
import { todayISO } from '../lib/types';
import { useToast } from '../components/Toast';

export default function DataSettingsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const s = useSettings();
  const hasDemoData = useTasks((x) => x.tasks.some((task) => task.isDemo));
  const loadDemoData = useTasks((x) => x.loadDemoData);
  const clearDemoData = useTasks((x) => x.clearDemoData);
  const loadStudyDemo = useStudy((x) => x.loadStudyDemoData);
  const clearStudyDemo = useStudy((x) => x.clearStudyDemoData);
  const [tourOpen, setTourOpen] = useState(false);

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
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Data & Privacy</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        On-device backups, notification privacy, guided tour, and demo data.
      </Text>

      <View style={{ marginTop: t.spacing.lg, gap: t.spacing.sm }}>
        <CollapsibleSection
          title="Backups & privacy"
          subtitle={s.privacyMode ? 'Lock-screen private · Local JSON backups' : 'Local JSON backups · Zero cloud tracking'}
          icon="shield"
          iconColor={c.sageDeep}
          defaultOpen
        >
          <Text variant="body" color={c.sub}>
            All tasks, routines, subjects, focus history, and pet state stay locally on your device. Backups exclude API keys.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Export JSON" icon="upload" kind="secondary" compact style={{ flex: 1 }} onPress={exportBackup} />
            <Button title="Restore JSON" icon="download" kind="secondary" compact style={{ flex: 1 }} onPress={importBackup} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text variant="taskTitle">Private lock screen</Text>
              <Text variant="caption" color={c.sub} style={{ marginTop: 2 }}>Hide task names on reminder notifications.</Text>
            </View>
            <Toggle value={s.privacyMode} onChange={(v) => s.set({ privacyMode: v })} label="Private lock screen" />
          </View>
        </CollapsibleSection>

        <CollapsibleSection
          title="Explore & testing"
          subtitle={hasDemoData ? 'Demo workspace loaded · Guided tour' : 'Guided tour & optional sample data'}
          icon="tour"
          iconColor={c.amber}
        >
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
        </CollapsibleSection>
      </View>

      <AppTourModal visible={tourOpen} onClose={() => setTourOpen(false)} />
    </Screen>
  );
}
