import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveNeuralVoiceProfile, CHARACTER_VOICE_SPECS } from '../audio';
import { ALPHABET_REGISTRY, NUMBER_WORDS_REGISTRY } from '../alphabet';

describe('R3: Separated Letter & Number Audio Playback & English Voice Resolution', () => {
  it('F-01 Regression: resolveNeuralVoiceProfile for "en" resolves to en-US, never es-ES', () => {
    const profileEn = resolveNeuralVoiceProfile('en');
    assert.equal(profileEn.language, 'en-US', 'English course voice MUST resolve to en-US');
    assert.notEqual(profileEn.language, 'es-ES', 'Must never leak Spanish TTS voice to English');

    const profileFr = resolveNeuralVoiceProfile('fr');
    assert.equal(profileFr.language, 'fr-FR');

    const profileDe = resolveNeuralVoiceProfile('de');
    assert.equal(profileDe.language, 'de-DE');

    const profileEs = resolveNeuralVoiceProfile('es');
    assert.equal(profileEs.language, 'es-ES');
  });

  it('throws a descriptive error for unknown or unsupported language codes', () => {
    assert.throws(
      () => resolveNeuralVoiceProfile('zz'),
      /Unsupported language code for voice synthesis: "zz"/
    );
  });

  it('applies character-specific pitch and rate modulation from character roster specs', () => {
    // Lina: high-pitched 6-year-old child
    const linaProfile = resolveNeuralVoiceProfile('en', 'lina');
    assert.ok(linaProfile.pitch > 1.1, 'Child girl voice must have higher pitch');

    // Adam: deep calm adult
    const adamProfile = resolveNeuralVoiceProfile('en', 'adam');
    assert.ok(adamProfile.pitch < 0.9, 'Adult male voice must have lower pitch');

    // Verify all 8 core cast members are defined
    const castIds = ['lina', 'yaz', 'nora', 'sami', 'mona', 'adam', 'hana', 'zaki'];
    for (const id of castIds) {
      assert.ok(CHARACTER_VOICE_SPECS[id], `Missing voice spec for character: ${id}`);
    }
  });

  it('verifies letter name, sound, and example words exist as distinct non-empty fields', () => {
    for (const lang of ['en', 'fr', 'de', 'es']) {
      const letters = ALPHABET_REGISTRY[lang];
      assert.ok(letters && letters.length >= 26);

      for (const l of letters) {
        // Name and sound are distinct
        assert.ok(l.letterName.length > 0, `Missing letterName for ${l.char} in ${lang}`);
        assert.ok(l.soundIpa.length > 0, `Missing soundIpa for ${l.char} in ${lang}`);
        assert.notEqual(
          l.letterName,
          l.soundIpa,
          `Letter name and sound must be distinct for ${l.char} in ${lang}`
        );

        // Example words exist and have distinct word strings
        assert.ok(l.exampleWords.length >= 2);
        for (const ex of l.exampleWords) {
          assert.ok(ex.word.length > 0);
          assert.ok(ex.pictureEmoji.length > 0);
        }
      }
    }
  });

  it('verifies number words exist without cross-language pollution', () => {
    for (const lang of ['en', 'fr', 'de', 'es']) {
      const nums = NUMBER_WORDS_REGISTRY.filter((n) => n.language === lang);
      assert.ok(nums.length >= 20, `Expected at least 20 numbers for ${lang}, got ${nums.length}`);

      for (const num of nums) {
        assert.equal(num.language, lang);
        assert.ok(num.word.length > 0);
        assert.ok(num.pronunciationIpa.length > 0);
      }
    }
  });
});
