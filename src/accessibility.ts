export type ColorVisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'monochrome';

export interface AccessibilityPreferences {
  dyslexiaMode: boolean;
  lineFocusEnabled: boolean;
  deafHardOfHearingMode: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  screenReaderEnabled: boolean;
  textScalePercent: number; // 100% to 200%
  colorVisionMode: ColorVisionMode;
}

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPreferences = {
  dyslexiaMode: false,
  lineFocusEnabled: false,
  deafHardOfHearingMode: false,
  reducedMotion: false,
  highContrast: false,
  screenReaderEnabled: false,
  textScalePercent: 100,
  colorVisionMode: 'normal',
};

/**
 * Parses Hex color string to RGB tuple
 */
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

/**
 * Calculates sRGB relative luminance per WCAG 2.2 formula
 */
function getRelativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculates exact WCAG 2.2 contrast ratio between two hex colors (ORR-ACC-001, ORR-UIX-007)
 * Returns ratio (e.g. 7.5:1) and compliance verdicts (P-15: AA >= 4.5, AA Large >= 3.0, AAA >= 7.0).
 */
export function computeWcagContrastRatio(
  foregroundHex: string,
  backgroundHex: string
): {
  ratio: number;
  passesAA: boolean;
  passesAALarge: boolean;
  passesAAA: boolean;
} {
  const lum1 = getRelativeLuminance(hexToRgb(foregroundHex));
  const lum2 = getRelativeLuminance(hexToRgb(backgroundHex));

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  const ratio = parseFloat(((lighter + 0.05) / (darker + 0.05)).toFixed(2));

  return {
    ratio,
    passesAA: ratio >= 4.5,
    passesAALarge: ratio >= 3.0,
    passesAAA: ratio >= 7.0,
  };
}

/**
 * Computes accessible typography styles for Dyslexia-friendly mode (ORR-ACC-003)
 */
export function getDyslexiaStyles(baseFontSize: number, isDyslexic: boolean) {
  if (!isDyslexic) {
    return {
      fontSize: baseFontSize,
      letterSpacing: 0,
      lineHeight: Math.round(baseFontSize * 1.35),
    };
  }

  return {
    fontSize: Math.round(baseFontSize * 1.08),
    letterSpacing: 1.2,
    lineHeight: Math.round(baseFontSize * 1.65),
    fontWeight: '600' as const,
  };
}

/**
 * Ensures meaning is NEVER conveyed by color alone:
 * Generates triple feedback (Symbol/Icon + Label + Color) (ORR-ACC-006, ORR-UIX-018).
 */
export function resolveNonColorStatusIndicator(
  state: 'correct' | 'incorrect' | 'waiting' | 'review_due'
): {
  icon: string;
  label: string;
  color: string;
  contrastSafeText: string;
} {
  switch (state) {
    case 'correct':
      return {
        icon: '✓',
        label: 'Correct',
        color: '#286B3E',
        contrastSafeText: 'Correct Answer (Passed)',
      };
    case 'incorrect':
      return {
        icon: '✗',
        label: 'Incorrect',
        color: '#A2292E',
        contrastSafeText: 'Needs Practice (Review required)',
      };
    case 'review_due':
      return {
        icon: '⏰',
        label: 'Review Due',
        color: '#9E6700',
        contrastSafeText: 'Due for Spaced Review',
      };
    default:
      return {
        icon: '●',
        label: 'Pending',
        color: '#1B1536',
        contrastSafeText: 'Ready to check',
      };
  }
}

/**
 * Standardized Screen Reader Accessibility Props Generator (ORR-ACC-002)
 */
export function buildAccessibleControlProps(params: {
  label: string;
  role: 'button' | 'header' | 'link' | 'image' | 'text' | 'checkbox';
  hint?: string;
  disabled?: boolean;
  selected?: boolean;
}) {
  return {
    accessible: true,
    accessibilityLabel: params.label,
    accessibilityRole: params.role,
    accessibilityHint: params.hint,
    accessibilityState: {
      disabled: !!params.disabled,
      selected: !!params.selected,
    },
  };
}

/**
 * Computes font scaling capped up to 200% without layout disruption (ORR-ACC-007)
 */
export function applyTextScale(baseSize: number, scalePercent: number): number {
  const clampedScale = Math.min(200, Math.max(100, scalePercent)) / 100;
  return Math.round(baseSize * clampedScale);
}
