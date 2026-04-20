// decoders/src/design/tokens.ts
// Dusk theme — Ink · Plum · Ember
// Port of design-system/tokens.jsx to TypeScript for Expo / React Native.

export const colors = {
  // Surfaces — deep plum-ink, warm undertone
  bg: '#15121B',
  surface: '#1E1A26',
  surfaceAlt: '#2A2435',
  surfaceHi: '#352D42',

  // Ink
  ink: '#EDE4E8',
  inkSoft: '#B8ACB8',
  inkMute: '#7A6F7E',
  inkFaint: '#4A4252',

  // Hairlines
  hair: 'rgba(237,228,232,0.08)',
  hairStrong: 'rgba(237,228,232,0.14)',

  // Team accents — ember + periwinkle
  teamA: '#D98A5F',
  teamAInk: '#EDA37A',
  teamAFill: 'rgba(217,138,95,0.14)',
  teamB: '#8A7BC9',
  teamBInk: '#A89BD4',
  teamBFill: 'rgba(138,123,201,0.14)',

  // Utility
  signal: '#E85A3C',
  success: '#7DBF8E',
  neutral: '#7A6F7E',
  bystander: '#3A2F45',
  assassin: '#050307',

  // Tile foreground (used on colored fills)
  tileInk: '#15121B',
} as const;

export const fonts = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  ui: 'Geist_400Regular',
  uiMedium: 'Geist_500Medium',
  uiSemibold: 'Geist_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

// Use these in <Text style={type.displayLg}> etc.
export const type = {
  displayXl: { fontFamily: fonts.display, fontSize: 56, lineHeight: 56, letterSpacing: -1 },
  displayLg: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -0.6 },
  displayMd: { fontFamily: fonts.display, fontSize: 28, lineHeight: 30, letterSpacing: -0.4 },
  displaySm: { fontFamily: fonts.display, fontSize: 22, lineHeight: 24, letterSpacing: -0.3 },

  title:   { fontFamily: fonts.uiMedium, fontSize: 22, lineHeight: 26, letterSpacing: -0.2 },
  body:    { fontFamily: fonts.ui,       fontSize: 15, lineHeight: 22, letterSpacing: -0.1 },
  bodyLg:  { fontFamily: fonts.ui,       fontSize: 17, lineHeight: 24, letterSpacing: -0.1 },
  label:   { fontFamily: fonts.uiMedium, fontSize: 14, lineHeight: 18, letterSpacing: -0.1 },

  mono:    { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  monoSm:  { fontFamily: fonts.mono, fontSize: 11, lineHeight: 14, letterSpacing: 0.4 },
  caption: { fontFamily: fonts.mono, fontSize: 10, lineHeight: 12, letterSpacing: 1.5 }, // uppercase
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const motion = {
  tap: 120,      // ms, ease-out
  reveal: 280,   // ms, spring
  phase: 420,    // ms, ease-in-out
} as const;

export type Theme = {
  colors: typeof colors;
  fonts: typeof fonts;
  type: typeof type;
  space: typeof space;
  radius: typeof radius;
  motion: typeof motion;
};

export const theme: Theme = { colors, fonts, type, space, radius, motion };
