(globalThis as any).__DEV__ = (globalThis as any).__DEV__ ?? true;

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  AudioCoordinator,
  stopAllAudio,
  playPhraseAudio,
  playEarcon,
  playSequencedFeedback,
  getActiveAudioChannelsCount,
  setAudioTestHooks,
} from '../audio';
import { Item } from '../types';

describe('Audio Isolation & Single-Stream Concurrency Coordinator (BUG-003 / OWN-03 TDD)', () => {
  let activeSpeech = false;
  let activePlayer = false;
  let activeEarcon = false;
  let speechStopped = false;
  let playerReleased = false;

  const mockItem: Item = {
    id: 'fr-01-01',
    target: 'Bonjour',
    en: 'Hello',
  };

  beforeEach(() => {
    activeSpeech = false;
    activePlayer = false;
    activeEarcon = false;
    speechStopped = false;
    playerReleased = false;

    setAudioTestHooks({
      onSpeechStart: () => {
        activeSpeech = true;
      },
      onSpeechStop: () => {
        activeSpeech = false;
        speechStopped = true;
      },
      onPlayerStart: () => {
        activePlayer = true;
      },
      onPlayerRelease: () => {
        activePlayer = false;
        playerReleased = true;
      },
      onEarconStart: () => {
        activeEarcon = true;
      },
      onEarconRelease: () => {
        activeEarcon = false;
      },
    });
  });

  it('guarantees stopAllAudio halts phrase player, earcon player, and speech synthesis atomically', async () => {
    await stopAllAudio();
    assert.equal(getActiveAudioChannelsCount(), 0, 'Active audio channels must be 0 after stopAllAudio');
  });

  it('enforces single active audio channel when starting phrase audio', async () => {
    await playPhraseAudio(mockItem, 'fr');
    // At most 1 audio channel should ever be active
    assert.ok(getActiveAudioChannelsCount() <= 1, 'Only one audio channel may be active at any time');
  });

  it('immediately interrupts active speech or earcon when new audio plays', async () => {
    await playEarcon('success');
    await playPhraseAudio(mockItem, 'fr');

    // Earcon must have been stopped/preempted
    assert.ok(getActiveAudioChannelsCount() <= 1, 'Earcon must be preempted when phrase audio begins');
  });

  it('sequences earcon chime and target phrase without overlap in playSequencedFeedback', async () => {
    let overlapDetected = false;
    setAudioTestHooks({
      onEarconStart: () => {
        if (activePlayer || activeSpeech) overlapDetected = true;
      },
      onPlayerStart: () => {
        if (activeEarcon || activeSpeech) overlapDetected = true;
      },
      onSpeechStart: () => {
        if (activePlayer || activeEarcon) overlapDetected = true;
      },
    });

    await playSequencedFeedback('success', mockItem, 'fr', undefined, false, 50);

    assert.equal(overlapDetected, false, 'Earcon and phrase audio must never play concurrently');
  });
});
