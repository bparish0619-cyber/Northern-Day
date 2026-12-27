// Material Design 3 + Liquid Glass design tokens for Northern Day.
// Light mode intentionally uses warm sepia parchment tones instead of bright white.
// Dark mode uses deep velvet slate with crisp, high-contrast light text on every pill and button.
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
  sage: '#587855',
  sageDeep: '#3F5B3D',
  onSage: '#F8F2E6',
  primaryContainer: '#D6E2CC',
  onPrimaryContainer: '#233721',

  // Alpine slate / M3 Secondary
  blue: '#4A6B8E',
  blueText: '#385778',
  onBlue: '#F8F4EC',
  secondaryContainer: '#D2DDE8',
  onSecondaryContainer: '#24384E',

  // Warm terracotta / M3 Tertiary & Careful
  terra: '#B55B3A',
  peach: '#EBC8B0',
  beige: '#DCCCB0',
  amber: '#AD7724',

  // Borders & M3 Outlines
  border: 'rgba(46,36,28,0.10)',
  borderStrong: 'rgba(46,36,28,0.18)',
  outlineVariant: 'rgba(46,36,28,0.12)',
  ripple: 'rgba(88,120,85,0.14)',
  scrim: 'rgba(34,26,18,0.44)',

  // Semantic chip fills
  mustFill: '#F0D1BC',
  mustText: '#8E4125',
  shouldFill: '#D4DFE8',
  shouldText: '#34506E',
  optionalFill: '#E8DEC7',
  optionalText: '#5F4F3E',
  successFill: '#D4E0CB',
  successText: '#3A5737',
  dangerFill: '#B55B3A',
  dangerText: '#F8F2E6',
  infoFill: '#DCE2EC',
  infoText: '#36506E',
  toastBg: '#2E241C',
  toastText: '#F5EDE0',
  trackFill: '#DACBA9',
  shadow: 'rgba(46,36,28,0.14)',

  // Liquid glass optics (warm translucent parchment)
  glassBg: 'rgba(244,235,217,0.74)',
  glassBgStrong: 'rgba(242,232,213,0.90)',
  glassBorder: 'rgba(255,248,232,0.64)',
  glassOuterBorder: 'rgba(46,36,28,0.10)',
  glassHighlight: 'rgba(255,250,238,0.48)',
  glassHighlightEnd: 'rgba(242,232,213,0.04)',
  glassShadow: 'rgba(46,36,28,0.16)',
  blurTint: 'light' as 'light' | 'dark' | 'default',

  // Ambient hero glow orbs
  orbPrimary: 'rgba(193,152,82,0.16)',
  orbSecondary: 'rgba(88,120,85,0.12)',
  orbTertiary: 'rgba(181,91,58,0.08)',

  // Weather & heatmap
  heat0: '#E2D6BD',
  heat1: '#C9D6BE',
  heat2: '#9CB692',
  heat3: '#6C9168',
  heat4: '#3F5B3D',
};

export type ThemeColors = {
  [K in keyof typeof lightColors]: K extends 'blurTint' ? ('light' | 'dark' | 'default') : string;
};

export const darkColors: ThemeColors = {
  // Deep velvet slate surfaces (calm, elevated dark elegance)
  bg: '#16141B',
  surface: '#211E29',
  surfaceAlt: '#2C2736',
  surfaceElevated: '#332E3F',
  ink: '#F4EEE4',
  sub: '#C2B7AC',
  faint: '#948980',

  // Rich pine sage / M3 Primary (dark) — crisp light text on every selected pill & button
  sage: '#4C744A',
  sageDeep: '#A8D1A4',
  onSage: '#F7F3EA',
  primaryContainer: 'rgba(118,176,114,0.28)',
  onPrimaryContainer: '#E6F4E4',

  // Alpine slate / M3 Secondary (dark)
  blue: '#4A6E94',
  blueText: '#A3C6EA',
  onBlue: '#F5F4F0',
  secondaryContainer: 'rgba(142,178,218,0.22)',
  onSecondaryContainer: '#DAE9F8',

  // Warm terracotta / M3 Tertiary & Careful (dark)
  terra: '#E39270',
  peach: '#E8AE74',
  beige: '#3A3446',
  amber: '#E8B86A',

  // Borders & M3 Outlines
  border: 'rgba(255,255,255,0.09)',
  borderStrong: 'rgba(255,255,255,0.16)',
  outlineVariant: 'rgba(255,255,255,0.10)',
  ripple: 'rgba(168,209,164,0.18)',
  scrim: 'rgba(0,0,0,0.64)',

  // Semantic chip fills (high-contrast translucent M3 containers)
  mustFill: 'rgba(227,146,112,0.24)',
  mustText: '#F6BEA4',
  shouldFill: 'rgba(142,178,218,0.24)',
  shouldText: '#B9D6F4',
  optionalFill: 'rgba(255,255,255,0.09)',
  optionalText: '#D2C8BE',
  successFill: 'rgba(135,176,132,0.26)',
  successText: '#BFE2BC',
  dangerFill: '#A84E32',
  dangerText: '#FAF3EC',
  infoFill: 'rgba(142,178,218,0.24)',
  infoText: '#B9D6F4',
  toastBg: '#F4EEE4',
  toastText: '#1A1720',
  trackFill: 'rgba(255,255,255,0.12)',
  shadow: 'rgba(0,0,0,0.46)',

  // Liquid glass optics (smoked frosted obsidian)
  glassBg: 'rgba(33,30,41,0.70)',
  glassBgStrong: 'rgba(27,24,34,0.90)',
  glassBorder: 'rgba(255,255,255,0.18)',
  glassOuterBorder: 'rgba(255,255,255,0.07)',
  glassHighlight: 'rgba(255,255,255,0.10)',
  glassHighlightEnd: 'rgba(255,255,255,0.01)',
  glassShadow: 'rgba(0,0,0,0.52)',
  blurTint: 'dark',

  // Ambient hero glow orbs
  orbPrimary: 'rgba(135,176,132,0.10)',
  orbSecondary: 'rgba(142,178,218,0.10)',
  orbTertiary: 'rgba(229,180,100,0.07)',

  // Heatmap
  heat0: '#272332',
  heat1: '#314636',
  heat2: '#46694C',
  heat3: '#68946B',
  heat4: '#96C293',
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

// Calm, non-springy Material easing durations (ms)
export const motion = {
  fast: 120,
  normal: 200,
  slow: 320,
} as const;

export const MIN_TOUCH = 48; // M3 accessible touch target
export const TABLET_BREAKPOINT = 768;

export const SUBJECT_SWATCHES = [
  '#587855', // Pine sage
  '#4A6B8E', // Alpine slate
  '#B55B3A', // Terracotta
  '#AD7724', // Antique gold
  '#7B628E', // Dusty plum
  '#4D8382', // Sea glass teal
  '#9C6658', // Warm clay
  '#6E7896', // Twilight periwinkle
] as const;
