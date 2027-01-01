import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useIsTablet, useTheme } from '../theme';
import { useAndroidKeyboardInset } from '../lib/useKeyboardInset';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  padBottom?: number;
  ambientOrbs?: boolean;
  scrollRef?: React.RefObject<ScrollView | null>;
}

export function Screen({
  children,
  scroll = true,
  style,
  padBottom = 124,
  ambientOrbs = true,
  scrollRef,
}: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const isTablet = useIsTablet();
  const kb = useAndroidKeyboardInset();
  const base: ViewStyle = {
    flex: 1,
    backgroundColor: t.colors.bg,
  };
  const width: ViewStyle = isTablet ? { maxWidth: 820, width: '100%', alignSelf: 'center' } : {};

  const backdrop = ambientOrbs ? (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[t.colors.bg, t.colors.bg, t.colors.surface]}
        locations={[0, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg width="100%" height={360} viewBox="0 0 400 360" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <Defs>
          <RadialGradient id="ndOrb1" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={t.colors.orbPrimary} stopOpacity="1" />
            <Stop offset="100%" stopColor={t.colors.orbPrimary} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="ndOrb2" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={t.colors.orbSecondary} stopOpacity="1" />
            <Stop offset="100%" stopColor={t.colors.orbSecondary} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={320} cy={40} r={190} fill="url(#ndOrb1)" />
        <Circle cx={50} cy={140} r={160} fill="url(#ndOrb2)" />
      </Svg>
    </View>
  ) : null;

  if (!scroll) {
    return (
      <KeyboardAvoidingView
        onLayout={kb.onLayout}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={base}
      >
        {backdrop}
        <View
          style={[
            {
              flex: 1,
              paddingTop: insets.top,
              paddingHorizontal: t.spacing.lg,
              paddingBottom: kb.inset,
            },
            width,
            style,
          ]}
        >
          {children}
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      onLayout={kb.onLayout}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={base}
    >
      {backdrop}
      <View style={{ flex: 1, paddingBottom: kb.inset }}>
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={[
            {
              paddingTop: insets.top + t.spacing.sm,
              paddingHorizontal: isTablet ? t.spacing.xxl : t.spacing.lg,
              paddingBottom: kb.keyboardVisible ? 28 : padBottom,
            },
            width,
            style,
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
