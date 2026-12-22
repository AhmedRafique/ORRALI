import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_MASCOTS } from '../personas/curatedMascots';
import { resolveQuestionCompanionTheme } from '../personas/companionIllustrations';

describe('Global Mascot & Companion Personalization (TDD)', () => {
  it('provides complete roster of working companions across all supported languages', () => {
    assert.ok(CURATED_MASCOTS.length >= 8);
    for (const mascot of CURATED_MASCOTS) {
      assert.ok(mascot.id.length > 0);
      assert.ok(mascot.name.length > 0);
      assert.ok(mascot.role.length > 0);
      assert.ok(mascot.avatar.length > 0);
      assert.ok(mascot.personality.length > 0);
      assert.ok(mascot.description.length > 0);
      assert.ok(mascot.accessory.length > 0);
    }
  });

  it('resolves default course companions when no custom mascot is specified', () => {
    const fr = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(fr.characterId, 'pierre');

    const de = resolveQuestionCompanionTheme({
      courseCode: 'de',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
    });
    assert.equal(de.characterId, 'julia');
  });

  it('honors user preferredMascotId override when character matches language pool', () => {
    const claireTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
      preferredMascotId: 'claire',
    });
    assert.equal(claireTheme.characterId, 'claire');
    assert.equal(claireTheme.name, 'Claire');

    const hansTheme = resolveQuestionCompanionTheme({
      courseCode: 'de',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
      preferredMascotId: 'hans',
    });
    assert.equal(hansTheme.characterId, 'hans');
    assert.equal(hansTheme.name, 'Hans');
  });

  it('honors user selected mascot across courses without silent fallback', () => {
    const companionTheme = resolveQuestionCompanionTheme({
      courseCode: 'fr',
      exerciseKind: 'choice',
      state: 'waiting',
      characterIndex: 0,
      preferredMascotId: 'julia', // User selected Julia as their companion
    });
    assert.equal(companionTheme.characterId, 'julia'); // Genuinely accompanies learner
    assert.equal(companionTheme.name, 'Julia');
  });
});
