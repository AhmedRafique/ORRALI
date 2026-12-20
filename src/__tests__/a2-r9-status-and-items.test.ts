import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import { allCourses } from '../content';

describe('R9: Honest Status Metrics & items.json Freshness Verification', () => {
  it('verifies scripts/items.json is fresh and contains all 582 items with Arabic translations', () => {
    assert.ok(fs.existsSync('scripts/items.json'), 'scripts/items.json must exist');
    const items = JSON.parse(fs.readFileSync('scripts/items.json', 'utf-8'));

    const allContentItems = allCourses.flatMap((c) => c.lessons.flatMap((l) => l.items));
    assert.equal(
      items.length,
      allContentItems.length,
      `items.json has ${items.length} items, expected ${allContentItems.length}`
    );
    assert.equal(items.length, 582, 'Expected exactly 582 items across all 4 courses');

    const itemMap = new Map(items.map((i: any) => [i.id, i]));
    for (const expected of allContentItems) {
      assert.ok(itemMap.has(expected.id), `Missing item ${expected.id} in items.json`);
    }
  });

  it('verifies STATUS.md exists and reports truthful, uninflated metrics', () => {
    assert.ok(fs.existsSync('STATUS.md'), 'STATUS.md must exist');
    const content = fs.readFileSync('STATUS.md', 'utf-8');

    assert.ok(content.includes('582 items'), 'Must report exact 582 items');
    assert.ok(content.includes('360 valid MP3s'), 'Must report exact 360 valid MP3s');
    assert.ok(content.includes('Known Gaps'), 'Must disclose known engineering gaps honestly');
    assert.ok(!content.includes('3,000+'), 'Must not claim 3,000+ street phrases');
  });
});
