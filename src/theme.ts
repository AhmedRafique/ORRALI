import { ThemeId, ThemeMode, ThemePalette } from './theme/types';
import { THEMES, resolveThemePalette } from './theme/palettes';
import { SPACING, TYPOGRAPHY, RADIUS, SHADOWS, TOKENS } from './theme/tokens';

export * from './theme/types';
export * from './theme/tokens';
export * from './theme/palettes';

export const LIGHT_THEME: ThemePalette = THEMES.signature.light;
export const DARK_THEME: ThemePalette = THEMES.signature.dark;

export function getThemeColors(mode: ThemeMode, themeId: ThemeId = 'signature'): ThemePalette {
  return resolveThemePalette(themeId, mode);
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
