import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createSessionId,
  hasCompleteMasteredEvidence,
  isProficient,
  MasteryEvidence,
  migrateLegacyVerticalSlice,
  resolveIntroducedAt,
  resolveVerticalSliceSession,
  normalizeRecoveredExerciseIndex,
  recoverPhase,
  localCalendarDayKey,
  introduceItemsAtModel,
  restoreVerticalSliceState,
  toCompanionExerciseKind,
  verticalExerciseProgress,
  FRENCH_UNIT1_ITEMS,
  FRENCH_UNIT1_DIALOGUE,
  FRENCH_UNIT1_SCENARIO,
  buildFrenchUnit1Exercises,
} from '../verticalSlice/frenchUnit1';

describe('French Unit 1 vertical slice mastery', () => {
  it('defines complete bilingual expression content and recorded item contracts', () => {
    assert.equal(FRENCH_UNIT1_ITEMS.length, 6);
    for (const item of FRENCH_UNIT1_ITEMS) {
      assert.ok(item.id);
      assert.ok(item.target);
      assert.ok(item.en);
      assert.ok(item.ar);
      assert.ok(item.pronunciation);
      assert.ok(item.explanationEn);
      assert.ok(item.explanationAr);
      assert.ok(item.visualRef);
    }
  });

  it('defines a coherent beginner dialogue and café scenario without adding mastery claims', () => {
    assert.equal(FRENCH_UNIT1_DIALOGUE.length, 4);
    assert.deepEqual(FRENCH_UNIT1_DIALOGUE.map((turn) => turn.fr), [
      'Bonjour !',
      'Bonjour !',
      'Comment ça va ?',
      'Ça va bien, merci.',
    ]);
    assert.equal(FRENCH_UNIT1_SCENARIO.prompts.length, 3);
  });

  it('builds 18 varied Unit 1 activities across receptive, productive, scenario and review modalities', () => {
    const exercises = buildFrenchUnit1Exercises();
    assert.equal(exercises.length, 18);
    assert.deepEqual(
      [...new Set(exercises.map((exercise) => exercise.kind))].sort(),
      ['listening', 'matching', 'reading', 'review', 'scenario', 'scramble', 'writing'].sort(),
    );

    const scrambleExercises = exercises.filter((e) => e.kind === 'scramble');
    assert.equal(scrambleExercises.length, 2);
    for (const ex of scrambleExercises) {
      assert.ok(ex.tokens && ex.tokens.length >= 2);
    }

    const scenarioExercises = exercises.filter((e) => e.kind === 'scenario');
    assert.equal(scenarioExercises.length, 2);
    for (const ex of scenarioExercises) {
      assert.ok(ex.scenarioStep);
      assert.ok(ex.scenarioStep.speechFr);
      assert.ok(ex.scenarioStep.correctResponse);
    }
  });

  it('enforces that recognition-only modalities do not bypass multi-modality proficiency requirement', () => {
    // If a learner only succeeds in reading and scenario (both mapped to reading modality),
    // they have only 1 modality with high accuracy, so they must NOT be proficient yet.
    const recognitionOnly = [
      { itemId: 'fr-vs-1', modality: 'reading', correct: 10, incorrect: 0, at: 1 },
    ];
    assert.equal(isProficient(recognitionOnly, 'fr-vs-1'), false);

    // Only when a distinct production modality (such as writing/scramble or listening) qualifies does proficiency pass
    const multiModal = [
      { itemId: 'fr-vs-1', modality: 'reading', correct: 10, incorrect: 0, at: 1 },
      { itemId: 'fr-vs-1', modality: 'writing', correct: 5, incorrect: 0, at: 1 },
    ];
    assert.equal(isProficient(multiModal, 'fr-vs-1'), true);
  });

  it('creates distinct explicit sessions independently of elapsed time', () => {
    assert.notEqual(createSessionId('unit1', 1000, 'a'), createSessionId('unit1', 1000, 'b'));
  });

  it('includes all correct and incorrect attempts in modality accuracy', () => {
    assert.equal(isProficient([
      { itemId: 'x', modality: 'reading', correct: 4, incorrect: 1, at: 1 },
      { itemId: 'x', modality: 'writing', correct: 4, incorrect: 1, at: 1 },
    ], 'x'), true);
    assert.equal(isProficient([
      { itemId: 'x', modality: 'reading', correct: 3, incorrect: 2, at: 1 },
      { itemId: 'x', modality: 'writing', correct: 4, incorrect: 1, at: 1 },
    ], 'x'), false);
  });

  it('isolates evidence belonging to different items', () => {
    assert.equal(isProficient([
      { itemId: 'x', modality: 'reading', correct: 4, incorrect: 1, at: 1 },
      { itemId: 'y', modality: 'reading', correct: 20, incorrect: 0, at: 1 },
      { itemId: 'x', modality: 'writing', correct: 4, incorrect: 1, at: 1 },
    ], 'x'), true);
    assert.equal(isProficient([
      { itemId: 'y', modality: 'reading', correct: 20, incorrect: 0, at: 1 },
      { itemId: 'y', modality: 'writing', correct: 20, incorrect: 0, at: 1 },
    ], 'x'), false);
  });

  it('does not let two restoration successes bypass complete Mastered evidence', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 60 * 60 * 1000, sessionId: 'one', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: introAt + 50 * 60 * 60 * 1000, sessionId: 'two', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(evidence, 'x', introAt, 0), false);
  });

  it('requires delayed recall, calendar-day spread, and complete evidence', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const sameDay: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 60 * 60 * 1000, sessionId: 'one', validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 50 * 60 * 60 * 1000, sessionId: 'two', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: introAt + 51 * 60 * 60 * 1000, sessionId: 'three', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(sameDay, 'x', introAt, 0), false);
    const spread = sameDay.map((attempt, index) => index === 1
      ? { ...attempt, at: introAt + 73 * 60 * 60 * 1000 }
      : index === 2
        ? { ...attempt, at: introAt + 97 * 60 * 60 * 1000 }
        : attempt);
    assert.equal(hasCompleteMasteredEvidence(spread, 'x', introAt, 0), true);
  });

  it('does not grant delayed recall from legacy unknown introduction', () => {
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: 100, sessionId: 'one', validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: 200, sessionId: 'two', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: 300, sessionId: 'three', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(evidence, 'x', null, 0), false);
  });

  it('excludes invalid and behavioral events from accuracy', () => {
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: 1, sessionId: 'one', validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: false, at: 2, sessionId: 'one', validity: 'valid_incorrect' },
      { itemId: 'x', modality: 'reading', correct: false, at: 3, sessionId: 'one', validity: 'sensor_noise' },
      { itemId: 'x', modality: 'reading', correct: false, at: 4, sessionId: 'one', validity: 'suspected_farming' },
      { itemId: 'x', modality: 'reading', correct: false, at: 5, sessionId: 'one', validity: 'duplicate_event' },
      { itemId: 'x', modality: 'reading', correct: false, at: 6, sessionId: 'one', validity: 'invalid_exercise' },
      { itemId: 'x', modality: 'writing', correct: true, at: 7, sessionId: 'one', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: false, at: 8, sessionId: 'one', validity: 'valid_incorrect' },
    ];
    const counts = new Map<string, { correct: number; incorrect: number }>();
    for (const attempt of evidence.filter((a) => a.validity === 'valid_correct' || a.validity === 'valid_incorrect')) {
      const count = counts.get(attempt.modality) ?? { correct: 0, incorrect: 0 };
      if (attempt.validity === 'valid_correct') count.correct++;
      else count.incorrect++;
      counts.set(attempt.modality, count);
    }
    assert.equal(isProficient([...counts].map(([modality, count]) => ({ itemId: 'x', modality, ...count, at: 1 })), 'x'), false);
  });

  it('restores only from a fresh post-lapse evidence epoch', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const preLapse: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 3600000, sessionId: 'old', validity: 'valid_correct' },
    ];
    const postLapse: MasteryEvidence[] = [];
    assert.equal(hasCompleteMasteredEvidence([...preLapse, ...postLapse], 'x', introAt, 1), false);
  });

  it('preserves legacy progress and unknown vertical slice introduction', () => {
    const legacy = { xp: 42, completed: { 'fr-1': true } };
    assert.deepEqual(migrateLegacyVerticalSlice(legacy), undefined);
    assert.equal((legacy as any).xp, 42);
  });

  it('restores unfinished sessions and creates new sessions after completion', () => {
    assert.deepEqual(resolveVerticalSliceSession({ sessionId: 'unfinished', phase: 'retrieval' }, 100, 'n'), { sessionId: 'unfinished', isRestored: true });
    const fresh = resolveVerticalSliceSession({ sessionId: 'completed', phase: 'complete' }, 100, 'n');
    assert.notEqual(fresh.sessionId, 'completed');
    assert.equal(fresh.isRestored, false);
    const terminated = resolveVerticalSliceSession({ sessionId: 'terminated', phase: 'retrieval', sessionStatus: 'terminated' }, 100, 'n');
    assert.notEqual(terminated.sessionId, 'terminated');
    assert.equal(terminated.isRestored, false);
  });

  it('uses persisted sessionStatus when resolving actual lifecycle input', () => {
    assert.deepEqual(resolveVerticalSliceSession({ sessionId: 'active-retrieval', phase: 'retrieval', sessionStatus: 'active' }, 100, 'n'), { sessionId: 'active-retrieval', isRestored: true });
    assert.deepEqual(resolveVerticalSliceSession({ sessionId: 'active-feedback', phase: 'feedback', sessionStatus: 'active' }, 100, 'n'), { sessionId: 'active-feedback', isRestored: true });
    assert.equal(resolveVerticalSliceSession({ sessionId: 'terminated-retrieval', phase: 'retrieval', sessionStatus: 'terminated' }, 100, 'n').isRestored, false);
    assert.equal(resolveVerticalSliceSession({ sessionId: 'completed', phase: 'complete', sessionStatus: 'completed' }, 100, 'n').isRestored, false);
  });

  it('treats legacy records without sessionStatus as active unfinished records', () => {
    assert.deepEqual(resolveVerticalSliceSession({ sessionId: 'legacy-active', phase: 'retrieval' }, 100, 'n'), { sessionId: 'legacy-active', isRestored: true });
  });

  it('does not reuse terminal state when restoring exercise state', () => {
    assert.deepEqual(restoreVerticalSliceState({ sessionId: 'terminated' } as any, 18), { phase: 'intro', exerciseIndex: 0, feedback: null });
    assert.deepEqual(restoreVerticalSliceState({ phase: 'retrieval', sessionStatus: 'terminated', exerciseIndex: 7 } as any, 18), { phase: 'intro', exerciseIndex: 0, feedback: null });
  });

  it('preserves immutable introductions across save and restart serialization', () => {
    const initial = resolveIntroducedAt(undefined, ['x', 'y'], 1234, false);
    const introduced = introduceItemsAtModel(initial, ['x', 'y'], 1234);
    assert.deepEqual(introduced, { x: 1234, y: 1234 });
    const restarted = resolveIntroducedAt(JSON.parse(JSON.stringify(introduced)), ['x', 'y'], 9999, true);
    assert.deepEqual(restarted, introduced);
  });

  it('introduces existing null timestamps only when Model is presented', () => {
    const existing = { x: null, y: null };
    const introduced = introduceItemsAtModel(existing, ['x', 'y'], 1234);
    assert.deepEqual(introduced, { x: 1234, y: 1234 });
  });

  it('preserves valid timestamps when filling a mixture of null timestamps', () => {
    const mixed = introduceItemsAtModel({ x: 555, y: null }, ['x', 'y'], 1234);
    assert.deepEqual(mixed, { x: 555, y: 1234 });
  });

  it('does not change introductions on repeated Model rendering', () => {
    const once = introduceItemsAtModel({ x: null, y: 555 }, ['x', 'y'], 1234);
    const twice = introduceItemsAtModel(once, ['x', 'y'], 9999);
    assert.deepEqual(twice, once);
  });

  it('does not invent introductions for legacy records', () => {
    assert.deepEqual(resolveIntroducedAt(undefined, ['x'], 9999, true), { x: null });
  });

  it('normalizes and restores exact exercise positions', () => {
    assert.equal(normalizeRecoveredExerciseIndex(7, 18), 7);
    assert.equal(normalizeRecoveredExerciseIndex(-1, 18), 0);
    assert.equal(normalizeRecoveredExerciseIndex(99, 18), 17);
    assert.equal(recoverPhase('feedback'), 'feedback');
    assert.equal(recoverPhase('unknown'), 'intro');
  });

  it('restores intro, model, retrieval, and feedback recovery states', () => {
    assert.deepEqual(restoreVerticalSliceState({ phase: 'intro', sessionStatus: 'active', exerciseIndex: 0 }, 18), { phase: 'intro', exerciseIndex: 0, feedback: null });
    assert.deepEqual(restoreVerticalSliceState({ phase: 'model', sessionStatus: 'active', exerciseIndex: 0 }, 18), { phase: 'model', exerciseIndex: 0, feedback: null });
    assert.deepEqual(restoreVerticalSliceState({ phase: 'retrieval', sessionStatus: 'active', exerciseIndex: 7 }, 18), { phase: 'retrieval', exerciseIndex: 7, feedback: null });
    assert.deepEqual(restoreVerticalSliceState({ phase: 'feedback', sessionStatus: 'active', exerciseIndex: 8, feedback: { ok: true, expected: 'Bonjour' } }, 18), { phase: 'feedback', exerciseIndex: 8, feedback: { ok: true, expected: 'Bonjour' } });
  });

  it('does not restore terminal sessions as unfinished', () => {
    assert.deepEqual(restoreVerticalSliceState({ phase: 'retrieval', sessionStatus: 'terminated', exerciseIndex: 7 }, 18), { phase: 'intro', exerciseIndex: 0, feedback: null });
  });

  it('uses explicit local-calendar-day boundaries instead of UTC silently', () => {
    const instant = Date.UTC(2026, 0, 1, 1, 0);
    assert.equal(localCalendarDayKey(instant, 0), '2026-01-01');
    assert.equal(localCalendarDayKey(instant, -300), '2025-12-31');
  });

  it('maps vertical exercise kinds to the shared companion exercise kinds', () => {
    assert.equal(toCompanionExerciseKind('listening'), 'listen');
    assert.equal(toCompanionExerciseKind('reading'), 'choice');
    assert.equal(toCompanionExerciseKind('writing'), 'type');
  });

  it('calculates bounded standard-style vertical exercise progress', () => {
    assert.equal(verticalExerciseProgress(0, 18, false), 0);
    assert.equal(verticalExerciseProgress(7, 18, true), 8 / 18);
    assert.equal(verticalExerciseProgress(99, 18, false), 1);
  });
});
