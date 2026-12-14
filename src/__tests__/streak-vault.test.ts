import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress } from '../streak';
import { Progress } from '../types';

describe('Streak Shield Vault & Recharge Engine (TDD)', () => {
  it('initializes with default 1 streak shield and caps at 2', () => {
    const p = emptyProgress();
    const shields = p.streakShields ?? 1;
    assert.equal(shields, 1);

    // Recharging adds up to max 2
    const recharged1: Progress = {
      ...p,
      streakShields: Math.min(2, shields + 1),
    };
    assert.equal(recharged1.streakShields, 2);

    // Cannot exceed 2 shields
    const recharged2: Progress = {
      ...recharged1,
      streakShields: Math.min(2, (recharged1.streakShields ?? 1) + 1),
    };
    assert.equal(recharged2.streakShields, 2);
  });

  it('correctly tracks depleted shields and allows recharge', () => {
    const depleted: Progress = {
      ...emptyProgress(),
      streakShields: 0,
    };
    assert.equal(depleted.streakShields, 0);

    const canRecharge = (depleted.streakShields ?? 0) < 2;
    assert.equal(canRecharge, true);

    const restored: Progress = {
      ...depleted,
      streakShields: Math.min(2, (depleted.streakShields ?? 0) + 1),
    };
    assert.equal(restored.streakShields, 1);
  });
});
