import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getWeeklyQuests } from '../quests';

describe('Weekly Cultural Quests Engine (TDD)', () => {
  it('generates 3 structured weekly quests with rewards', () => {
    const quests = getWeeklyQuests('2026-W47', {}, {});

    assert.equal(quests.length, 3);
    const types = quests.map((q) => q.type);
    assert.ok(types.includes('accuracy'));
    assert.ok(types.includes('immersion'));
    assert.ok(types.includes('consistency'));

    for (const q of quests) {
      assert.ok(q.id.includes('2026-W47'));
      assert.ok(q.title.length > 5);
      assert.ok(q.description.length > 15);
      assert.ok(q.targetCount > 0);
      assert.equal(q.completed, false);
      assert.equal(q.claimed, false);
    }
  });

  it('correctly assesses completion and claimed state', () => {
    const weekKey = '2026-W47';
    const progressState = {
      [`${weekKey}_accuracy`]: 3,
      [`${weekKey}_immersion`]: 1,
    };
    const claimedState = {
      [`${weekKey}_accuracy`]: true,
    };

    const quests = getWeeklyQuests(weekKey, progressState, claimedState);

    const accuracyQuest = quests.find((q) => q.type === 'accuracy')!;
    assert.equal(accuracyQuest.currentCount, 3);
    assert.equal(accuracyQuest.completed, true);
    assert.equal(accuracyQuest.claimed, true);

    const immersionQuest = quests.find((q) => q.type === 'immersion')!;
    assert.equal(immersionQuest.currentCount, 1);
    assert.equal(immersionQuest.completed, false);
    assert.equal(immersionQuest.claimed, false);
  });
});
