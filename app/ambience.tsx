import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { MiniAmbienceBar } from '../components/MiniAmbienceBar';
import { useTheme } from '../theme';
import { useAmbience } from '../lib/store/ambience';
import { SOUNDSCAPES } from '../lib/study/soundscapeWav';

export default function AmbienceScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const {
    activeSoundscape,
    musicTrack,
    playing,
    loading,
    volume,
    error,
    playSoundscape,
    pickAndPlayMusic,
    setVolume,
    stop,
  } = useAmbience();

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Ambience & Music</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Locally synthesized stereo soundscapes — zero streaming, zero downloads, 100% offline.
      </Text>

      <View style={{ marginTop: t.spacing.md }}>
        <MiniAmbienceBar />
      </View>

      {!!error && (
        <Card style={{ marginTop: t.spacing.md, backgroundColor: c.mustFill, borderColor: c.terra }}>
          <Text variant="caption" color={c.mustText}>{error}</Text>
        </Card>
      )}

      {/* Volume Control */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="volume" size={18} color={c.sageDeep} />
            <Text variant="taskTitle">Volume</Text>
          </View>
          <Text variant="bodyBold" color={c.sageDeep}>{Math.round(volume * 100)}%</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[0.15, 0.3, 0.45, 0.65, 0.85, 1.0].map((v) => {
            const active = Math.abs(volume - v) < 0.08;
            return (
              <Pressable
                key={v}
                onPress={() => setVolume(v)}
                style={{
                  flex: 1,
                  height: 36,
                  borderRadius: t.radius.pill,
                  backgroundColor: active ? c.sage : c.surfaceAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text variant="caption" color={active ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                  {Math.round(v * 100)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Soundscape grid */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Synthesized soundscapes</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm, marginTop: t.spacing.sm }}>
        {SOUNDSCAPES.map((s) => {
          const isCurrent = activeSoundscape === s.id;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              onPress={() => playSoundscape(s.id)}
              style={{ width: '48.5%' }}
            >
              <Card
                variant={isCurrent ? 'glass' : 'surface'}
                style={{
                  borderWidth: isCurrent ? 2 : 1,
                  borderColor: isCurrent ? c.sage : c.border,
                  minHeight: 102,
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Icon name={s.icon} size={22} color={isCurrent ? c.sageDeep : c.sub} />
                  {isCurrent && (
                    <Icon name={playing ? 'pause' : 'play'} size={16} color={c.sageDeep} />
                  )}
                </View>
                <View>
                  <Text variant="cardTitle">{s.label}</Text>
                  <Text variant="caption" color={c.sub} numberOfLines={1}>{loading && isCurrent ? 'Synthesizing…' : s.subtitle}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>

      {/* My Music */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>My music</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <Text variant="body" color={c.sub}>
          Play your own local audio files (MP3, WAV, M4A) on-device. Files never leave your phone or appear in backups.
        </Text>
        {musicTrack && (
          <Text variant="taskTitle" color={c.sageDeep}>Loaded: {musicTrack.name}</Text>
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Choose audio file" icon="music" kind="secondary" compact style={{ flex: 1 }} onPress={pickAndPlayMusic} />
          {(activeSoundscape || musicTrack) && (
            <Button title="Stop" kind="tertiary" compact onPress={stop} />
          )}
        </View>
      </Card>
    </Screen>
  );
}
