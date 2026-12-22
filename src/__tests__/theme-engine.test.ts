import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  THEMES,
  THEME_METADATA,
  resolveThemePalette,
  ThemeId,
  ThemeMode,
  ThemePalette,
} from '../theme';

describe('Global Theme Engine & Semantic Tokens (TDD)', () => {
  const THEME_IDS: ThemeId[] = [
    'signature',
    'lavender',
    'ocean',
    'sage',
    'rose',
    'golden',
    'midnight',
  ];

  it('implements all 7 mandated curated themes with metadata', () => {
    assert.equal(THEME_IDS.length, 7);
    for (const id of THEME_IDS) {
      assert.ok(THEME_METADATA[id], `Missing metadata for ${id}`);
      assert.ok(THEME_METADATA[id].name.length > 0);
      assert.ok(THEME_METADATA[id].nameAr.length > 0);
      assert.equal(THEME_METADATA[id].swatch.length, 4);
      assert.ok(THEMES[id], `Missing theme palette group for ${id}`);
    }
  });

  it('guarantees both Light and Dark palettes for every theme', () => {
    for (const id of THEME_IDS) {
      const light = THEMES[id].light;
      const dark = THEMES[id].dark;

      assert.equal(light.isDark, false, `${id} light must have isDark=false`);
      assert.equal(dark.isDark, true, `${id} dark must have isDark=true`);
      assert.notEqual(light.background, dark.background, `${id} light & dark must have distinct backgrounds`);
      assert.notEqual(light.textPrimary, dark.textPrimary, `${id} light & dark must have distinct text colors`);
    }
  });

  it('ensures all semantic color tokens are defined and non-empty for every theme palette', () => {
    const modes: ThemeMode[] = ['light', 'dark'];
    const requiredSemanticKeys: (keyof ThemePalette)[] = [
      'primary',
      'primaryForeground',
      'secondary',
      'secondaryForeground',
      'background',
      'surface',
      'elevatedSurface',
      'card',
      'border',
      'divider',
      'textPrimary',
      'textSecondary',
      'textDisabled',
      'success',
      'warning',
      'error',
      'information',
      'focus',
      'overlay',
      'progressTrack',
      'progressFill',
    ];

    for (const id of THEME_IDS) {
      for (const mode of modes) {
        const palette = resolveThemePalette(id, mode);
        for (const key of requiredSemanticKeys) {
          const val = palette[key];
          assert.ok(
            typeof val === 'string' && val.length > 0,
            `Theme ${id} (${mode}) missing valid string for semantic token: ${key}`,
          );
        }
      }
    }
  });

  it('verifies contrast matrix across all 7 themes in both light and dark modes', () => {
    const modes: ThemeMode[] = ['light', 'dark'];
    for (const id of THEME_IDS) {
      for (const mode of modes) {
        const palette = resolveThemePalette(id, mode);
        // Primary text must not match background
        assert.notEqual(
          palette.textPrimary.toLowerCase(),
          palette.background.toLowerCase(),
          `Theme ${id} ${mode}: textPrimary must differ from background`,
        );
        // Primary foreground must not match primary
        assert.notEqual(
          palette.primaryForeground.toLowerCase(),
          palette.primary.toLowerCase(),
          `Theme ${id} ${mode}: primaryForeground must differ from primary`,
        );
        // Card must differ from border
        assert.notEqual(
          palette.card.toLowerCase(),
          palette.border.toLowerCase(),
          `Theme ${id} ${mode}: card must differ from border`,
        );
      }
    }
  });

  it('resolves fallback safely when given unknown theme or mode', () => {
    const fallback = resolveThemePalette('unknown' as any, 'light');
    assert.ok(fallback);
    assert.equal(fallback.primary, THEMES.signature.light.primary);
  });
});
