import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FRENCH_UNIT1_ITEMS,
  toCompanionExerciseKind,
  verticalExerciseProgress,
  restoreVerticalSliceState,
  resolveVerticalSliceSession,
  getVisualBadge,
  tokenizeFrenchPhrase,
  FRENCH_UNIT1_SCENARIO_STEPS,
  buildFrenchUnit1Exercises,
} from '../verticalSlice/frenchUnit1';
import { resolveRtlLayout } from '../i18n/useRtl';
import { resolveQuestionCompanionTheme } from '../personas/companionIllustrations';

describe('French Unit 1 UI Visual Parity & Polish (TDD)', () => {
  it('maps all vertical slice exercise modalities to standard companion kinds', () => {
    assert.equal(toCompanionExerciseKind('listening'), 'listen');
    assert.equal(toCompanionExerciseKind('reading'), 'choice');
    assert.equal(toCompanionExerciseKind('writing'), 'type');
    assert.equal(toCompanionExerciseKind('matching'), 'choice');
    assert.equal(toCompanionExerciseKind('scramble'), 'scramble');
    assert.equal(toCompanionExerciseKind('scenario'), 'choice');
    assert.equal(toCompanionExerciseKind('review'), 'choice');
  });

  it('resolves correct Pierre companion character and theme for French exercises', () => {
    const listenTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'listen',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(listenTheme.characterId, 'pierre');
    assert.equal(listenTheme.pose, 'listening');

    const scrambleTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'scramble',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(scrambleTheme.pose, 'thinking');

    const correctTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'correct',
      characterIndex: 0,
    });
    assert.equal(correctTheme.pose, 'celebrating');

    const incorrectTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'type',
      state: 'incorrect',
      characterIndex: 0,
    });
    assert.equal(incorrectTheme.pose, 'encouraging');
  });

  it('resolves offline visual badges for all expression visualRefs', () => {
    for (const item of FRENCH_UNIT1_ITEMS) {
      const badge = getVisualBadge(item.visualRef);
      assert.ok(badge.icon.length > 0);
      assert.ok(badge.labelEn.length > 0);
      assert.ok(badge.labelAr.length > 0);
    }
  });

  it('correctly tokenizes target phrases into word tiles for scramble drills', () => {
    const tokens = tokenizeFrenchPhrase("S'il vous plaît");
    assert.deepEqual(tokens, ["S'il", 'vous', 'plaît']);

    const tokensHow = tokenizeFrenchPhrase('Comment ça va ?');
    assert.deepEqual(tokensHow, ['Comment', 'ça', 'va']);

    const exercises = buildFrenchUnit1Exercises();
    const scrambleExercises = exercises.filter((e) => e.kind === 'scramble');
    assert.ok(scrambleExercises.length >= 2);
    for (const ex of scrambleExercises) {
      assert.ok(ex.tokens && ex.tokens.length > 1);
    }
  });

  it('provides structured multi-turn café scenario steps with rich context and explanations', () => {
    assert.ok(FRENCH_UNIT1_SCENARIO_STEPS.length >= 2);
    for (const step of FRENCH_UNIT1_SCENARIO_STEPS) {
      assert.ok(step.speaker.length > 0);
      assert.ok(step.contextEn.length > 0);
      assert.ok(step.contextAr.length > 0);
      assert.ok(step.speechFr.length > 0);
      assert.ok(step.correctResponse.length > 0);
      assert.ok(step.distractors.length >= 3);
      assert.ok(step.explanationEn.length > 0);
      assert.ok(step.explanationAr.length > 0);
    }
  });

  it('calculates smooth, bounded exercise progress across all 18 drills', () => {
    assert.equal(verticalExerciseProgress(0, 18, false), 0);
    assert.equal(verticalExerciseProgress(0, 18, true), 1 / 18);
    assert.equal(verticalExerciseProgress(8, 18, false), 8 / 18);
    assert.equal(verticalExerciseProgress(8, 18, true), 9 / 18);
    assert.equal(verticalExerciseProgress(17, 18, true), 1);
  });

  it('provides complete French, English, and Arabic texts for all 6 unit items without missing fields', () => {
    assert.equal(FRENCH_UNIT1_ITEMS.length, 6);
    for (const item of FRENCH_UNIT1_ITEMS) {
      assert.ok(item.target.length > 0, `target missing for ${item.id}`);
      assert.ok(item.en.length > 0, `en missing for ${item.id}`);
      assert.ok(item.ar.length > 0, `ar missing for ${item.id}`);
    }
  });

  it('resolves RTL and LTR layout properties properly for French Unit 1', () => {
    const arRtl = resolveRtlLayout('ar');
    assert.equal(arRtl.direction, 'rtl');
    assert.equal(arRtl.isRtl, true);

    const enLtr = resolveRtlLayout('en');
    assert.equal(enLtr.direction, 'ltr');
    assert.equal(enLtr.isRtl, false);
  });

  it('restores recovery state cleanly across all lesson phases', () => {
    assert.equal(restoreVerticalSliceState(undefined, 18).phase, 'intro');
    assert.equal(
      restoreVerticalSliceState({ phase: 'model', sessionStatus: 'active' }, 18).phase,
      'model',
    );
    assert.equal(
      restoreVerticalSliceState(
        { phase: 'retrieval', sessionStatus: 'active', exerciseIndex: 4 },
        18,
      ).phase,
      'retrieval',
    );
    assert.equal(
      restoreVerticalSliceState(
        {
          phase: 'feedback',
          sessionStatus: 'active',
          exerciseIndex: 4,
          feedback: { ok: true, expected: 'Bonjour' },
        },
        18,
      ).feedback?.ok,
      true,
    );
  });
});
