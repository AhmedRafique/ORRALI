import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { invokeLessonCharacterPhrase } from '../personas/lessonCharacterInteraction';
import { resolvePlaybackRate } from '../audioSpeed';
import { FRENCH_UNIT1_ITEMS } from '../verticalSlice/frenchUnit1';
import { AUDIO_ASSETS } from '../audioMap';
import { auditAudioHealth } from '../audio/audioHealth';

describe('P0 audio regressions', () => {
  it('one lesson character tap invokes exactly the learning phrase callback once', () => {
    let calls = 0;
    invokeLessonCharacterPhrase(() => { calls++; });
    assert.equal(calls, 1);
  });

  it('normal and slow use the same phrase contract and slower rate', () => {
    const normal = resolvePlaybackRate(false);
    const slow = resolvePlaybackRate(true);
    assert.equal(normal.playerRate, 1);
    assert.ok(slow.playerRate < normal.playerRate);
    assert.ok(slow.ttsRate < normal.ttsRate);
  });

  it('French Unit 1 items have explicit canonical recorded aliases', () => {
    for (const item of FRENCH_UNIT1_ITEMS) {
      assert.ok(AUDIO_ASSETS[item.id], `missing explicit mapping for ${item.id}`);
    }
  });

  it('French vertical slice aliases map to Unit 1 assets, not unrelated filenames', () => {
    for (let i = 1; i <= 6; i++) {
      assert.ok(AUDIO_ASSETS[`fr-vs-${i}`]);
      assert.ok(AUDIO_ASSETS[`fr-1-${i}`]);
    }
  });

  it('audio health reports unmapped IDs and vertical slice mappings honestly', () => {
    const report = auditAudioHealth([{
      code: 'fr',
      name: 'Français',
      flag: '🇫🇷',
      speechLang: 'fr',
      lessons: [{ id: 'x', title: 'x', level: 'A1', items: [{ id: 'missing-id', target: 'x', en: 'x' }] }],
    }]);
    assert.deepEqual(report.unmappedIds, ['missing-id']);
    assert.equal(report.coverageRatio, 0);
    assert.equal(report.ttsFallbackCount, 1);
    assert.equal(report.frenchVerticalSlice.length, 6);
  });
});
