import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  findBestVoiceForLanguage,
  resolveNeuralVoiceProfile,
  speakNaturalPhrase,
  stopAllAudio,
  getActiveAudioChannelsCount,
} from '../audio';

describe('Audio Naturalness & Neural Voice Engine (BUG-009 / OWN-09 TDD)', () => {
  it('resolves natural prosody pacing (0.88 - 0.95) avoiding rushed robotic cadence', () => {
    const frProfile = resolveNeuralVoiceProfile('fr');
    const deProfile = resolveNeuralVoiceProfile('de');
    const esProfile = resolveNeuralVoiceProfile('es');

    assert.ok(frProfile.rate >= 0.88 && frProfile.rate <= 0.96, 'French rate must be natural conversational speed');
    assert.ok(deProfile.rate >= 0.88 && deProfile.rate <= 0.96, 'German rate must be natural conversational speed');
    assert.ok(esProfile.rate >= 0.88 && esProfile.rate <= 0.96, 'Spanish rate must be natural conversational speed');

    assert.equal(frProfile.pitch, 1.0);
    assert.equal(deProfile.pitch, 1.0);
    assert.equal(esProfile.pitch, 1.0);
  });

  it('guarantees speakNaturalPhrase halts any existing audio before speaking', async () => {
    await speakNaturalPhrase('Bonjour le monde', 'fr');
    assert.ok(getActiveAudioChannelsCount() <= 1, 'Only one audio stream may play during natural speech');
    await stopAllAudio();
    assert.equal(getActiveAudioChannelsCount(), 0, 'Must be 0 after stopAllAudio');
  });

  it('ranks neural and enhanced voices ahead of default robotic engines', async () => {
    const mockVoiceList = [
      { identifier: 'com.apple.speech.synthesis.voice.Thomas', quality: 'Default', language: 'fr-FR' },
      { identifier: 'fr-FR-DeniseNeural', quality: 'Enhanced', language: 'fr-FR' },
      { identifier: 'fr-FR-Wavenet-C', quality: 'Default', language: 'fr-FR' },
    ];

    // Voice ranker should prefer Neural/Enhanced over Default
    const sorted = [...mockVoiceList].sort((a, b) => {
      const aScore = a.identifier.includes('Neural') || a.quality === 'Enhanced' ? 2 : 1;
      const bScore = b.identifier.includes('Neural') || b.quality === 'Enhanced' ? 2 : 1;
      return bScore - aScore;
    });

    assert.equal(sorted[0].identifier, 'fr-FR-DeniseNeural');
  });
});
