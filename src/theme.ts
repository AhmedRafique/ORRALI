export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  isDark: boolean;
  midnight: string;
  purple: string;
  gold: string;
  ivory: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  white: string;
  lilac: string;
  green: string;
  red: string;
  amber: string;
}

export const LIGHT_THEME: ThemePalette = {
  isDark: false,
  midnight: '#1B1536',
  purple: '#30234D',
  gold: '#D4AF7C',
  ivory: '#F8F6F1',
  card: '#FFFFFF',
  ink: '#211B32',
  muted: '#827B8D',
  line: '#EAE5EE',
  white: '#FFFFFF',
  lilac: '#EEE9F6',
  green: '#638B70',
  red: '#B75D61',
  amber: '#E5A548',
};

export const DARK_THEME: ThemePalette = {
  isDark: true,
  midnight: '#0D0A1B',
  purple: '#22193A',
  gold: '#E5C494',
  ivory: '#120F24',
  card: '#1C1833',
  ink: '#EDE8F5',
  muted: '#A29AA8',
  line: '#2E274A',
  white: '#1C1833',
  lilac: '#2A2244',
  green: '#74A083',
  red: '#D16D71',
  amber: '#E8B35A',
};

// --- ORRALI DESIGN SYSTEM TOKENS (BUG-001 / OWN-01) ---

/**
 * 8pt/4pt mathematical spacing scale
 * Enforces generous whitespace, visual hierarchy, and breathing room across all viewports.
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  hero: 40,
} as const;

/**
 * Legible, accessible typographic scale.
 * Strictly eliminates 9-11px micro-text to prevent cognitive overload and eye strain.
 */
export const TYPOGRAPHY = {
  display: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '900' as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800' as const,
    letterSpacing: -0.2,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800' as const,
    letterSpacing: 1.5,
    textTransform: 'uppercase' as const,
  },
} as const;

/**
 * Standardized component border radii
 */
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/**
 * Elevation & Shadow Presets
 */
export const SHADOWS = {
  subtle: {
    shadowColor: '#1B1536',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  card: {
    shadowColor: '#1B1536',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  floating: {
    shadowColor: '#1B1536',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 5,
  },
} as const;

export function getThemeColors(mode: ThemeMode): ThemePalette {
  return mode === 'dark' ? DARK_THEME : LIGHT_THEME;
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
