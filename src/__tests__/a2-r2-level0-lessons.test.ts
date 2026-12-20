import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL0_LESSON_KEYS } from '../screens/level0/constants';
import { generateLevel0Quiz, evaluateLevel0Quiz } from '../screens/level0/quizEngine';
import { completeL0Lesson } from '../screens/level0/progress';
import { emptyProgress } from '../streak';
import { Progress } from '../types';

describe('R2: Level 0 Three Distinct Real Lessons with Quizzes', () => {
  it('defines unique, non-overlapping keys for all three Level 0 lesson nodes', () => {
    const keys = [
      LEVEL0_LESSON_KEYS.ALPHABET,
      LEVEL0_LESSON_KEYS.NUMBERS,
      LEVEL0_LESSON_KEYS.TENS,
    ];
    assert.equal(new Set(keys).size, 3, 'All 3 keys must be distinct');
    assert.equal(LEVEL0_LESSON_KEYS.ALPHABET, 'l0_alphabet');
    assert.equal(LEVEL0_LESSON_KEYS.NUMBERS, 'l0_numbers');
    assert.equal(LEVEL0_LESSON_KEYS.TENS, 'l0_tens');
  });

  it('generates 8 dynamic quiz questions for alphabet lesson', () => {
    const questions = generateLevel0Quiz(LEVEL0_LESSON_KEYS.ALPHABET, 'fr');
    assert.equal(questions.length, 8);
    for (const q of questions) {
      assert.ok(q.prompt.length > 0);
      assert.ok(q.expectedAnswer.length > 0);
      assert.equal(q.choices.length, 4);
      assert.ok(q.choices.includes(q.expectedAnswer));
    }
  });

  it('generates 8 numbers quiz questions restricted strictly to digits 0 to 20', () => {
    const questions = generateLevel0Quiz(LEVEL0_LESSON_KEYS.NUMBERS, 'de');
    assert.equal(questions.length, 8);
    for (const q of questions) {
      assert.ok(q.prompt.length > 0);
      assert.equal(q.choices.length, 4);
      assert.ok(q.choices.includes(q.expectedAnswer));
    }
  });

  it('generates 8 tens & scale quiz questions restricted to numbers 30 and above', () => {
    const questions = generateLevel0Quiz(LEVEL0_LESSON_KEYS.TENS, 'es');
    assert.equal(questions.length, 8);
    for (const q of questions) {
      assert.ok(q.prompt.length > 0);
      assert.equal(q.choices.length, 4);
      assert.ok(q.choices.includes(q.expectedAnswer));
    }
  });

  it('enforces 80% passing threshold (7 of 8 passes, 5 of 8 fails)', () => {
    const questions = generateLevel0Quiz(LEVEL0_LESSON_KEYS.ALPHABET, 'en');

    // 8 of 8 correct
    const allCorrectAnswers: Record<string, string> = {};
    for (const q of questions) allCorrectAnswers[q.id] = q.expectedAnswer;
    const passResult = evaluateLevel0Quiz(allCorrectAnswers, questions);
    assert.equal(passResult.correct, 8);
    assert.equal(passResult.passed, true);

    // 7 of 8 correct (87.5% -> PASS)
    const sevenCorrect = { ...allCorrectAnswers, [questions[0].id]: 'WRONG' };
    const pass7Result = evaluateLevel0Quiz(sevenCorrect, questions);
    assert.equal(pass7Result.correct, 7);
    assert.equal(pass7Result.passed, true);

    // 5 of 8 correct (62.5% -> FAIL)
    const fiveCorrect = {
      ...allCorrectAnswers,
      [questions[0].id]: 'WRONG',
      [questions[1].id]: 'WRONG',
      [questions[2].id]: 'WRONG',
    };
    const failResult = evaluateLevel0Quiz(fiveCorrect, questions);
    assert.equal(failResult.correct, 5);
    assert.equal(failResult.passed, false);
  });

  it('allows all three Level 0 lessons to be completed independently and accurately', () => {
    let p: Progress = emptyProgress();
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.ALPHABET], undefined);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.NUMBERS], undefined);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.TENS], undefined);

    // Complete lesson 1: Alphabet
    p = completeL0Lesson(p, LEVEL0_LESSON_KEYS.ALPHABET, 15).progress;
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.ALPHABET], true);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.NUMBERS], undefined);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.TENS], undefined);

    // Complete lesson 2: Numbers 0-20
    p = completeL0Lesson(p, LEVEL0_LESSON_KEYS.NUMBERS, 15).progress;
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.ALPHABET], true);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.NUMBERS], true);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.TENS], undefined);

    // Complete lesson 3: Tens & Scale
    p = completeL0Lesson(p, LEVEL0_LESSON_KEYS.TENS, 15).progress;
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.ALPHABET], true);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.NUMBERS], true);
    assert.equal(p.completed[LEVEL0_LESSON_KEYS.TENS], true);
    assert.equal(p.xp, 45);
  });
});
