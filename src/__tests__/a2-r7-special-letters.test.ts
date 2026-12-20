import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHABET_REGISTRY, SPECIAL_KEYBOARD_KEYS } from '../alphabet';
import { generateLevel0Quiz } from '../screens/level0/quizEngine';
import { LEVEL0_LESSON_KEYS } from '../screens/level0/constants';

describe('R7: Complete Alphabets with Accented Letters and Umlauts', () => {
  it('every special keyboard letter in French has a corresponding letter record', () => {
    const frLetters = ALPHABET_REGISTRY.fr;
    const frChars = new Set(
      frLetters.flatMap((l) => [l.char.toLowerCase(), l.uppercase.toLowerCase(), l.lowercase.toLowerCase()])
    );

    for (const key of SPECIAL_KEYBOARD_KEYS.fr) {
      if (['¿', '¡', '?', '!'].includes(key)) continue;
      assert.ok(
        frChars.has(key.toLowerCase()),
        `French special keyboard key "${key}" must have an alphabet letter record`
      );
    }
  });

  it('every special keyboard letter in German (ä, ö, ü, ß) has a corresponding letter record', () => {
    const deLetters = ALPHABET_REGISTRY.de;
    const deChars = new Set(
      deLetters.flatMap((l) => [l.char.toLowerCase(), l.uppercase.toLowerCase(), l.lowercase.toLowerCase()])
    );

    for (const key of SPECIAL_KEYBOARD_KEYS.de) {
      if (['¿', '¡', '?', '!'].includes(key)) continue;
      assert.ok(
        deChars.has(key.toLowerCase()),
        `German special keyboard key "${key}" must have an alphabet letter record`
      );
    }
  });

  it('verifies special letters have name, soundIpa, and 3 example words with Arabic translations', () => {
    const frSpecial = ALPHABET_REGISTRY.fr.filter((l) =>
      ['é', 'è', 'ê', 'ç'].includes(l.char.toLowerCase())
    );
    assert.ok(frSpecial.length >= 4);
    for (const l of frSpecial) {
      assert.ok(l.letterName.length > 0);
      assert.ok(l.soundIpa.length > 0);
      assert.equal(l.exampleWords.length, 3);
      for (const ex of l.exampleWords) {
        assert.ok(ex.word.length > 0);
        assert.ok(ex.translationAr.length > 0);
      }
    }

    const deSpecial = ALPHABET_REGISTRY.de.filter((l) =>
      ['ä', 'ö', 'ü', 'ß'].includes(l.char.toLowerCase())
    );
    assert.ok(deSpecial.length >= 4);
    for (const l of deSpecial) {
      assert.ok(l.letterName.length > 0);
      assert.ok(l.soundIpa.length > 0);
      assert.equal(l.exampleWords.length, 3);
      for (const ex of l.exampleWords) {
        assert.ok(ex.word.length > 0);
        assert.ok(ex.translationAr.length > 0);
      }
    }
  });
});
