import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { useSettings } from '../lib/store/settings';
import {
  darkColors,
  lightColors,
  motion,
  radius,
  spacing,
  SUBJECT_SWATCHES,
  TABLET_BREAKPOINT,
  ThemeColors,
  type,
} from './tokens';

export { spacing, radius, type, motion, MIN_TOUCH, SUBJECT_SWATCHES } from './tokens';
export type { ThemeColors } from './tokens';

export interface Theme {
  colors: ThemeColors;
  dark: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  type: typeof type;
  motion: typeof motion;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const appearance = useSettings((s) => s.appearance);
  const highContrast = useSettings((s) => s.highContrast);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  const dark = appearance === 'system' ? system === 'dark' : appearance === 'dark';

  const value = useMemo<Theme>(() => {
    let colors: ThemeColors = dark ? darkColors : lightColors;
    if (highContrast) {
      colors = {
        ...colors,
        sub: dark ? '#D4CBC0' : '#4A3C2E',
        faint: dark ? '#9D938A' : '#6A5846',
        border: dark ? 'rgba(255,255,255,0.24)' : 'rgba(46,36,28,0.32)',
        borderStrong: dark ? 'rgba(255,255,255,0.36)' : 'rgba(46,36,28,0.46)',
        glassBg: dark ? 'rgba(28,25,35,0.94)' : 'rgba(242,232,213,0.95)',
        glassBorder: dark ? 'rgba(255,255,255,0.34)' : 'rgba(46,36,28,0.36)',
      };
    }
    return { colors, dark, highContrast, reduceMotion, spacing, radius, type, motion };
  }, [dark, highContrast, reduceMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('useTheme must be used inside ThemeProvider');
  return t;
}

export function useIsTablet(): boolean {
  const { width } = useWindowDimensions();
  return width >= TABLET_BREAKPOINT;
}
