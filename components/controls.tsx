import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme, MIN_TOUCH } from '../theme';
import { Icon } from './Icons';
import { Text } from './Text';
import { Energy, Mood } from '../lib/types';

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  const t = useTheme();
  const pos = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    pos.value = withTiming(value ? 1 : 0, {
      duration: t.reduceMotion ? 0 : 140,
      easing: Easing.out(Easing.cubic),
    });
  }, [pos, t.reduceMotion, value]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.value * 20 }],
  }));

  const onTrack = t.dark ? '#5DA059' : '#4B7549';
  const offTrack = t.dark ? '#231F2C' : '#DDD2BC';
  const onBorder = t.dark ? '#8AD085' : '#3E623C';
  const offBorder = t.dark ? 'rgba(255,255,255,0.34)' : 'rgba(46,36,28,0.30)';
  const onThumb = '#FBF8F1';
  const offThumb = t.dark ? '#9A92A6' : '#786958';

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => onChange(!value)}
      style={{
        width: 52,
        height: 32,
        borderRadius: 16,
        padding: 3,
        justifyContent: 'center',
        backgroundColor: value ? onTrack : offTrack,
        borderWidth: 1.6,
        borderColor: value ? onBorder : offBorder,
      }}
    >
      <Animated.View
        style={[
          {
            width: value ? 24 : 20,
            height: value ? 24 : 20,
            borderRadius: 12,
            marginLeft: value ? 0 : 2,
            backgroundColor: value ? onThumb : offThumb,
            alignItems: 'center',
            justifyContent: 'center',
          },
          thumbStyle,
        ]}
      >
        {value && <Icon name="check" size={13} color={t.dark ? '#244A22' : '#2F522E'} strokeWidth={3} />}
      </Animated.View>
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  style?: ViewStyle;
}) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        {
          flexDirection: 'row',
          backgroundColor: t.colors.surfaceAlt,
          borderRadius: t.radius.pill,
          padding: 4,
          borderWidth: 1,
          borderColor: t.colors.border,
        },
        style,
      ]}
    >
      {options.map((o) => {
        const selected = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            android_ripple={{ color: t.colors.ripple, borderless: true }}
            onPress={() => onChange(o.key)}
            style={{
              flex: 1,
              minHeight: 38,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: t.radius.pill,
              paddingHorizontal: 6,
              backgroundColor: selected ? t.colors.sage : 'transparent',
              borderWidth: selected ? 1 : 0,
              borderColor: selected ? (t.dark ? '#82C37E' : '#405E3E') : 'transparent',
              shadowColor: selected ? t.colors.shadow : 'transparent',
              shadowOpacity: selected ? 0.35 : 0,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: selected ? 2 : 0,
            }}
          >
            <Text
              variant="bodyBold"
              color={selected ? t.colors.onSage : t.colors.sub}
              numberOfLines={1}
              style={{ fontSize: 12.5 }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function OptionRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: t.spacing.sm, flexWrap: 'wrap' }}>
      {options.map((o) => {
        const selected = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.key)}
            style={{
              minHeight: 40,
              paddingHorizontal: 15,
              justifyContent: 'center',
              borderRadius: t.radius.pill,
              borderWidth: 1,
              borderColor: selected ? t.colors.sage : t.colors.border,
              backgroundColor: selected ? t.colors.sage : t.colors.surfaceAlt,
            }}
          >
            <Text variant="bodyBold" color={selected ? t.colors.onSage : t.colors.sub} style={{ fontSize: 12.5 }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EnergySelector({ value, onChange }: { value?: Energy; onChange: (v: Energy) => void }) {
  return (
    <OptionRow<Energy>
      options={[
        { key: 'very_low', label: 'Very low' },
        { key: 'low', label: 'Low' },
        { key: 'okay', label: 'Okay' },
        { key: 'good', label: 'Good' },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function MoodSelector({ value, onChange }: { value?: Mood; onChange: (v: Mood) => void }) {
  return (
    <OptionRow<Mood>
      options={[
        { key: 'calm', label: 'Calm' },
        { key: 'productive', label: 'Productive' },
        { key: 'chaotic', label: 'Chaotic' },
        { key: 'heavy', label: 'Heavy' },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function TextField(props: TextInputProps) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={t.colors.faint}
      {...props}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      style={[
        {
          backgroundColor: t.colors.surfaceElevated,
          borderWidth: focused ? 1.8 : 1.2,
          borderColor: focused ? t.colors.sage : t.colors.borderStrong,
          borderRadius: t.radius.md,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontFamily: 'Karla_400Regular',
          fontSize: 15,
          color: t.colors.ink,
          minHeight: MIN_TOUCH,
        },
        props.style,
      ]}
    />
  );
}
