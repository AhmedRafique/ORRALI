import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content';
import { emptyProgress } from '../streak';
import { calculateCEFRReadiness } from '../milestones/readinessScore';
import { Progress } from '../types';

describe('Predictive CEFR Exam Readiness Score Engine (TDD)', () => {
  const fr = courses.find((c) => c.code === 'fr')!;

  it('evaluates unprepared status when 0 units in target level are completed', () => {
    const progress = emptyProgress();
    const evaluation = calculateCEFRReadiness(fr, progress, 'A1');

    assert.equal(evaluation.level, 'A1');
    assert.equal(evaluation.score, 0);
    assert.equal(evaluation.status, 'unprepared');
    assert.equal(evaluation.completedUnits, 0);
    assert.equal(evaluation.totalUnitsInLevel, 10);
    assert.ok(evaluation.recommendation.includes('Foundational phase'));
  });

  it('evaluates progressing status under partial level completion', () => {
    const progress: Progress = {
      ...emptyProgress(),
      completed: {
        'fr-1': true,
        'fr-2': true,
        'fr-3': true,
        'fr-4': true,
        'fr-5': true,
      },
    };
    const evaluation = calculateCEFRReadiness(fr, progress, 'A1');

    assert.equal(evaluation.completedUnits, 5);
    assert.ok(evaluation.score >= 30 && evaluation.score <= 45);
    assert.equal(evaluation.status, 'progressing');
  });

  it('evaluates ready / mastered status when all level units and cards are reinforced', () => {
    const completedMap: Record<string, true> = {};
    const cardsMap: Record<string, any> = {};

    for (let u = 1; u <= 10; u++) {
      completedMap[`fr-${u}`] = true;
      for (let i = 1; i <= 6; i++) {
        cardsMap[`fr-${u}-${i}`] = { reps: 4, interval: 7, ease: 2.5 };
      }
    }

    const progress: Progress = {
      ...emptyProgress(),
      completed: completedMap,
      cards: cardsMap,
    };
    const evaluation = calculateCEFRReadiness(fr, progress, 'A1');

    assert.equal(evaluation.completedUnits, 10);
    assert.ok(evaluation.score >= 90);
    assert.equal(evaluation.status, 'mastered');
    assert.ok(evaluation.recommendation.includes('Flawless mastery'));
  });
});
