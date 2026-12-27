import React, { useState } from 'react';
import { Pressable, Switch, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { useTheme, MIN_TOUCH } from '../theme';
import { Text } from './Text';
import { Energy, Mood } from '../lib/types';

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  const t = useTheme();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: t.colors.trackFill, true: t.colors.sage }}
      thumbColor={value ? t.colors.onSage : t.dark ? '#D6CFC6' : '#FAF3E7'}
    />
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
          paddingHorizontal: t.spacing.lg,
          paddingVertical: 14,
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
