// Material Design 3 + Liquid Glass design tokens for Northern Day.
// Light mode intentionally uses warm sepia parchment tones instead of bright white.
// Dark mode uses deep velvet slate with crisp hairline highlights — never flat pure black.
// Priority is never conveyed by color alone — glyphs (▲ ● ○) always accompany tint.

export const lightColors = {
  // Warm sepia paper & parchment surfaces (no stark #FFFFFF)
  bg: '#F2E8D5',
  surface: '#EAE0CA',
  surfaceAlt: '#E1D4B8',
  surfaceElevated: '#F6EFE0',
  ink: '#2E241C',
  sub: '#6B5A48',
  faint: '#95826D',

  // Botanical sage / M3 Primary
  sage: '#5E7F5B',
  sageDeep: '#425E3F',
  onSage: '#F7F1E5',
  primaryContainer: '#D8E3CE',
  onPrimaryContainer: '#263B24',

  // Slate indigo / M3 Secondary
  blue: '#4F6F92',
  secondaryContainer: '#D2DDE8',
  onSecondaryContainer: '#24384E',

  // Warm terracotta / M3 Tertiary & Careful
  terra: '#B55B3A',
  peach: '#EBC8B0',
  beige: '#DCCCB0',
  amber: '#B17B26',

  // Borders & M3 Outlines
  border: 'rgba(46,36,28,0.10)',
  borderStrong: 'rgba(46,36,28,0.18)',
  outlineVariant: 'rgba(46,36,28,0.12)',
  ripple: 'rgba(94,127,91,0.16)',
  scrim: 'rgba(34,26,18,0.42)',

  // Semantic chip fills
  mustFill: '#F0D1BC',
  mustText: '#8E4125',
  shouldFill: '#D4DFE8',
  shouldText: '#365270',
  optionalFill: '#E8DEC7',
  optionalText: '#6B5A48',
  successFill: '#D4E0CB',
  successText: '#3F5D3C',
  dangerFill: '#B55B3A',
  dangerText: '#F7F1E5',
  infoFill: '#DCE2EC',
  infoText: '#3A5371',
  toastBg: '#2E241C',
  toastText: '#F3EAD9',
  trackFill: '#DACBA9',
  shadow: 'rgba(46,36,28,0.14)',

  // Liquid glass optics (warm translucent parchment)
  glassBg: 'rgba(244,235,217,0.72)',
  glassBgStrong: 'rgba(242,232,213,0.88)',
  glassBorder: 'rgba(255,248,232,0.62)',
  glassOuterBorder: 'rgba(46,36,28,0.10)',
  glassHighlight: 'rgba(255,250,238,0.48)',
  glassHighlightEnd: 'rgba(242,232,213,0.04)',
  glassShadow: 'rgba(46,36,28,0.16)',
  blurTint: 'light' as 'light' | 'dark' | 'default',

  // Ambient hero glow orbs
  orbPrimary: 'rgba(193,152,82,0.18)',
  orbSecondary: 'rgba(94,127,91,0.14)',
  orbTertiary: 'rgba(181,91,58,0.10)',

  // Weather & heatmap
  heat0: '#E2D6BD',
  heat1: '#C9D6BE',
  heat2: '#9CB692',
  heat3: '#6C9168',
  heat4: '#425E3F',
};

export type ThemeColors = {
  [K in keyof typeof lightColors]: K extends 'blurTint' ? ('light' | 'dark' | 'default') : string;
};

