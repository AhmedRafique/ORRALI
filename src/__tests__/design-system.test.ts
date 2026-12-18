import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SPACING,
  TYPOGRAPHY,
  RADIUS,
  SHADOWS,
  LIGHT_THEME,
  DARK_THEME,
  getThemeColors,
} from '../theme';

describe('Design System Tokens & Visual Hierarchy (BUG-001 / OWN-01 TDD)', () => {
  it('enforces 8pt/4pt mathematical spacing scale to prevent crammed layouts', () => {
    assert.equal(SPACING.xs, 4);
    assert.equal(SPACING.sm, 8);
    assert.equal(SPACING.md, 12);
    assert.equal(SPACING.lg, 16);
    assert.equal(SPACING.xl, 20);
    assert.equal(SPACING.xxl, 24);
    assert.equal(SPACING.xxxl, 32);
    assert.equal(SPACING.hero, 40);
  });

  it('guarantees accessible typography scale with no micro-fonts below 12px', () => {
    // Assert all typographic styles meet accessibility thresholds
    assert.ok(TYPOGRAPHY.caption.fontSize >= 12, 'Caption must be at least 12px');
    assert.ok(TYPOGRAPHY.body.fontSize >= 14, 'Body text must be at least 14px');
    assert.ok(TYPOGRAPHY.title.fontSize >= 16, 'Title text must be at least 16px');
    assert.ok(TYPOGRAPHY.h2.fontSize >= 18, 'H2 text must be at least 18px');
    assert.ok(TYPOGRAPHY.h1.fontSize >= 22, 'H1 text must be at least 22px');
    assert.ok(TYPOGRAPHY.display.fontSize >= 28, 'Display text must be at least 28px');

    // Check proportional line heights
    assert.ok(TYPOGRAPHY.body.lineHeight > TYPOGRAPHY.body.fontSize);
    assert.ok(TYPOGRAPHY.title.lineHeight > TYPOGRAPHY.title.fontSize);
  });

  it('provides consistent component radius tokens', () => {
    assert.equal(RADIUS.sm, 8);
    assert.equal(RADIUS.md, 12);
    assert.equal(RADIUS.lg, 16);
    assert.equal(RADIUS.xl, 20);
    assert.equal(RADIUS.pill, 999);
  });

  it('provides subtle and card elevation shadow definitions', () => {
    assert.ok(SHADOWS.card.shadowOpacity > 0);
    assert.ok(SHADOWS.card.elevation >= 2);
    assert.ok(SHADOWS.floating.elevation >= 4);
  });
});
