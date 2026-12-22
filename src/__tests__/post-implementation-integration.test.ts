import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import {
  THEMES,
  THEME_METADATA,
  resolveThemePalette,
  ThemeId,
  ThemeMode,
} from '../theme';
import { resolveQuestionCompanionTheme } from '../personas/companionIllustrations';
import { CURATED_MASCOTS } from '../personas/curatedMascots';
import { resolveAnimationDuration, resolveSpringConfig } from '../animation/types';

describe('Post-Implementation Integration & Regression Gate (TDD)', () => {
  it('app.json declares automatic userInterfaceStyle for dynamic system appearance', () => {
    const appJsonPath = path.resolve(__dirname, '../../app.json');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));
    assert.equal(
      appJson.expo.userInterfaceStyle,
      'automatic',
      'userInterfaceStyle must be "automatic" to support system dark mode',
    );
    assert.equal(appJson.expo.version, '0.0.2');
    assert.equal(appJson.expo.android.versionCode, 33);
  });

  it('guarantees complete semantic color tokens and legacy mappings across all 7 themes and both modes', () => {
    const themeIds: ThemeId[] = [
      'signature',
      'lavender',
      'ocean',
      'sage',
      'rose',
      'golden',
      'midnight',
    ];
    const modes: ThemeMode[] = ['light', 'dark'];

    for (const id of themeIds) {
      for (const mode of modes) {
        const palette = resolveThemePalette(id, mode);
        assert.ok(palette.card, `${id} ${mode} must define card color`);
        assert.ok(palette.border, `${id} ${mode} must define border color`);
        assert.ok(palette.textPrimary, `${id} ${mode} must define textPrimary`);
        assert.ok(palette.textSecondary, `${id} ${mode} must define textSecondary`);
        assert.ok(palette.primary, `${id} ${mode} must define primary`);
        assert.ok(palette.background, `${id} ${mode} must define background`);
        assert.ok(palette.progressTrack, `${id} ${mode} must define progressTrack`);
        assert.ok(palette.progressFill, `${id} ${mode} must define progressFill`);

        // Legacy compatibility properties must also be mapped to palette values
        assert.ok(palette.midnight);
        assert.ok(palette.white);
        assert.ok(palette.line);
        assert.ok(palette.ink);
        assert.ok(palette.muted);
        assert.ok(palette.gold);
      }
    }
  });

  it('resolves every curated companion explicitly without silent cross-language reversion', () => {
    const testCases: { id: string; expectedName: string; course: 'fr' | 'de' | 'es' | 'en' }[] = [
      { id: 'claire', expectedName: 'Claire', course: 'fr' },
      { id: 'antoine', expectedName: 'Antoine', course: 'fr' },
      { id: 'pierre', expectedName: 'Pierre', course: 'fr' },
      { id: 'hans', expectedName: 'Hans', course: 'de' },
      { id: 'julia', expectedName: 'Julia', course: 'de' },
      { id: 'mateo', expectedName: 'Mateo', course: 'es' },
      { id: 'sofia', expectedName: 'Sofia', course: 'es' },
      { id: 'adam', expectedName: 'Adam', course: 'en' },
      { id: 'nora', expectedName: 'Nora', course: 'en' },
    ];

    for (const tc of testCases) {
      // Test when in matching course
      const nativeTheme = resolveQuestionCompanionTheme({
        courseCode: tc.course,
        exerciseKind: 'choice',
        state: 'waiting',
        preferredMascotId: tc.id,
      });
      assert.equal(nativeTheme.characterId, tc.id);
      assert.equal(nativeTheme.name, tc.expectedName);

      // Test cross-course accompaniment:
      // Companion selection MUST be respected and not silently discarded!
      const crossTheme = resolveQuestionCompanionTheme({
        courseCode: 'fr',
        exerciseKind: 'listen',
        state: 'correct',
        preferredMascotId: tc.id,
      });
      assert.equal(
        crossTheme.characterId,
        tc.id,
        `Companion ${tc.id} must accompany user in French without silent reversion`,
      );
      assert.equal(crossTheme.pose, 'celebrating');
    }
  });

  it('enforces reduced motion rules by collapsing animation duration and damping springs', () => {
    assert.equal(resolveAnimationDuration(300, true), 0);
    assert.equal(resolveAnimationDuration(150, true), 0);
    assert.equal(resolveAnimationDuration(250, false), 250);

    const reducedSpring = resolveSpringConfig('snappy', true);
    assert.ok(reducedSpring.tension >= 500);
    assert.ok(reducedSpring.friction >= 50);
  });

  it('contains complete bilingual metadata for all 7 themes and all 9 companions', () => {
    assert.equal(Object.keys(THEME_METADATA).length, 7);
    assert.equal(CURATED_MASCOTS.length, 9);
    for (const [id, meta] of Object.entries(THEME_METADATA)) {
      assert.ok(meta.name, `Theme ${id} missing English name`);
      assert.ok(meta.nameAr, `Theme ${id} missing Arabic name`);
      assert.ok(meta.tagline, `Theme ${id} missing English tagline`);
      assert.ok(meta.taglineAr, `Theme ${id} missing Arabic tagline`);
    }
    for (const mascot of CURATED_MASCOTS) {
      assert.ok(mascot.id);
      assert.ok(mascot.name);
      assert.ok(mascot.role);
      assert.ok(mascot.avatar);
      assert.ok(mascot.description);
    }
  });

  it('guarantees key screen files have eliminated module-level static LIGHT_THEME constants', () => {
    const screens = [
      'HomeScreen.tsx',
      'PracticeScreen.tsx',
      'ProgressScreen.tsx',
      'ProfileScreen.tsx',
      'LessonScreen.tsx',
      'verticalSlice/FrenchUnit1VerticalSliceScreen.tsx',
    ];

    for (const file of screens) {
      const fullPath = path.resolve(__dirname, `../screens/${file}`);
      const content = fs.readFileSync(fullPath, 'utf-8');
      assert.ok(
        !content.includes('const C = LIGHT_THEME;'),
        `${file} must not retain module-level "const C = LIGHT_THEME;"`,
      );
      assert.ok(
        content.includes('createStyles'),
        `${file} must use dynamic createStyles(palette) pattern`,
      );
    }
  });
});
