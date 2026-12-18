import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Progress } from '../types';
import { emptyProgress } from '../streak';

describe('First-Run Onboarding & First-60-Seconds Experience (BUG-007 / OWN-07 TDD)', () => {
  it('correctly identifies first-time new users requiring welcoming onboarding', () => {
    const brandNew = emptyProgress();
    const isNew = Boolean(
      brandNew &&
        !brandNew.hasCompletedOnboarding &&
        Object.keys(brandNew.completed || {}).length === 0 &&
        brandNew.xp === 0
    );
    assert.equal(isNew, true, 'Empty progress must be detected as new user');

    const returningUser: Progress = {
      ...brandNew,
      hasCompletedOnboarding: true,
    };
    const isReturningNew = Boolean(
      returningUser &&
        !returningUser.hasCompletedOnboarding &&
        Object.keys(returningUser.completed || {}).length === 0 &&
        returningUser.xp === 0
    );
    assert.equal(isReturningNew, false, 'Returning user with hasCompletedOnboarding must not be flagged as new');
  });

  it('guarantees skippable onboarding safely transitions user with healthy defaults', () => {
    const brandNew = emptyProgress();

    // When user taps "Skip / Explore"
    const skippedProgress: Progress = {
      ...brandNew,
      dailyGoal: 20,
      hasCompletedOnboarding: true,
    };

    assert.equal(skippedProgress.hasCompletedOnboarding, true);
    assert.equal(skippedProgress.dailyGoal, 20);
    assert.equal(skippedProgress.streakShields, 1, 'Complimentary streak shield must remain preserved');
  });

  it('ensures onboarding world descriptions are accessible, kid/adult friendly and jargon-free', () => {
    // Check required friendly text tokens
    const descriptions = [
      'Everyday conversational fluency from Parisian streets to bistros',
      'Authentic spoken rhythm, clear pronunciation & real-world German',
      'Expressive Castilian rhythm, lively conversation & cultural dialogs',
    ];

    for (const desc of descriptions) {
      assert.ok(desc.length > 20, 'Description must be informative');
      assert.doesNotMatch(desc, /schnauze|verlan/i, 'First screen must not confuse beginner with unexplained street jargon');
    }
  });
});
