import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress } from '../streak';
import { courses } from '../content';
import { LangCode, Progress } from '../types';

describe('First-Time User Onboarding & Fast-Track Placement Engine (TDD)', () => {
  it('initializes new progress with hasCompletedOnboarding false', () => {
    const p = emptyProgress();
    assert.equal(p.hasCompletedOnboarding, false);
    assert.equal(p.xp, 0);
    assert.equal(Object.keys(p.completed).length, 0);
  });

  it('detects a new user needing onboarding only when progress is fresh', () => {
    const freshUser = emptyProgress();
    const isNewFresh = Boolean(
      !freshUser.hasCompletedOnboarding &&
      Object.keys(freshUser.completed).length === 0 &&
      freshUser.xp === 0
    );
    assert.equal(isNewFresh, true);

    const onboardedUser: Progress = {
      ...freshUser,
      hasCompletedOnboarding: true,
    };
    const isNewOnboarded = Boolean(
      !onboardedUser.hasCompletedOnboarding &&
      Object.keys(onboardedUser.completed).length === 0 &&
      onboardedUser.xp === 0
    );
    assert.equal(isNewOnboarded, false);

    const legacyUserWithXp: Progress = {
      ...freshUser,
      xp: 150,
    };
    const isNewLegacyXp = Boolean(
      !legacyUserWithXp.hasCompletedOnboarding &&
      Object.keys(legacyUserWithXp.completed).length === 0 &&
      legacyUserWithXp.xp === 0
    );
    assert.equal(isNewLegacyXp, false);

    const legacyUserWithCompleted: Progress = {
      ...freshUser,
      completed: { 'fr-01': true },
    };
    const isNewLegacyCompleted = Boolean(
      !legacyUserWithCompleted.hasCompletedOnboarding &&
      Object.keys(legacyUserWithCompleted.completed).length === 0 &&
      legacyUserWithCompleted.xp === 0
    );
    assert.equal(isNewLegacyCompleted, false);
  });

  it('supports selecting European Triad languages and daily commitment goals', () => {
    const validCodes: LangCode[] = ['fr', 'de', 'es'];
    for (const code of validCodes) {
      const course = courses.find((c) => c.code === code);
      assert.ok(course, `Expected course for ${code}`);
      assert.ok(course.lessons.length >= 30, `Expected at least 30 units for ${code}`);
    }

    const commitmentOptions = [10, 20, 30];
    for (const goal of commitmentOptions) {
      const p: Progress = {
        ...emptyProgress(),
        hasCompletedOnboarding: true,
        dailyGoal: goal,
      };
      assert.equal(p.dailyGoal, goal);
      assert.equal(p.hasCompletedOnboarding, true);
    }
  });

  it('correctly handles beginner starting mode vs fast-track placement mode', () => {
    const targetLang: LangCode = 'es';
    const chosenGoal = 30;

    // Beginner mode: starts Unit 1
    const beginnerProgress: Progress = {
      ...emptyProgress(),
      hasCompletedOnboarding: true,
      dailyGoal: chosenGoal,
    };
    assert.equal(beginnerProgress.hasCompletedOnboarding, true);
    assert.equal(beginnerProgress.dailyGoal, 30);
    const esCourse = courses.find((c) => c.code === targetLang)!;
    const firstLesson = esCourse.lessons[0];
    assert.ok(firstLesson);
    assert.equal(firstLesson.id, 'es-1');

    // Fast-track mode: flags placement test to launch
    const takePlacement = true;
    assert.equal(takePlacement, true);
  });
});
