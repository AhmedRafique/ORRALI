import { DesignTokens } from './types';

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
 * Strictly eliminates micro-text below 12px to prevent cognitive overload and eye strain.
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

export const TOKENS: DesignTokens = {
  spacing: SPACING,
  typography: TYPOGRAPHY,
  radius: RADIUS,
  shadows: SHADOWS,
};
