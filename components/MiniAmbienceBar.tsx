import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { useAmbience } from '../lib/store/ambience';
import { SOUNDSCAPES } from '../lib/study/soundscapeWav';
import { GlassSurface } from './GlassSurface';
import { Icon } from './Icons';
import { Text } from './Text';

function EqBar({ delay, active, color }: { delay: number; active: boolean; color: string }) {
  const t = useTheme();
  const h = useSharedValue(0.3);
  useEffect(() => {
    if (active && !t.reduceMotion) {
      h.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 420 + delay, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.25, { duration: 380 + delay, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      h.value = withTiming(active ? 0.65 : 0.25, { duration: 160 });
    }
  }, [active, delay, t.reduceMotion, h]);

  const st = useAnimatedStyle(() => ({ height: 4 + h.value * 12 }));
  return <Animated.View style={[{ width: 3, borderRadius: 2, backgroundColor: color }, st]} />;
}

export function MiniAmbienceBar({ onOpen }: { onOpen?: () => void }) {
  const t = useTheme();
  const { activeSoundscape, musicTrack, playing, togglePlayPause, stop } = useAmbience();
  if (!activeSoundscape && !musicTrack) return null;

  const title = musicTrack
    ? musicTrack.name
    : SOUNDSCAPES.find((s) => s.id === activeSoundscape)?.label ?? 'Ambience';

  return (
    <GlassSurface
      borderRadius={t.radius.pill}
      intensity={36}
      contentStyle={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, gap: 10 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, height: 18 }}>
        <EqBar delay={0} active={playing} color={t.colors.sage} />
        <EqBar delay={120} active={playing} color={t.colors.sageDeep} />
        <EqBar delay={60} active={playing} color={t.colors.sage} />
      </View>
      <Pressable onPress={onOpen} style={{ flex: 1 }}>
        <Text variant="taskTitle" numberOfLines={1}>{title}</Text>
        <Text variant="caption" color={t.colors.sub}>{playing ? 'Playing offline' : 'Paused'}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Pause ambience' : 'Resume ambience'}
        onPress={togglePlayPause}
        hitSlop={8}
        style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={playing ? 'pause' : 'play'} size={16} color={t.colors.onPrimaryContainer} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Stop ambience"
        onPress={stop}
        hitSlop={8}
        style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="close" size={16} color={t.colors.sub} />
      </Pressable>
    </GlassSurface>
  );
}
