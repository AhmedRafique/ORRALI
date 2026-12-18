import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALPHABET_REGISTRY,
  MINIMAL_PAIRS_REGISTRY,
  NUMBER_WORDS_REGISTRY,
  SPECIAL_KEYBOARD_KEYS,
  ARABIC_L1_CONTRASTS,
  segmentSyllables,
  validateStrokeOrder,
  isL0AlphabetMastered,
} from '../alphabet';
import { emptyProgress } from '../streak';
import { Progress } from '../types';

describe('Alphabet & Phonics Literacy Foundations (ORR-ALP-001 .. ORR-ALP-018)', () => {
  it('ORR-ALP-001 & ORR-ALP-002: L0 teaches letter names, sound IPA, and >= 3 example words with picture emoji and translations', () => {
    for (const lang of ['en', 'fr', 'de', 'es']) {
      const letters = ALPHABET_REGISTRY[lang];
      assert.ok(letters && letters.length > 0, `Language ${lang} must have registered letters`);

      for (const letter of letters) {
        assert.ok(letter.letterName.length > 0, `Letter ${letter.char} must have a spoken letter name`);
        assert.ok(letter.soundIpa.length > 0, `Letter ${letter.char} must have an IPA sound`);
        assert.ok(letter.exampleWords.length >= 3, `Letter ${letter.char} must have >= 3 example words`);

        for (const ex of letter.exampleWords) {
          assert.ok(ex.word.length > 0);
          assert.ok(ex.translationEn.length > 0);
          assert.ok(ex.translationAr.length > 0, `Example ${ex.word} must have Arabic translation`);
          assert.ok(ex.pictureEmoji.length > 0, `Example ${ex.word} must have picture emoji`);
          assert.ok(ex.phonetic.length > 0, `Example ${ex.word} must have phonetic pronunciation`);
        }
      }
    }
  });

  it('ORR-ALP-004: validates finger stroke order and stroke direction', () => {
    const letterA = ALPHABET_REGISTRY.en[0];
    assert.equal(letterA.char, 'A');

    // Correct stroke sequence
    const correctStrokes = [
      { strokeIndex: 1, direction: 'down' },
      { strokeIndex: 2, direction: 'down' },
      { strokeIndex: 3, direction: 'horizontal_right' },
    ];
    const passResult = validateStrokeOrder(letterA.strokes, correctStrokes);
    assert.equal(passResult.valid, true);

    // Reversed stroke direction error
    const wrongStrokes = [
      { strokeIndex: 1, direction: 'up' }, // Wrong direction
      { strokeIndex: 2, direction: 'down' },
      { strokeIndex: 3, direction: 'horizontal_right' },
    ];
    const failResult = validateStrokeOrder(letterA.strokes, wrongStrokes);
    assert.equal(failResult.valid, false);
    assert.equal(failResult.errorStep, 1);
    assert.ok(failResult.hint?.includes('down'));
  });

  it('ORR-ALP-007: minimal-pair listening discrimination registry for confusable sounds', () => {
    assert.ok(MINIMAL_PAIRS_REGISTRY.length >= 6);

    for (const mp of MINIMAL_PAIRS_REGISTRY) {
      assert.ok(mp.soundA.length > 0);
      assert.ok(mp.soundB.length > 0);
      assert.notEqual(mp.soundA, mp.soundB);
      assert.notEqual(mp.wordA, mp.wordB);
      assert.ok(mp.confusableNote.length > 10, 'Must have pedagogical distinction guidance');
    }
  });

  it('ORR-ALP-008: in-app keyboard provides all target diacritics and special characters', () => {
    // French diacritics
    assert.ok(SPECIAL_KEYBOARD_KEYS.fr.includes('é'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.fr.includes('è'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.fr.includes('ç'));

    // German umlauts and eszett
    assert.ok(SPECIAL_KEYBOARD_KEYS.de.includes('ä'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.de.includes('ö'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.de.includes('ü'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.de.includes('ß'));

    // Spanish inverted punctuation and tildes
    assert.ok(SPECIAL_KEYBOARD_KEYS.es.includes('ñ'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.es.includes('¿'));
    assert.ok(SPECIAL_KEYBOARD_KEYS.es.includes('¡'));
  });

  it('ORR-ALP-011: numbers 0-100 taught in digits, words, and IPA audio', () => {
    for (const lang of ['en', 'fr', 'de', 'es']) {
      const numbers = NUMBER_WORDS_REGISTRY.filter((n) => n.language === lang);
      assert.ok(numbers.length >= 5, `Must have numbers registered for ${lang}`);

      const zero = numbers.find((n) => n.digit === 0);
      const hundred = numbers.find((n) => n.digit === 100);
      assert.ok(zero, `Must have 0 for ${lang}`);
      assert.ok(hundred, `Must have 100 for ${lang}`);
    }
  });

  it('ORR-ALP-013: syllable awareness through clapping and segmenting', () => {
    const word1 = segmentSyllables('banana');
    assert.equal(word1.clapCount, 3);
    assert.equal(word1.syllables.length, 3);

    const word2 = segmentSyllables('cat');
    assert.equal(word2.clapCount, 1);

    const word3 = segmentSyllables('chocolate');
    assert.ok(word3.clapCount >= 3);
  });

  it('ORR-ALP-015: L0 mastery gate requires bidirectional mastery per P-01', () => {
    const progress: Progress = {
      ...emptyProgress(),
      cards: {
        alp_audio_en_a: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
        alp_letter_en_a: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
        alp_audio_en_b: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
        alp_letter_en_b: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
        alp_audio_en_c: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
        alp_letter_en_c: { reps: 3, interval: 3, ease: 2.5, due: 1000 },
      },
    };

    const result = isL0AlphabetMastered(progress, 'en');
    assert.equal(result.isMastered, true);
    assert.equal(result.masteredLettersCount, 3);
    assert.equal(result.totalLettersCount, 3);
  });

  it('ORR-ALP-016: L1-contrast tables for native Arabic speakers', () => {
    assert.ok(ARABIC_L1_CONTRASTS.en.length >= 3);
    const pbPair = ARABIC_L1_CONTRASTS.en.find((c) => c.pair.includes('/p/ vs /b/'));
    assert.ok(pbPair);
    assert.ok(pbPair.practiceWords.length >= 3);

    const vfPair = ARABIC_L1_CONTRASTS.en.find((c) => c.pair.includes('/v/ vs /f/'));
    assert.ok(vfPair);

    const frNasal = ARABIC_L1_CONTRASTS.fr.find((c) => c.pair.includes('nasal'));
    assert.ok(frNasal);
  });
});
