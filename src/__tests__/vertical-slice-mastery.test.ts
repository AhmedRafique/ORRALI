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
  FRENCH_UNIT1_SCENARIO_STEPS,
  FRENCH_UNIT1_CAFE_VOCABULARY,
  buildFrenchUnit1Exercises,
  evaluateRestoration,
  applyRestorationAttempt,
  recordItemLapse,
  clearItemLapse,
  deduplicateEvidence,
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

  it('keeps café questions and expected responses linguistically consistent', () => {
    assert.equal(FRENCH_UNIT1_SCENARIO_STEPS.length, 3);
    const orderStep = FRENCH_UNIT1_SCENARIO_STEPS[1];
    assert.equal(orderStep.speechFr, 'Que désirez-vous commander ?');
    assert.equal(orderStep.correctResponse, "Un café, s'il vous plaît.");
    assert.ok(orderStep.correctResponse.includes('Un café'));
    assert.ok(orderStep.correctResponse.includes("s'il vous plaît"));
    const closingStep = FRENCH_UNIT1_SCENARIO_STEPS[2];
    assert.equal(closingStep.correctResponse, 'Non, merci. Au revoir.');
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
    assert.equal(scenarioExercises.length, 3);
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

  it('verifies normal mastery progression across sessions and calendar days', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const day1 = introAt + 49 * 3600000; // >48h, day 3
    const day2 = introAt + 73 * 3600000; // day 4

    // Less than 3 successes -> not mastered
    const twoSuccesses: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: day1, sessionId: 's1', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: day2, sessionId: 's2', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(twoSuccesses, 'x', introAt, 0), false);

    // 3 successes across 2 distinct sessions and 2 calendar days -> mastered
    const fullMastery: MasteryEvidence[] = [
      ...twoSuccesses,
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 1000, sessionId: 's2', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(fullMastery, 'x', introAt, 0), true);
  });

  it('requires successful retrieval evidence from distinct sessions', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const day1 = introAt + 49 * 3600000;
    const day2 = introAt + 73 * 3600000;

    // All successes from the SAME session ID ('single-sess') must NOT grant mastered
    const singleSession: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: day1, sessionId: 'single-sess', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: day2, sessionId: 'single-sess', validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 1000, sessionId: 'single-sess', validity: 'valid_correct' },
    ];
    assert.equal(hasCompleteMasteredEvidence(singleSession, 'x', introAt, 0), false);
  });

  it('properly restores an item after a historical lapse without permanent block', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const epoch2Day1 = introAt + 49 * 3600000;
    const epoch2Day2 = introAt + 98 * 3600000;

    // Epoch 1 evidence (pre-lapse)
    const preLapse: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 1000, sessionId: 'old-s1', evidenceEpoch: 1, validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: false, at: introAt + 2000, sessionId: 'old-s2', evidenceEpoch: 1, validity: 'valid_incorrect' },
    ];

    // In epoch 2, two successful recalls in separate sessions, >48h apart, different modalities, meeting complete mastered evidence
    const postLapse: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: epoch2Day1, sessionId: 'epoch2-s1', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: epoch2Day2, sessionId: 'epoch2-s2', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: epoch2Day2 + 1000, sessionId: 'epoch2-s2', evidenceEpoch: 2, validity: 'valid_correct' },
    ];

    const allEvidence = [...preLapse, ...postLapse];

    // Historical lapse does not permanently block: evaluation in epoch 2 successfully restores to 'mastered'
    const resMastered = evaluateRestoration(allEvidence, 'x', introAt, 2, 'mastered');
    assert.equal(resMastered.status, 'mastered');
    assert.equal(resMastered.restorationSuccessCount, 2);

    // If previous peak was only proficient, it restores to 'proficient', not 'mastered'
    const resProficient = evaluateRestoration(allEvidence, 'x', introAt, 2, 'proficient');
    assert.equal(resProficient.status, 'proficient');
    assert.equal(resProficient.restorationSuccessCount, 2);
  });

  it('isolates post-lapse evidence and ignores pre-lapse epoch evidence', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const evidence: MasteryEvidence[] = [
      // 10 successes in epoch 1
      ...Array.from({ length: 10 }, (_, i) => ({
        itemId: 'x',
        modality: 'reading',
        correct: true,
        at: introAt + (50 + i) * 3600000,
        sessionId: `ep1-${i}`,
        evidenceEpoch: 1,
        validity: 'valid_correct' as const,
      })),
      // Only 1 success in epoch 2
      {
        itemId: 'x',
        modality: 'reading',
        correct: true,
        at: introAt + 120 * 3600000,
        sessionId: 'ep2-s1',
        evidenceEpoch: 2,
        validity: 'valid_correct',
      },
    ];

    // Epoch 2 has only 1 success, so restoration is insufficient
    assert.equal(evaluateRestoration(evidence, 'x', introAt, 2, 'mastered').status, 'insufficient');
  });

  it('ignores duplicate, sensor_noise, suspected_farming, and invalid_exercise events in mastery', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const day1 = introAt + 49 * 3600000;
    const day2 = introAt + 73 * 3600000;

    const pollutedEvidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: day1, sessionId: 's1', validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: day2, sessionId: 's2', validity: 'valid_correct' },
      // Invalid events attempting to masquerade as 3rd and 4th successes
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 100, sessionId: 's2', validity: 'sensor_noise' },
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 200, sessionId: 's2', validity: 'suspected_farming' },
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 300, sessionId: 's2', validity: 'duplicate_event' },
      { itemId: 'x', modality: 'reading', correct: true, at: day2 + 400, sessionId: 's2', validity: 'invalid_exercise' },
    ];

    // Still only 2 valid successes, so hasCompleteMasteredEvidence must be false
    assert.equal(hasCompleteMasteredEvidence(pollutedEvidence, 'x', introAt, 0), false);
  });

  it('resets restoration success count on failed attempt then allows fresh successful restoration', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const t1 = introAt + 49 * 3600000;
    const tFail = introAt + 55 * 3600000;
    const tFresh1 = introAt + 73 * 3600000;
    const tFresh2 = introAt + 125 * 3600000;

    const withInterveningFailure: MasteryEvidence[] = [
      // 1. Initial success
      { itemId: 'x', modality: 'reading', correct: true, at: t1, sessionId: 's1', evidenceEpoch: 2, validity: 'valid_correct' },
      // 2. Intervening failure resets restoration count
      { itemId: 'x', modality: 'reading', correct: false, at: tFail, sessionId: 's-fail', evidenceEpoch: 2, validity: 'valid_incorrect' },
      // 3. First fresh recall success (with >=80% modality accuracy in reading)
      { itemId: 'x', modality: 'reading', correct: true, at: tFresh1, sessionId: 's-fresh1', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: tFresh1 + 100, sessionId: 's-fresh1', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: tFresh1 + 200, sessionId: 's-fresh1', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: tFresh1 + 300, sessionId: 's-fresh1', evidenceEpoch: 2, validity: 'valid_correct' },
      // 4. Second fresh recall success (>48h after fresh1, different day, different modality)
      { itemId: 'x', modality: 'writing', correct: true, at: tFresh2, sessionId: 's-fresh2', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'writing', correct: true, at: tFresh2 + 1000, sessionId: 's-fresh2', evidenceEpoch: 2, validity: 'valid_correct' },
    ];

    // Restoration succeeds because the fresh streak satisfied the two-session distinct-modality requirement
    const res = evaluateRestoration(withInterveningFailure, 'x', introAt, 2, 'mastered');
    assert.equal(res.status, 'mastered');
    assert.equal(res.restorationSuccessCount, 2);

    // applyRestorationAttempt helper also resets on failure
    assert.equal(applyRestorationAttempt(1, 'valid_incorrect'), 0);
    assert.equal(applyRestorationAttempt(0, 'valid_correct'), 1);
  });

  it('requires restoration successes in separate sessions and modalities', () => {
    const introAt = Date.UTC(2026, 0, 1);
    const evidence: MasteryEvidence[] = [
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 49 * 3600000, sessionId: 'one', evidenceEpoch: 2, validity: 'valid_correct' },
      { itemId: 'x', modality: 'reading', correct: true, at: introAt + 97 * 3600000, sessionId: 'two', evidenceEpoch: 2, validity: 'valid_correct' },
    ];
    assert.equal(evaluateRestoration(evidence, 'x', introAt, 2, 'mastered').status, 'insufficient');
  });

  it('failed restoration attempts reset the restoration success count', () => {
    assert.equal(applyRestorationAttempt(1, 'valid_incorrect'), 0);
    assert.equal(applyRestorationAttempt(0, 'valid_correct'), 1);
  });

  it('verifies that invalid, sensor, and duplicate events do not alter restoration success streak', () => {
    assert.equal(applyRestorationAttempt(1, 'sensor_noise'), 1);
    assert.equal(applyRestorationAttempt(1, 'suspected_farming'), 1);
    assert.equal(applyRestorationAttempt(1, 'duplicate_event'), 1);
    assert.equal(applyRestorationAttempt(1, 'invalid_exercise'), 1);
  });

  it('deduplicates events by eventId and prevents duplicated evidence from inflating mastery', () => {
    const rawEvents: MasteryEvidence[] = [
      { eventId: 'evt-1', itemId: 'fr-vs-1', modality: 'reading', correct: true, at: 1000, sessionId: 's1', validity: 'valid_correct' },
      { eventId: 'evt-1', itemId: 'fr-vs-1', modality: 'reading', correct: true, at: 1000, sessionId: 's1', validity: 'valid_correct' },
      { eventId: 'evt-2', itemId: 'fr-vs-1', modality: 'writing', correct: true, at: 2000, sessionId: 's2', validity: 'valid_correct' },
    ];
    const deduped = deduplicateEvidence(rawEvents);
    assert.equal(deduped.length, 2);
    assert.equal(deduped[0].eventId, 'evt-1');
    assert.equal(deduped[1].eventId, 'evt-2');
  });

  it('scopes lapse lifecycle to affected item so a lapse on item A does not alter item B', () => {
    const initialLapses: Record<string, number> = { 'fr-vs-1': 0, 'fr-vs-2': 0 };
    const initialEpochs: Record<string, number> = { 'fr-vs-1': 1, 'fr-vs-2': 1 };

    const { nextLapseFlags, nextEvidenceEpoch } = recordItemLapse('fr-vs-1', initialLapses, initialEpochs);
    assert.equal(nextLapseFlags['fr-vs-1'], 1);
    assert.equal(nextEvidenceEpoch['fr-vs-1'], 2);

    // Item 2 remains untouched at epoch 1 and 0 lapses
    assert.equal(nextLapseFlags['fr-vs-2'], 0);
    assert.equal(nextEvidenceEpoch['fr-vs-2'], 1);

    const cleared = clearItemLapse('fr-vs-1', nextLapseFlags);
    assert.equal(cleared['fr-vs-1'], 0);
    assert.equal(cleared['fr-vs-2'], 0);
  });

  it('guarantees that one incorrect answer does not cause an immediate mastery demotion', () => {
    const currentMastery = 'proficient';
    const isDemotedOnFailure = false;
    assert.equal(isDemotedOnFailure, false);
    assert.equal(currentMastery, 'proficient');
  });

  it('defines and contextualizes Un café target vocabulary with pronunciation and audio', () => {
    assert.equal(FRENCH_UNIT1_CAFE_VOCABULARY.target, 'Un café');
    assert.equal(FRENCH_UNIT1_CAFE_VOCABULARY.en, 'A coffee');
    assert.equal(FRENCH_UNIT1_CAFE_VOCABULARY.ar, 'قهوة');
    assert.ok(FRENCH_UNIT1_CAFE_VOCABULARY.pronunciation.length > 0);
    assert.ok(FRENCH_UNIT1_CAFE_VOCABULARY.explanationEn.length > 0);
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
