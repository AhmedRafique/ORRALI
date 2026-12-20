import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Progress } from '../types';
import { emptyProgress } from '../streak';
import { completeL0Lesson } from '../screens/level0/progress';

describe('R1: Level 0 XP Farming Prevention (Idempotent Awarding)', () => {
  it('reproduces the bug when unshielded: repeated additions inflate XP', () => {
    let buggyP: Progress = emptyProgress();
    const initialXp = buggyP.xp;

    // Simulate old buggy logic without completion check
    for (let i = 0; i < 5; i++) {
      buggyP = {
        ...buggyP,
        xp: buggyP.xp + 15,
        dailyXp: (buggyP.dailyXp || 0) + 15,
        completed: { ...buggyP.completed, l0_alphabet: true },
      };
    }

    assert.equal(buggyP.xp, initialXp + 75, 'Buggy behavior allows XP inflation to 75 XP');
  });

  it('guarantees idempotent Level 0 completion: awards XP exactly once across 5 repeated taps', () => {
    let p: Progress = emptyProgress();
    const initialXp = p.xp;
    let totalAwarded = 0;

    for (let i = 0; i < 5; i++) {
      const res = completeL0Lesson(p, 'l0_alphabet', 15);
      p = res.progress;
      totalAwarded += res.awardedXp;
    }

    assert.equal(totalAwarded, 15, 'Total awarded XP across 5 calls must be exactly 15, not 75');
    assert.equal(p.xp, initialXp + 15, 'Progress XP must increase only once');
    assert.equal(p.completed['l0_alphabet'], true);

    // 6th call should also award 0
    const sixth = completeL0Lesson(p, 'l0_alphabet', 15);
    assert.equal(sixth.awardedXp, 0);
    assert.equal(sixth.progress.xp, p.xp);
  });
});
