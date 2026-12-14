import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRetrievability,
  isFSRSDue,
  newFSRSCard,
  scheduleFSRS,
} from '../fsrs';

describe('Free Spaced Repetition Scheduler (FSRS) Memory Engine (TDD)', () => {
  it('initializes a fresh FSRS card with standard stability and difficulty', () => {
    const card = newFSRSCard();
    assert.equal(card.difficulty, 5.0);
    assert.equal(card.stability, 0.5);
    assert.equal(card.reps, 0);
    assert.equal(card.lapses, 0);
    assert.equal(isFSRSDue(card), true);
  });

  it('calculates memory retrievability decay over elapsed time', () => {
    const card = newFSRSCard(new Date('2026-11-01'));
    // Immediate retrieval (t = 0) -> R = 1.0
    const r0 = calculateRetrievability(card, new Date('2026-11-01'));
    assert.equal(Math.round(r0 * 100) / 100, 1.0);

    // After 9 * S days (4.5 days) -> R drops to 0.5 (half-life)
    const rHalf = calculateRetrievability(card, new Date('2026-11-05T12:00:00'));
    assert.ok(rHalf < 0.6 && rHalf > 0.45, `Expected retrievability ~0.5, got ${rHalf}`);
  });

  it('schedules reviews across Again, Hard, Good, and Easy ratings', () => {
    const card = newFSRSCard();

    // Rating 1 (Again / Lapse)
    const lapseCard = scheduleFSRS(card, 1);
    assert.equal(lapseCard.lapses, 1);
    assert.ok(lapseCard.difficulty > card.difficulty, 'Difficulty should increase on lapse');

    // Rating 3 (Good)
    const goodCard = scheduleFSRS(card, 3);
    assert.equal(goodCard.reps, 1);
    assert.equal(goodCard.lapses, 0);
    assert.ok(goodCard.stability > card.stability, 'Stability should increase on good review');

    // Rating 4 (Easy) should yield higher stability than Good
    const easyCard = scheduleFSRS(card, 4);
    assert.ok(easyCard.stability > goodCard.stability, 'Easy rating should yield greater stability');
  });

  it('correctly assesses due vs future cards based on dueDate', () => {
    const today = new Date('2026-11-18');
    const card = newFSRSCard(today);
    assert.equal(isFSRSDue(card, today), true);

    const updated = scheduleFSRS(card, 3, today);
    // Updated card is scheduled for a future date
    assert.equal(isFSRSDue(updated, today), false);

    // Becomes due after its interval
    const futureDate = new Date('2026-11-25');
    assert.equal(isFSRSDue(updated, futureDate), true);
  });
});
