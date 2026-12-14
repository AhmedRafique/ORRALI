import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTER_VOICE_PROFILES,
  getCharacterVoiceLine,
  speakCharacterLine,
  VoiceOccasion,
} from '../audio/characterVoice';

describe('Expressive European Character Voice Engine (TDD)', () => {
  const characters = ['pierre', 'claire', 'julia', 'hans', 'mateo', 'lucia'];
  const occasions: VoiceOccasion[] = ['greeting', 'celebration', 'encouragement', 'wisdom'];

  it('verifies all key European characters have voice profiles and audio lines', () => {
    for (const charId of characters) {
      const profile = CHARACTER_VOICE_PROFILES[charId];
      assert.ok(profile, `Profile for ${charId} must exist`);
      assert.ok(['fr', 'de', 'es'].includes(profile.lang), `Language for ${charId} must be FR/DE/ES`);
      assert.ok(profile.speechLang.includes('-'), `Valid BCP-47 speech code for ${charId}`);
      assert.ok(profile.pitch > 0 && profile.pitch <= 1.5, `Valid pitch for ${charId}`);
      assert.ok(profile.rate > 0 && profile.rate <= 1.5, `Valid rate for ${charId}`);

      for (const occ of occasions) {
        const line = getCharacterVoiceLine(charId, occ, 0);
        assert.ok(line.text.length > 5, `Voice line text for ${charId} [${occ}] must be non-empty`);
        assert.ok(line.enTranslation.length > 5, `Translation for ${charId} [${occ}] must be non-empty`);
      }
    }
  });

  it('cycles through alternative voice lines deterministically by index', () => {
    const pierre0 = getCharacterVoiceLine('pierre', 'celebration', 0);
    const pierre1 = getCharacterVoiceLine('pierre', 'celebration', 1);
    assert.notEqual(pierre0.text, pierre1.text, 'Different indexes should yield distinct lines');

    // Repeats predictably on wrap-around
    const pierre0Repeat = getCharacterVoiceLine('pierre', 'celebration', 2);
    assert.equal(pierre0.text, pierre0Repeat.text);
  });

  it('safely handles speakCharacterLine without unhandled exceptions', async () => {
    const line = await speakCharacterLine('julia', 'greeting', 0);
    assert.ok(line.text.includes('Servus') || line.text.includes('Guten Tag'));
  });
});
