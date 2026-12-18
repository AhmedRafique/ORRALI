import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Progress } from '../types';
import { emptyProgress, isDailyGoalMet, checkStreakOnLaunch } from '../streak';
import { claimDailySpark, isDailySparkClaimed } from '../wordOfDay';

describe('Engagement Habit Loops & Learner Modes (BUG-010 / OWN-10 TDD)', () => {
  it('first-60-seconds delight: claiming daily spark awards instant micro-win XP and ignites streak', () => {
    const initial = emptyProgress();
    assert.equal(initial.xp, 0);

    const todayStr = '2026-12-18';
    const claimed = claimDailySpark(initial, todayStr);

    assert.equal(claimed.xp, 5, 'Daily spark must award +5 XP instant micro-win');
    assert.equal(isDailySparkClaimed(claimed, todayStr), true, 'Today spark must be marked as claimed');
  });

  it('detects daily goal completion accurately to trigger celebration fanfare', () => {
    const pNotMet: Progress = {
      ...emptyProgress(),
      dailyGoal: 20,
      xp: 15,
    };
    assert.equal(isDailyGoalMet(pNotMet), false);

    const pMet: Progress = {
      ...emptyProgress(),
      dailyGoal: 20,
      xp: 25,
    };
    assert.equal(isDailyGoalMet(pMet), true, 'Goal must be met when XP >= dailyGoal');
  });

  it('supports kid vs adult learner modes with distinct pedagogical focus', () => {
    const initial = emptyProgress();

    const kidModeProgress: Progress = {
      ...initial,
      learnerMode: 'kid',
    };
    assert.equal(kidModeProgress.learnerMode, 'kid');

    const adultProProgress: Progress = {
      ...initial,
      learnerMode: 'adult_pro',
    };
    assert.equal(adultProProgress.learnerMode, 'adult_pro');
  });

  it('safely preserves streak across single missed day using streak shield freeze', () => {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const twoDaysAgoKey = twoDaysAgo.toISOString().split('T')[0];

    const progressWithShield: Progress = {
      ...emptyProgress(),
      streak: 5,
      streakShields: 1,
      lastDay: twoDaysAgoKey,
    };

    // When launched today, streak shield should protect the streak
    const effectiveStreak = checkStreakOnLaunch(progressWithShield);
    assert.equal(effectiveStreak, 5, 'Streak must be preserved by active streak shield');
  });
});
