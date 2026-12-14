import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content';
import {
  buildCommuterQueue,
  resolveNextCommuterStep,
  resolveNextQueueIndex,
  formatCommuterTrackMeta,
  getCommuterPromptText,
} from '../commuterAudio';

describe('Commuter Audio Hands-Free Session Engine (TDD)', () => {
  const fr = courses.find((c) => c.code === 'fr')!;
  const items = fr.lessons[0].items;

  it('builds a queue and resolves step progression', () => {
    const queue = buildCommuterQueue(items, 5);
    assert.equal(queue.length, 5);

    let step = resolveNextCommuterStep('prompt_en', true);
    assert.equal(step, 'thinking_pause');

    step = resolveNextCommuterStep('thinking_pause', true);
    assert.equal(step, 'target_normal');

    step = resolveNextCommuterStep('target_normal', true);
    assert.equal(step, 'short_pause');

    step = resolveNextCommuterStep('short_pause', true);
    assert.equal(step, 'target_slow');

    step = resolveNextCommuterStep('target_slow', true);
    assert.equal(step, 'completed');
  });

  it('resolves next queue index with loop and non-loop boundaries', () => {
    assert.equal(resolveNextQueueIndex(0, 5, false), 1);
    assert.equal(resolveNextQueueIndex(3, 5, false), 4);
    assert.equal(resolveNextQueueIndex(4, 5, false), null);

    // Loop enabled
    assert.equal(resolveNextQueueIndex(4, 5, true), 0);
  });

  it('formats track metadata for lock-screen media notification', () => {
    const item = items[0];
    const meta = formatCommuterTrackMeta(item, 0, 10, 'fr');

    assert.equal(meta.title, item.target);
    assert.ok(meta.artist.includes('French Commuter Mode'));
    assert.equal(meta.album, 'Phrase 1 of 10');
    assert.ok(meta.description.includes(item.en));
  });

  it('formats clear natural English prompt text', () => {
    const prompt = getCommuterPromptText('fr', 'Good morning');
    assert.equal(prompt, 'How do you say in French: Good morning?');
  });
});
