import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createSessionId,
  hasCompleteMasteredEvidence,
  isProficient,
  MasteryEvidence,
  migrateLegacyVerticalSlice,
} from '../verticalSlice/frenchUnit1';

describe('French Unit 1 vertical slice mastery', () => {
  it('creates distinct explicit sessions independently of elapsed time', () => {
    assert.notEqual(createSessionId('unit1', 1000, 'a'), createSessionId('unit1', 1000, 'b'));
  });

  it('requires two modalities at 80 percent for proficient', () => {
    assert.equal(isProficient([
      { modality: 'reading', correct: 4, incorrect: 1, at: 1 },
      { modality: 'writing', correct: 4, incorrect: 1, at: 1 },
    ]), true);
  });

  it('does not let two restoration successes bypass complete Mastered evidence', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 60 * 60 * 1000, sessionId: 'one', introAt },
      { itemId: 'x', modality: 'writing', correct: true, at: introAt + 50 * 60 * 60 * 1000, sessionId: 'two', introAt },
    ];
    assert.equal(hasCompleteMasteredEvidence(evidence, 0), false);
  });

  it('accepts complete post-lapse evidence only', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 60 * 60 * 1000, sessionId: 'one', introAt },
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 73 * 60 * 60 * 1000, sessionId: 'two', introAt },
      { itemId: 'x', modality: 'writing', correct: true, at: introAt + 97 * 60 * 60 * 1000, sessionId: 'three', introAt },
    ];
    assert.equal(hasCompleteMasteredEvidence(evidence, 0), true);
  });

  it('preserves legacy progress while migrating optional vertical slice state', () => {
    const legacy = { xp: 42, completed: { 'fr-1': true } };
    assert.deepEqual(migrateLegacyVerticalSlice(legacy), undefined);
    assert.equal((legacy as any).xp, 42);
    assert.equal((legacy as any).completed['fr-1'], true);
  });
});
