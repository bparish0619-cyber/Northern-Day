import React from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { useTheme } from '../theme';
import { getInstalledVersion, GITHUB_REPO, RELEASES_PAGE_URL } from '../lib/updater';

const REPO_URL = `https://github.com/${GITHUB_REPO}`;

function openUrl(url: string) {
  WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url).catch(() => {}));
}

export default function AboutScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const version = getInstalledVersion();

  return (
    <Screen padBottom={48}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}
      >
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      {/* Brand Header */}
      <View style={{ alignItems: 'center', marginTop: t.spacing.md, gap: 8 }}>
        <Image
          source={require('../assets/logo-mark.png')}
          style={{ width: 88, height: 88, borderRadius: 22 }}
          accessibilityLabel="Northern Day app icon"
        />
        <Text variant="display">Northern Day</Text>
        <Text variant="caption" color={c.sub}>
          Version {version} · Offline-first daily planner
        </Text>
        <Text variant="body" color={c.sub} center style={{ maxWidth: 320, marginTop: 2 }}>
          Your day, made manageable — calm scheduling, deep focus, ambient soundscapes, and a living mountain cabin.
        </Text>
      </View>

      {/* Prominent Optional AI Disclosure */}
      <Card
        variant="glass"
        style={{
          marginTop: t.spacing.xl,
          borderColor: c.sage,
          borderWidth: 1.4,
          gap: 8,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="sparkles" size={18} color={c.sageDeep} />
          <Text variant="cardTitle">AI is completely optional</Text>
        </View>
        <Text variant="body" color={c.ink}>
          Every AI feature in Northern Day is strictly <Text variant="bodyBold">opt-in and never required</Text> to use the app.
        </Text>
        <Text variant="body" color={c.sub}>
          Planning, voice dictation, focus timer, offline soundscapes, habits, room themes, pet care, calendar sync, and local weather all work without an AI account or API key. AI only activates if you choose to add your own key and tap an AI action.
        </Text>
      </Card>

      {/* Privacy Policy */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: t.spacing.xl }}>
        <Icon name="shield" size={20} color={c.blueText} />
        <Text variant="title">Privacy Policy</Text>
      </View>
      <Text variant="caption" color={c.faint} style={{ marginTop: 4 }}>
        Effective date: December 26, 2026
      </Text>

      <Card style={{ marginTop: t.spacing.md, gap: 14 }}>
        <PolicySection
          title="1. Local-first storage"
          body="Tasks, routines, habits, subjects, focus history, room & pet care state, display name, and avatar stay privately on your device. Northern Day has no developer backend or cloud database."
        />
        <PolicySection
          title="2. Zero accounts, ads, or tracking"
          body="No account sign-up is required. Northern Day contains no advertising SDKs, behavioral analytics, telemetry, or cross-app tracking. We never sell or share your data."
        />
        <PolicySection
          title="3. Optional external connections"
          body="External network requests happen only when you choose to use them: Open-Meteo for local weather (no key needed), GitHub Releases when you tap Check for updates, Calendar Sync for connected device/Google/.ics calendars, and your chosen AI provider (OpenAI, Gemini, Claude, Grok, or Meta Muse) directly over HTTPS when you submit a prompt with your own API key."
        />
        <PolicySection
          title="4. Device permissions"
          body="Permissions are requested only when you tap the matching feature: Notifications (reminders), Calendar (sync), Location (optional GPS weather; manual city search needs none), Photo Library (optional custom avatar), Microphone & Speech Recognition (optional voice capture), and Package Install (optional in-app APK updates on Android). You can revoke any permission at any time in device settings."
        />
        <PolicySection
          title="5. API keys & backups"
          body="If you enable Remember key, AI API keys are stored via the OS encrypted keychain/keystore (SecureStore). Otherwise keys stay in memory for the current session only. Exported JSON backups never include API keys or tokens."
        />
        <PolicySection
          title="6. Deleting your data"
          body="Delete items individually inside the app, clear all keys inside AI Agent settings, or clear app storage / uninstall to erase everything stored on your device."
        />
        <PolicySection
          title="7. Children’s privacy"
          body="Northern Day is a general productivity tool and is not directed to children under 13. We do not knowingly collect personal information from children."
        />
      </Card>

      {/* Links */}
      <View style={{ gap: 10, marginTop: t.spacing.xl }}>
        <Button
          title="Source code on GitHub"
          icon="info"
          kind="secondary"
          compact
          onPress={() => openUrl(REPO_URL)}
        />
        <Button
          title="View releases & changelog"
          icon="download"
          kind="tertiary"
          compact
          onPress={() => openUrl(RELEASES_PAGE_URL)}
        />
      </View>

      <Text variant="caption" color={c.faint} center style={{ marginTop: t.spacing.xl }}>
        Northern Day v{version} · MIT License
      </Text>
    </Screen>
  );
}

function PolicySection({ title, body }: { title: string; body: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 3 }}>
      <Text variant="taskTitle">{title}</Text>
      <Text variant="body" color={t.colors.sub}>{body}</Text>
    </View>
  );
}
