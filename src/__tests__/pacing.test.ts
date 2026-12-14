import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content';
import { buildExercises } from '../exercises';

describe('Cognitive Lesson Pacing & Scaffolding Engine (TDD)', () => {
  const fr = courses.find((c) => c.code === 'fr')!;
  const de = courses.find((c) => c.code === 'de')!;
  const es = courses.find((c) => c.code === 'es')!;

  it('balances a 6-item lesson into 24 exercises instead of 36 to eliminate cognitive burnout', () => {
    const lesson = fr.lessons[0];
    assert.equal(lesson.items.length, 6);

    const exercises = buildExercises(fr, lesson.items, false);
    // 2 chunks of 3 items = 12 cards each = 24 total (down from 36)
    assert.equal(exercises.length, 24);

    // First card is always an intro card
    assert.equal(exercises[0].kind, 'intro');

    // Counts by kind
    const counts = exercises.reduce((acc, e) => {
      acc[e.kind] = (acc[e.kind] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    assert.equal(counts.intro, 6, 'All 6 items introduced');
    assert.equal(counts.choice, 6, 'All 6 items tested on recognition');
    assert.ok(counts.scramble >= 2, 'Scramble exercises present');
    assert.ok(counts.listen >= 2, 'Listen exercises present');
    assert.ok(counts.speak >= 2, 'Speak exercises present');
    assert.ok(counts.type >= 2, 'Type exercises present');
  });

  it('works symmetrically across German and Spanish curricula', () => {
    for (const course of [de, es]) {
      const lesson = course.lessons[0];
      const exercises = buildExercises(course, lesson.items, false);
      assert.equal(exercises.length, 24);

      const kinds = new Set(exercises.map((e) => e.kind));
      assert.ok(kinds.has('intro'));
      assert.ok(kinds.has('choice'));
      assert.ok(kinds.has('scramble'));
      assert.ok(kinds.has('listen'));
      assert.ok(kinds.has('speak'));
      assert.ok(kinds.has('type'));
    }
  });

  it('compacts review sessions into high-yield drills without intro cards', () => {
    const items = fr.lessons[0].items.slice(0, 3);
    const reviewExercises = buildExercises(fr, items, true);

    const kinds = new Set(reviewExercises.map((e) => e.kind));
    assert.ok(!kinds.has('intro'), 'Intro cards should be omitted in review');
    assert.ok(kinds.has('choice'));
    assert.ok(kinds.has('listen'));
    assert.ok(kinds.has('speak'));
    assert.ok(kinds.has('type'));
    assert.ok(reviewExercises.length < 15, 'Review should be fast and focused');
  });
});