export const darkColors: ThemeColors = {
  // Deep velvet slate surfaces (calm, elevated dark elegance)
  bg: '#16141B',
  surface: '#211E29',
  surfaceAlt: '#2A2634',
  surfaceElevated: '#312C3D',
  ink: '#F2EBE0',
  sub: '#ACA197',
  faint: '#786E68',

  // Botanical sage / M3 Primary (dark)
  sage: '#87B084',
  sageDeep: '#A9CFA6',
  onSage: '#161C15',
  primaryContainer: 'rgba(135,176,132,0.20)',
  onPrimaryContainer: '#C8E2C5',

  // Slate indigo / M3 Secondary (dark)
  blue: '#8EB2DA',
  secondaryContainer: 'rgba(142,178,218,0.18)',
  onSecondaryContainer: '#C9DDF2',

  // Warm terracotta / M3 Tertiary & Careful (dark)
  terra: '#E08C68',
  peach: '#E5A86E',
  beige: '#3A3444',
  amber: '#E5B464',

  // Borders & M3 Outlines
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.14)',
  outlineVariant: 'rgba(255,255,255,0.09)',
  ripple: 'rgba(135,176,132,0.18)',
  scrim: 'rgba(0,0,0,0.62)',

  // Semantic chip fills (translucent tinted M3 containers)
  mustFill: 'rgba(224,140,104,0.20)',
  mustText: '#F0A888',
  shouldFill: 'rgba(142,178,218,0.20)',
  shouldText: '#A8C7EA',
  optionalFill: 'rgba(255,255,255,0.07)',
  optionalText: '#B8ADA2',
  successFill: 'rgba(135,176,132,0.20)',
  successText: '#A9CFA6',
  dangerFill: 'rgba(224,140,104,0.32)',
  dangerText: '#F9ECE4',
  infoFill: 'rgba(142,178,218,0.20)',
  infoText: '#A8C7EA',
  toastBg: '#F2EBE0',
  toastText: '#1A1720',
  trackFill: 'rgba(255,255,255,0.10)',
  shadow: 'rgba(0,0,0,0.46)',

  // Liquid glass optics (smoked frosted obsidian)
  glassBg: 'rgba(33,30,41,0.66)',
  glassBgStrong: 'rgba(27,24,34,0.86)',
  glassBorder: 'rgba(255,255,255,0.16)',
  glassOuterBorder: 'rgba(255,255,255,0.06)',
  glassHighlight: 'rgba(255,255,255,0.10)',
  glassHighlightEnd: 'rgba(255,255,255,0.01)',
  glassShadow: 'rgba(0,0,0,0.52)',
  blurTint: 'dark',

  // Ambient hero glow orbs
  orbPrimary: 'rgba(135,176,132,0.12)',
  orbSecondary: 'rgba(142,178,218,0.11)',
  orbTertiary: 'rgba(229,180,100,0.08)',

  // Heatmap
  heat0: '#262230',
  heat1: '#2F4034',
  heat2: '#46644A',
  heat3: '#68916A',
  heat4: '#92BC8E',
};

// 4px Material spacing grid
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

// M3 expressive shape scale
export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const type = {
  display: { fontFamily: 'Quicksand_700Bold', fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  headline: { fontFamily: 'Quicksand_700Bold', fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  title: { fontFamily: 'Quicksand_700Bold', fontSize: 20, lineHeight: 26, letterSpacing: -0.1 },
  cardTitle: { fontFamily: 'Quicksand_600SemiBold', fontSize: 16, lineHeight: 22 },
  taskTitle: { fontFamily: 'Karla_600SemiBold', fontSize: 14.5, lineHeight: 20 },
  body: { fontFamily: 'Karla_400Regular', fontSize: 13.5, lineHeight: 20 },
  bodyBold: { fontFamily: 'Karla_700Bold', fontSize: 13.5, lineHeight: 20 },
  label: { fontFamily: 'Karla_700Bold', fontSize: 11, lineHeight: 14, letterSpacing: 0.9, textTransform: 'uppercase' as const },
  caption: { fontFamily: 'Karla_400Regular', fontSize: 11, lineHeight: 15 },
} as const;

// Material Design 3 motion curves & springs
export const motion = {
  springSnappy: { damping: 20, stiffness: 280, mass: 0.85 },
  springGentle: { damping: 22, stiffness: 180, mass: 1 },
  springBouncy: { damping: 14, stiffness: 240, mass: 0.75 },
  fast: 160,
  normal: 260,
  slow: 420,
} as const;

export const MIN_TOUCH = 48; // M3 accessible touch target
export const TABLET_BREAKPOINT = 768;

export const SUBJECT_SWATCHES = [
  '#5E7F5B', // Botanical sage
  '#4F6F92', // Slate blue
  '#B55B3A', // Terracotta
  '#B17B26', // Antique gold
  '#7B628E', // Dusty plum
  '#4D8382', // Sea glass teal
  '#9C6658', // Warm clay
  '#6E7896', // Twilight periwinkle
] as const;
