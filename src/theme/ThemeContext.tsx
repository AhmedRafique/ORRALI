import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import {
  AppearancePreference,
  DesignTokens,
  ThemeContextValue,
  ThemeId,
  ThemeMode,
  ThemePalette,
} from './types';
import { resolveThemePalette, THEMES } from './palettes';
import { TOKENS } from './tokens';
import {
  loadAppearancePreference,
  loadThemeId,
  saveAppearancePreference,
  saveThemeId,
  saveThemeMode,
} from '../store';

const DEFAULT_THEME_ID: ThemeId = 'signature';
const DEFAULT_PALETTE = THEMES.signature.light;

export const ThemeContext = createContext<ThemeContextValue>({
  themeId: DEFAULT_THEME_ID,
  themeMode: 'light',
  appearance: 'system',
  palette: DEFAULT_PALETTE,
  tokens: TOKENS,
  isDark: false,
  setThemeId: async () => {},
  setAppearance: async () => {},
  toggleMode: async () => {},
});

export interface ThemeProviderProps {
  children: React.ReactNode;
  initialThemeId?: ThemeId;
  initialAppearance?: AppearancePreference;
}

export function ThemeProvider({
  children,
  initialThemeId,
  initialAppearance,
}: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [themeId, setThemeIdState] = useState<ThemeId>(initialThemeId ?? DEFAULT_THEME_ID);
  const [appearance, setAppearanceState] = useState<AppearancePreference>(
    initialAppearance ?? 'system',
  );

  // Restore stored preferences on initial mount only if not provided as props
  useEffect(() => {
    if (initialThemeId !== undefined && initialAppearance !== undefined) {
      return;
    }
    let active = true;
    Promise.all([
      initialThemeId ? Promise.resolve(initialThemeId) : loadThemeId(),
      initialAppearance ? Promise.resolve(initialAppearance) : loadAppearancePreference(),
    ]).then(([savedId, savedPref]) => {
      if (!active) return;
      if (
        savedId === 'signature' ||
        savedId === 'lavender' ||
        savedId === 'ocean' ||
        savedId === 'sage' ||
        savedId === 'rose' ||
        savedId === 'golden' ||
        savedId === 'midnight'
      ) {
        setThemeIdState(savedId);
      }
      if (savedPref === 'light' || savedPref === 'dark' || savedPref === 'system') {
        setAppearanceState(savedPref);
      }
    });
    return () => {
      active = false;
    };
  }, [initialThemeId, initialAppearance]);

  // Compute active themeMode ('light' | 'dark')
  const themeMode: ThemeMode = useMemo(() => {
    if (appearance === 'dark') return 'dark';
    if (appearance === 'light') return 'light';
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }, [appearance, systemColorScheme]);

  const palette: ThemePalette = useMemo(
    () => resolveThemePalette(themeId, themeMode),
    [themeId, themeMode],
  );

  const setThemeId = useCallback(async (id: ThemeId) => {
    setThemeIdState(id);
    await saveThemeId(id);
  }, []);

  const setAppearance = useCallback(async (pref: AppearancePreference) => {
    setAppearanceState(pref);
    await saveAppearancePreference(pref);
    if (pref === 'light' || pref === 'dark') {
      await saveThemeMode(pref);
    }
  }, []);

  const toggleMode = useCallback(async () => {
    const nextMode: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setAppearanceState(nextMode);
    await saveAppearancePreference(nextMode);
    await saveThemeMode(nextMode);
  }, [themeMode]);

  const value: ThemeContextValue = useMemo(
    () => ({
      themeId,
      themeMode,
      appearance,
      palette,
      tokens: TOKENS,
      isDark: themeMode === 'dark',
      setThemeId,
      setAppearance,
      toggleMode,
    }),
    [themeId, themeMode, appearance, palette, setThemeId, setAppearance, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
