import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FRENCH_UNIT1_ITEMS } from '../verticalSlice/frenchUnit1';

describe('French Unit 1 vertical slice content', () => {
  it('contains a small human-reviewable set with English and Arabic instruction text', () => {
    assert.equal(FRENCH_UNIT1_ITEMS.length, 6);
    for (const item of FRENCH_UNIT1_ITEMS) {
      assert.ok(item.target.trim());
      assert.ok(item.en.trim());
      assert.ok(item.ar.trim());
    }
  });

  it('uses unique identifiers', () => {
    assert.equal(new Set(FRENCH_UNIT1_ITEMS.map((item) => item.id)).size, FRENCH_UNIT1_ITEMS.length);
  });
});
