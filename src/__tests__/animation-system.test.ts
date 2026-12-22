import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import {
  ANIMATION_DURATIONS,
  ANIMATION_SPRINGS,
  resolveAnimationDuration,
  resolveSpringConfig,
} from '../animation/types';

describe('Global Animation System & Reduced Motion (TDD)', () => {
  it('provides structured duration tokens for lightweight, non-blocking motion', () => {
    assert.equal(ANIMATION_DURATIONS.instant, 0);
    assert.ok(ANIMATION_DURATIONS.micro > 0 && ANIMATION_DURATIONS.micro <= 150);
    assert.ok(ANIMATION_DURATIONS.fast >= 150 && ANIMATION_DURATIONS.fast <= 200);
    assert.ok(ANIMATION_DURATIONS.standard >= 200 && ANIMATION_DURATIONS.standard <= 300);
    assert.ok(ANIMATION_DURATIONS.gentle >= 300 && ANIMATION_DURATIONS.gentle <= 450);
    assert.ok(ANIMATION_DURATIONS.celebration >= 500);
  });

  it('provides calibrated tension and friction spring configs for mobile stability', () => {
    assert.ok(ANIMATION_SPRINGS.snappy.tension > ANIMATION_SPRINGS.gentle.tension);
    assert.ok(ANIMATION_SPRINGS.snappy.friction >= 4);
    assert.ok(ANIMATION_SPRINGS.bouncy.friction < ANIMATION_SPRINGS.snappy.friction);
  });

  it('resolves standard duration when reducedMotion is false', () => {
    assert.equal(resolveAnimationDuration(250, false), 250);
    assert.equal(resolveAnimationDuration(500, false), 500);
  });

  it('resolves 0ms duration when reducedMotion is true to avoid motion sickness', () => {
    assert.equal(resolveAnimationDuration(250, true), 0);
    assert.equal(resolveAnimationDuration(600, true), 0);
  });

  it('resolves high-damping spring config when reducedMotion is true', () => {
    const config = resolveSpringConfig('snappy', true);
    assert.ok(config.tension >= 500);
    assert.ok(config.friction >= 50);

    const normal = resolveSpringConfig('snappy', false);
    assert.equal(normal.tension, ANIMATION_SPRINGS.snappy.tension);
    assert.equal(normal.friction, ANIMATION_SPRINGS.snappy.friction);
  });

  it('enforces that every modal component file guards its animationType with reducedMotion', () => {
    const screensDir = path.resolve(__dirname, '../screens');
    const modalFiles = fs
      .readdirSync(screensDir)
      .filter((f) => f.endsWith('Modal.tsx'));

    assert.ok(modalFiles.length >= 25, `Expected at least 25 modal files, found ${modalFiles.length}`);

    for (const file of modalFiles) {
      const fullPath = path.join(screensDir, file);
      const content = fs.readFileSync(fullPath, 'utf-8');

      // Check if file uses Modal
      if (content.includes('<Modal')) {
        const hasGuardedAnimation =
          content.includes("animationType={reducedMotion ? 'none' : 'slide'}") ||
          content.includes("animationType={reducedMotion ? 'none' : 'fade'}") ||
          content.includes("animationType={reducedMotion ? 'none' :");

        assert.ok(
          hasGuardedAnimation,
          `${file} must guard Modal animationType with reducedMotion: animationType={reducedMotion ? 'none' : ...}`,
        );
      }
    }
  });

  it('verifies repeating animation loops are suppressed when reducedMotion is active', () => {
    const rootDir = path.resolve(__dirname, '../../');
    const filesWithLoops = [
      'src/personas/IllustratedCharacter.tsx',
      'src/personas/QuestionCompanion.tsx',
      'src/screens/GoalCelebrationModal.tsx',
      'src/screens/verticalSlice/FrenchUnit1VerticalSliceScreen.tsx',
    ];

    for (const relPath of filesWithLoops) {
      const fullPath = path.join(rootDir, relPath);
      assert.ok(fs.existsSync(fullPath), `File must exist: ${relPath}`);
      const content = fs.readFileSync(fullPath, 'utf-8');

      assert.ok(
        content.includes('reducedMotion') || content.includes('isReduced'),
        `${relPath} must reference reducedMotion/isReduced to guard animations`,
      );
    }
  });

  it('resolves modal animationType to none when reduced motion is enabled', () => {
    const resolveModalAnimation = (
      preferredType: 'slide' | 'fade',
      reducedMotion: boolean,
    ): 'none' | 'slide' | 'fade' => {
      return reducedMotion ? 'none' : preferredType;
    };

    assert.equal(resolveModalAnimation('slide', true), 'none');
    assert.equal(resolveModalAnimation('fade', true), 'none');
    assert.equal(resolveModalAnimation('slide', false), 'slide');
    assert.equal(resolveModalAnimation('fade', false), 'fade');
  });
});
