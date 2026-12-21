export type ThemeMode = 'light' | 'dark';
export type AppearancePreference = 'light' | 'dark' | 'system';

export type ThemeId =
  | 'signature'
  | 'lavender'
  | 'ocean'
  | 'sage'
  | 'rose'
  | 'golden'
  | 'midnight';

export interface ThemeMetadata {
  id: ThemeId;
  name: string;
  nameAr: string;
  tagline: string;
  taglineAr: string;
  swatch: [string, string, string, string]; // 4 accent swatches
}

export interface SemanticColorTokens {
  // Core Actions
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;

  // Surfaces & Backgrounds
  background: string;
  surface: string;
  elevatedSurface: string;
  card: string;

  // Lines & Structural
  border: string;
  divider: string;

  // Typography
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;

  // Semantic Feedback
  success: string;
  warning: string;
  error: string;
  information: string;
  focus: string;
  overlay: string;

  // Progress
  progressTrack: string;
  progressFill: string;
}

export interface ThemePalette extends SemanticColorTokens {
  isDark: boolean;

  // Legacy & Brand Named Palette Compatibility
  midnight: string;
  purple: string;
  gold: string;
  ivory: string;
  ink: string;
  muted: string;
  line: string;
  white: string;
  lilac: string;
  green: string;
  red: string;
  amber: string;
}

export interface DesignTokens {
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
    hero: number;
  };
  typography: {
    display: { fontSize: number; lineHeight: number; fontWeight: '900'; letterSpacing: number };
    h1: { fontSize: number; lineHeight: number; fontWeight: '800'; letterSpacing: number };
    h2: { fontSize: number; lineHeight: number; fontWeight: '800'; letterSpacing: number };
    title: { fontSize: number; lineHeight: number; fontWeight: '700' };
    body: { fontSize: number; lineHeight: number; fontWeight: '500' };
    caption: { fontSize: number; lineHeight: number; fontWeight: '600'; letterSpacing: number };
    eyebrow: { fontSize: number; lineHeight: number; fontWeight: '800'; letterSpacing: number; textTransform: 'uppercase' };
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    pill: number;
  };
  shadows: {
    subtle: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
    card: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
    floating: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
  };
}

export interface ThemeContextValue {
  themeId: ThemeId;
  themeMode: ThemeMode;
  appearance: AppearancePreference;
  palette: ThemePalette;
  tokens: DesignTokens;
  isDark: boolean;
  setThemeId: (id: ThemeId) => Promise<void>;
  setAppearance: (pref: AppearancePreference) => Promise<void>;
  toggleMode: () => Promise<void>;
}
