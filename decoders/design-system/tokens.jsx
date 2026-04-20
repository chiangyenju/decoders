// Design tokens for decoders — Dusk theme (primary)
// Ink · Plum · Ember — cinematic, moody, warm undertone

const THEMES = {
  dusk: {
    name: 'Dusk',
    tag: 'Ink · Plum · Ember',
    // Surfaces — deep plum-ink, warm undertone
    bg: '#15121B',        // near-black, plum shift
    surface: '#1E1A26',   // card
    surfaceAlt: '#2A2435',
    surfaceHi: '#352D42', // elevated / focused
    // Ink
    ink: '#EDE4E8',       // warm off-white
    inkSoft: '#B8ACB8',
    inkMute: '#7A6F7E',
    inkFaint: '#4A4252',
    hair: 'rgba(237,228,232,0.08)',
    hairStrong: 'rgba(237,228,232,0.14)',
    // Team accents — ember + periwinkle, warm ≠ cool, both alive on plum
    teamA: '#D98A5F',     // ember
    teamAInk: '#EDA37A',
    teamAFill: 'rgba(217,138,95,0.14)',
    teamB: '#8A7BC9',     // periwinkle
    teamBInk: '#A89BD4',
    teamBFill: 'rgba(138,123,201,0.14)',
    // Utility
    signal: '#E85A3C',    // miss / alert
    success: '#7DBF8E',
    neutral: '#7A6F7E',
    bystander: '#3A2F45', // dim plum
    assassin: '#050307',  // void — darker than bg
  },
};

// Type system — editorial + modern + technical
const TYPE = {
  display: "'Instrument Serif', 'Cormorant Garamond', Georgia, serif",
  ui: "'Geist', -apple-system, 'SF Pro Text', system-ui, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', ui-monospace, monospace",
};

// Geometric primitives — our icon language
const PRIMITIVES = {
  circle: (size = 14, color = 'currentColor', fill = true) => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <circle cx="7" cy="7" r={fill ? 5 : 5.5} fill={fill ? color : 'none'} stroke={color} strokeWidth={fill ? 0 : 1.25}/>
    </svg>
  ),
  square: (size = 14, color = 'currentColor', fill = true) => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <rect x={fill ? 2 : 1.5} y={fill ? 2 : 1.5} width={fill ? 10 : 11} height={fill ? 10 : 11} fill={fill ? color : 'none'} stroke={color} strokeWidth={fill ? 0 : 1.25}/>
    </svg>
  ),
  triangle: (size = 14, color = 'currentColor', fill = true) => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <path d="M7 2L12 12H2L7 2Z" fill={fill ? color : 'none'} stroke={color} strokeWidth={fill ? 0 : 1.25} strokeLinejoin="round"/>
    </svg>
  ),
  diamond: (size = 14, color = 'currentColor', fill = true) => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <path d="M7 1.5L12.5 7L7 12.5L1.5 7Z" fill={fill ? color : 'none'} stroke={color} strokeWidth={fill ? 0 : 1.25} strokeLinejoin="round"/>
    </svg>
  ),
  line: (size = 14, color = 'currentColor') => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <line x1="2" y1="7" x2="12" y2="7" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  ring: (size = 14, color = 'currentColor') => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="5" fill="none" stroke={color} strokeWidth="1.25"/>
      <circle cx="7" cy="7" r="1.5" fill={color}/>
    </svg>
  ),
  cross: (size = 14, color = 'currentColor') => (
    <svg width={size} height={size} viewBox="0 0 14 14">
      <path d="M3 3L11 11M11 3L3 11" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
};

Object.assign(window, { THEMES, TYPE, PRIMITIVES });
