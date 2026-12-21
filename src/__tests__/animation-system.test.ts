import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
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
});
