import React from 'react';
import { StyleProp, View, ViewProps, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { GlassSurface } from './GlassSurface';

interface CardProps extends ViewProps {
  variant?: 'surface' | 'tonal' | 'outlined' | 'glass';
  style?: StyleProp<ViewStyle>;
}

export function Card({ variant = 'surface', style, children, ...rest }: CardProps) {
  const t = useTheme();
  const c = t.colors;

  if (variant === 'glass') {
    return (
      <GlassSurface
        {...rest}
        borderRadius={t.radius.md}
        style={style}
        contentStyle={{ padding: t.spacing.lg }}
      >
        {children}
      </GlassSurface>
    );
  }

  const bg =
    variant === 'tonal'
      ? c.surfaceAlt
      : variant === 'outlined'
      ? 'transparent'
      : c.surface;

  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: bg,
          borderRadius: t.radius.md,
          padding: t.spacing.lg,
          borderWidth: 1,
          borderColor: variant === 'tonal' ? 'transparent' : variant === 'outlined' ? c.borderStrong : c.border,
          shadowColor: c.shadow,
          shadowOpacity: variant === 'surface' && !t.dark ? 0.65 : 0,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 3 },
          elevation: variant === 'surface' && !t.dark ? 2 : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
