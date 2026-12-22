import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES } from '../theme/palettes';
import { ThemeId, ThemeMode } from '../theme/types';
import { resolveRtlLayout } from '../i18n/useRtl';
import { resolveAnimationDuration, resolveSpringConfig } from '../animation/types';
import { computeWcagContrastRatio } from '../accessibility';

describe('Global Visual Verification Matrix & Multi-Theme Parity (TDD)', () => {
  const THEME_IDS: ThemeId[] = [
    'signature',
    'lavender',
    'ocean',
    'sage',
    'rose',
    'golden',
    'midnight',
  ];

  const MODES: ThemeMode[] = ['light', 'dark'];

  it('verifies contrast matrix across all 7 themes in both light and dark modes meets WCAG AA standards', () => {
    const contrastEvidence: {
      theme: ThemeId;
      mode: ThemeMode;
      textOnBg: number;
      textOnCard: number;
      primaryOnBg: number;
    }[] = [];

    for (const themeId of THEME_IDS) {
      for (const mode of MODES) {
        const p = THEMES[themeId][mode];

        const textOnBg = computeWcagContrastRatio(p.textPrimary, p.background).ratio;
        const textOnCard = computeWcagContrastRatio(p.textPrimary, p.card).ratio;
        const primaryOnBg = computeWcagContrastRatio(p.primary, p.background).ratio;

        contrastEvidence.push({
          theme: themeId,
          mode,
          textOnBg,
          textOnCard,
          primaryOnBg,
        });

        // WCAG AA for normal text requires at least 4.5:1 (or 3.0:1 for large/bold text)
        assert.ok(
          textOnBg >= 4.5,
          `Contrast violation in ${themeId}.${mode}: textPrimary (${p.textPrimary}) on background (${p.background}) is ${textOnBg.toFixed(2)}:1 (< 4.5:1)`,
        );

        assert.ok(
          textOnCard >= 4.5,
          `Contrast violation in ${themeId}.${mode}: textPrimary (${p.textPrimary}) on card (${p.card}) is ${textOnCard.toFixed(2)}:1 (< 4.5:1)`,
        );
      }
    }

    assert.equal(contrastEvidence.length, 14, 'Expected 14 theme-mode configurations (7 themes x 2 modes)');
  });

  it('verifies visual layout matrix for Arabic RTL and English LTR across screens', () => {
    // 1. English LTR verification
    const enLayout = resolveRtlLayout('en');
    assert.equal(enLayout.isRtl, false);
    assert.equal(enLayout.direction, 'ltr');
    assert.equal(enLayout.writingDirection, 'ltr');
    assert.equal(enLayout.textAlign, 'left');
    assert.equal(enLayout.flexDirection, 'row');
    assert.equal(enLayout.chevronForward, '›');
    assert.equal(enLayout.chevronBack, '‹');

    // 2. Arabic RTL verification
    const arLayout = resolveRtlLayout('ar');
    assert.equal(arLayout.isRtl, true);
    assert.equal(arLayout.direction, 'rtl');
    assert.equal(arLayout.writingDirection, 'rtl');
    assert.equal(arLayout.textAlign, 'right');
    assert.equal(arLayout.flexDirection, 'row-reverse');
    assert.equal(arLayout.chevronForward, '‹');
    assert.equal(arLayout.chevronBack, '›');
  });

  it('verifies Reduced Motion matrix across animation durations and spring configs', () => {
    // 1. Durations
    assert.equal(resolveAnimationDuration(180, true), 0);
    assert.equal(resolveAnimationDuration(240, true), 0);
    assert.equal(resolveAnimationDuration(320, true), 0);
    assert.equal(resolveAnimationDuration(180, false), 180);
    assert.equal(resolveAnimationDuration(240, false), 240);
    assert.equal(resolveAnimationDuration(320, false), 320);

    // 2. Springs
    const dampedSnappy = resolveSpringConfig('snappy', true);
    assert.equal(dampedSnappy.tension, 1000);
    assert.equal(dampedSnappy.friction, 100);

    const normalSnappy = resolveSpringConfig('snappy', false);
    assert.ok(normalSnappy.friction < 50);
  });

  it('verifies all 14 theme-mode variants provide complete non-empty semantic tokens for core screens and modals', () => {
    const requiredSemanticKeys: (keyof typeof THEMES.signature.light)[] = [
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
      'midnight',
      'purple',
      'gold',
      'ivory',
      'ink',
      'muted',
      'line',
      'white',
      'lilac',
      'green',
      'red',
      'amber',
    ];

    for (const themeId of THEME_IDS) {
      for (const mode of MODES) {
        const palette = THEMES[themeId][mode];
        assert.equal(typeof palette.isDark, 'boolean');
        assert.equal(palette.isDark, mode === 'dark');

        for (const key of requiredSemanticKeys) {
          const val = palette[key];
          assert.ok(
            typeof val === 'string' && val.length > 0,
            `Missing or empty token "${key}" in ${themeId}.${mode}`,
          );
        }
      }
    }
  });

  it('resolves static theme-token matrix cases for representative Home, Practice, Lesson, Progress, Profile and modal names', () => {
    const matrixGrid: {
      screen: string;
      theme: ThemeId;
      mode: ThemeMode;
      resolvedBg: string;
      resolvedCard: string;
      resolvedBorder: string;
      resolvedText: string;
    }[] = [];

    const coreScreensAndModals = [
      'HomeScreen',
      'PracticeScreen',
      'LessonScreen',
      'ProgressScreen',
      'ProfileScreen',
      'AlphabetModal',
      'WritingLabModal',
      'InitialSurveyModal',
      'StreakVaultModal',
    ];

    for (const screen of coreScreensAndModals) {
      for (const themeId of THEME_IDS) {
        for (const mode of MODES) {
          const p = THEMES[themeId][mode];
          matrixGrid.push({
            screen,
            theme: themeId,
            mode,
            resolvedBg: p.background,
            resolvedCard: p.card,
            resolvedBorder: p.border,
            resolvedText: p.textPrimary,
          });

          // Text and background must never be identical
          assert.notEqual(p.textPrimary, p.background);
          assert.notEqual(p.textPrimary, p.card);
          assert.ok(p.card);
          assert.ok(p.border);
          assert.ok(p.overlay);
        }
      }
    }

    // 9 representative source names x 7 themes x 2 modes = 126 automated token-resolution cases.
    // This is not rendered-screen or physical-device evidence.
    assert.equal(matrixGrid.length, 126);
  });
});
