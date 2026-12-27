// Liquid Glass optical surface combining native BlurView, top specular sheen gradient,
// crisp hairline rim border, and accessible High Contrast solid fallback.
import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';

interface GlassSurfaceProps extends ViewProps {
  children: React.ReactNode;
  intensity?: number;
  strong?: boolean;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

export function GlassSurface({
  children,
  intensity = 38,
  strong = false,
  borderRadius,
  style,
  contentStyle,
  ...rest
}: GlassSurfaceProps) {
  const t = useTheme();
  const r = borderRadius ?? t.radius.lg;
  const c = t.colors;

  return (
    <View
      {...rest}
      style={[
        {
          borderRadius: r,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: t.highContrast ? c.borderStrong : c.glassBorder,
          shadowColor: c.glassShadow,
          shadowOpacity: t.dark ? 0.45 : 0.85,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: t.dark ? 8 : 5,
        },
        style,
      ]}
    >
      {!t.highContrast && (
        <BlurView
          intensity={Platform.OS === 'android' ? Math.min(intensity, 32) : intensity}
          tint={c.blurTint}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: strong ? c.glassBgStrong : c.glassBg },
        ]}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[c.glassHighlight, c.glassHighlightEnd]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={contentStyle}>{children}</View>
    </View>
  );
}
