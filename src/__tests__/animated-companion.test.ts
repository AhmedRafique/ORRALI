import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveQuestionCompanionTheme } from '../personas/companionIllustrations';

describe('Animated Cultural Companion Engine (TDD)', () => {
  it('resolves authentic European character profiles with accessories', () => {
    // French (Pierre)
    const fr = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(fr.characterId, 'pierre');
    assert.equal(fr.name, 'Pierre');
    assert.equal(fr.role, 'Parisian Host');
    assert.ok(fr.accessoryEmoji);

    // German (Julia)
    const de = resolveQuestionCompanionTheme({
      courseCode: 'de',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(de.characterId, 'julia');
    assert.equal(de.name, 'Julia');
    assert.equal(de.role, 'Bavarian Guide');
    assert.ok(de.accessoryEmoji);

    // Spanish (Mateo)
    const es = resolveQuestionCompanionTheme({
      courseCode: 'es',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(es.characterId, 'mateo');
    assert.equal(es.name, 'Mateo');
    assert.equal(es.role, 'Market Merchant');
    assert.ok(es.accessoryEmoji);
  });

  it('cycles through regional personas per language for variety', () => {
    const claire = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 1,
    });
    assert.equal(claire.characterId, 'claire');
    assert.equal(claire.role, 'Station Conductor');

    const hans = resolveQuestionCompanionTheme({
      courseCode: 'de',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 1,
    });
    assert.equal(hans.characterId, 'hans');
    assert.equal(hans.role, 'ICE Conductor');
  });

  it('resolves celebratory pose on correct and encouraging pose on incorrect', () => {
    const correctTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'correct',
    });
    assert.equal(correctTheme.pose, 'celebrating');
    assert.ok(correctTheme.dialogueExclamation.includes('Magnifique'));

    const incorrectTheme = resolveQuestionCompanionTheme({
      courseCode: 'de',
      exerciseKind: 'choice',
      state: 'incorrect',
    });
    assert.equal(incorrectTheme.pose, 'encouraging');
    assert.ok(incorrectTheme.dialogueExclamation.includes('Fast geschafft'));
  });
});
