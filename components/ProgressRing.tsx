import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme';
import { Text } from './Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  size?: number;
  strokeWidth?: number;
  progress: number;
  label?: string;
  sublabel?: string;
  color?: string;
  pulsing?: boolean;
}

export function ProgressRing({
  size = 64,
  strokeWidth = 6,
  progress,
  label,
  sublabel,
  color,
  pulsing = false,
}: Props) {
  const t = useTheme();
  const r = (size - strokeWidth - 8) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, progress));
  const strokeColor = color ?? t.colors.sage;

  const animatedProgress = useSharedValue(clamped);
  const pulse = useSharedValue(1);

  useEffect(() => {
    animatedProgress.value = t.reduceMotion
      ? clamped
      : withTiming(clamped, { duration: 480, easing: Easing.out(Easing.cubic) });
  }, [clamped, t.reduceMotion, animatedProgress]);

  useEffect(() => {
    if (pulsing && !t.reduceMotion) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.98, { duration: 2200, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1, { duration: 200 });
    }
  }, [pulsing, t.reduceMotion, pulse]);

  const animatedCircleProps = useAnimatedProps(() => ({
    strokeDashoffset: circ * (1 - animatedProgress.value),
  }));

  const auraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: pulsing ? 0.55 : 0,
  }));

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      accessibilityLabel={label ? `Progress ${label}` : `Progress ${Math.round(clamped * 100)} percent`}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', width: size + 24, height: size + 24 },
          auraStyle,
        ]}
      >
        <Svg width={size + 24} height={size + 24} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="ndRingAura" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={strokeColor} stopOpacity="0.45" />
              <Stop offset="75%" stopColor={strokeColor} stopOpacity="0.08" />
              <Stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={48} fill="url(#ndRingAura)" />
        </Svg>
      </Animated.View>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.colors.trackFill} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circ}`}
          animatedProps={animatedCircleProps}
          strokeLinecap="round"
        />
      </Svg>
      {label != null && <Text variant="cardTitle">{label}</Text>}
      {sublabel != null && <Text variant="caption" color={t.colors.sub}>{sublabel}</Text>}
    </View>
  );
}
