import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveRtlLayout } from '../i18n/useRtl';

describe('R5: Real RTL Layout & Bidirectional Support for Arabic Mode', () => {
  it('correctly configures RTL properties when instructionLang is "ar"', () => {
    const layout = resolveRtlLayout('ar');
    assert.equal(layout.isRtl, true);
    assert.equal(layout.direction, 'rtl');
    assert.equal(layout.writingDirection, 'rtl');
    assert.equal(layout.textAlign, 'right');
    assert.equal(layout.flexDirection, 'row-reverse');
    assert.equal(layout.chevronForward, '‹');
    assert.equal(layout.chevronBack, '›');
    assert.deepEqual(layout.rowStyle, { flexDirection: 'row-reverse' });
    assert.deepEqual(layout.textStyle, { textAlign: 'right', writingDirection: 'rtl' });
  });

  it('correctly configures LTR properties when instructionLang is "en"', () => {
    const layout = resolveRtlLayout('en');
    assert.equal(layout.isRtl, false);
    assert.equal(layout.direction, 'ltr');
    assert.equal(layout.writingDirection, 'ltr');
    assert.equal(layout.textAlign, 'left');
    assert.equal(layout.flexDirection, 'row');
    assert.equal(layout.chevronForward, '›');
    assert.equal(layout.chevronBack, '‹');
    assert.deepEqual(layout.rowStyle, { flexDirection: 'row' });
    assert.deepEqual(layout.textStyle, { textAlign: 'left', writingDirection: 'ltr' });
  });

  it('defaults cleanly to LTR when no language is specified', () => {
    const layout = resolveRtlLayout(undefined);
    assert.equal(layout.isRtl, false);
    assert.equal(layout.direction, 'ltr');
  });
});
