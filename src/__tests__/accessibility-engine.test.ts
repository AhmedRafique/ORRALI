import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWcagContrastRatio,
  getDyslexiaStyles,
  resolveNonColorStatusIndicator,
  buildAccessibleControlProps,
  applyTextScale,
} from '../accessibility';

describe('Accessibility & WCAG 2.2 AA Engine (ORR-ACC-001 .. ORR-ACC-009, ORR-UIX-007)', () => {
  it('ORR-ACC-001, ORR-UIX-007 & P-15: validates mathematical WCAG 2.2 contrast ratios', () => {
    // High contrast dark midnight on ivory background
    const midnightOnIvory = computeWcagContrastRatio('#1B1536', '#F8F6F1');
    assert.ok(midnightOnIvory.ratio >= 10.0, 'Midnight on Ivory should exceed 10:1');
    assert.equal(midnightOnIvory.passesAA, true);
    assert.equal(midnightOnIvory.passesAAA, true);

    // Black on white
    const blackOnWhite = computeWcagContrastRatio('#000000', '#FFFFFF');
    assert.equal(blackOnWhite.ratio, 21);
    assert.equal(blackOnWhite.passesAA, true);

    // Low contrast failing combination (e.g. #AAAAAA on #FFFFFF)
    const lowContrast = computeWcagContrastRatio('#AAAAAA', '#FFFFFF');
    assert.equal(lowContrast.passesAA, false, 'Contrast below 4.5:1 must fail AA');
  });

  it('ORR-ACC-002: generates full accessibility props for screen readers (TalkBack / VoiceOver)', () => {
    const props = buildAccessibleControlProps({
      label: 'Play slow audio pronunciation',
      role: 'button',
      hint: 'Plays the target sentence at 0.75x speed',
      disabled: false,
    });

    assert.equal(props.accessible, true);
    assert.equal(props.accessibilityLabel, 'Play slow audio pronunciation');
    assert.equal(props.accessibilityRole, 'button');
    assert.equal(props.accessibilityHint, 'Plays the target sentence at 0.75x speed');
    assert.equal(props.accessibilityState.disabled, false);
  });

  it('ORR-ACC-003: dyslexia-friendly mode enhances letter spacing and line height', () => {
    const normal = getDyslexiaStyles(16, false);
    const dyslexic = getDyslexiaStyles(16, true);

    assert.equal(normal.letterSpacing, 0);
    assert.ok(dyslexic.letterSpacing >= 1.0, 'Dyslexia mode must provide increased letter spacing');
    assert.ok(dyslexic.lineHeight > normal.lineHeight, 'Dyslexia mode must provide generous line height');
  });

  it('ORR-ACC-006 & ORR-UIX-018: status is never conveyed by color alone (triple verification: symbol + text + color)', () => {
    const correctIndicator = resolveNonColorStatusIndicator('correct');
    assert.equal(correctIndicator.icon, '✓');
    assert.equal(correctIndicator.label, 'Correct');
    assert.ok(correctIndicator.contrastSafeText.length > 0);

    const errorIndicator = resolveNonColorStatusIndicator('incorrect');
    assert.equal(errorIndicator.icon, '✗');
    assert.equal(errorIndicator.label, 'Incorrect');

    const dueIndicator = resolveNonColorStatusIndicator('review_due');
    assert.ok(dueIndicator.icon.length > 0);
    assert.equal(dueIndicator.label, 'Review Due');
  });

  it('ORR-ACC-007: OS text scaling supports up to 200% safely', () => {
    const base = 16;
    assert.equal(applyTextScale(base, 100), 16);
    assert.equal(applyTextScale(base, 150), 24);
    assert.equal(applyTextScale(base, 200), 32);

    // Caps at 200% without layout-breaking runaway sizes
    assert.equal(applyTextScale(base, 250), 32);
  });
});
