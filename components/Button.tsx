import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme, MIN_TOUCH } from '../theme';
import { Text } from './Text';
import { Icon, IconName } from './Icons';

type Kind = 'primary' | 'secondary' | 'tertiary' | 'careful' | 'glass' | 'toastAction';

interface Props {
  title: string;
  onPress?: () => void;
  kind?: Kind;
  disabled?: boolean;
  style?: ViewStyle;
  compact?: boolean;
  icon?: IconName;
  accessibilityHint?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({ title, onPress, kind = 'primary', disabled, style, compact, icon, accessibilityHint }: Props) {
  const t = useTheme();
  const c = t.colors;
  const opacity = useSharedValue(1);

  const bg =
    disabled ? c.beige
    : kind === 'primary' ? c.sage
    : kind === 'careful' ? c.mustFill
    : kind === 'secondary' ? c.surfaceElevated
    : kind === 'glass' ? c.glassBg
    : 'transparent';

  const textColor =
    disabled ? c.faint
    : kind === 'primary' ? c.onSage
    : kind === 'careful' ? c.mustText
    : kind === 'tertiary' ? c.sageDeep
    : c.ink;

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      android_ripple={disabled ? undefined : { color: c.ripple, borderless: false }}
      onPressIn={() => {
        if (!disabled) {
          opacity.value = withTiming(0.84, { duration: t.reduceMotion ? 0 : 90, easing: Easing.out(Easing.quad) });
        }
      }}
      onPressOut={() => {
        opacity.value = withTiming(1, { duration: t.reduceMotion ? 0 : 120, easing: Easing.out(Easing.quad) });
      }}
      onPress={() => {
        if (!disabled) onPress?.();
      }}
      style={[
        styles.base,
        animStyle,
        {
          backgroundColor: bg,
          borderColor:
            kind === 'secondary' ? c.borderStrong
            : kind === 'glass' ? c.glassBorder
            : 'transparent',
          borderWidth: kind === 'secondary' || kind === 'glass' ? 1 : 0,
          minHeight: compact ? MIN_TOUCH : 52,
          borderRadius: t.radius.pill,
          paddingHorizontal: compact ? t.spacing.lg : t.spacing.xl,
          overflow: 'hidden',
          shadowColor: kind === 'primary' && !disabled ? c.shadow : 'transparent',
          shadowOpacity: kind === 'primary' && !disabled ? 0.45 : 0,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: kind === 'primary' && !disabled ? 2 : 0,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {icon && <Icon name={icon} size={compact ? 16 : 18} color={textColor} strokeWidth={2.1} />}
        <Text variant="cardTitle" color={textColor} center style={{ fontSize: compact ? 14 : 15.5 }}>
          {title}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
