import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveDynamicFeedback,
  getDynamicQuipPoolSize,
  resetFeedbackRecencyBuffer,
} from '../personas/dynamicFeedback';
import { LangCode } from '../types';

describe('Context-Aware Dynamic Feedback Engine (BUG-005 / OWN-05 TDD)', () => {
  beforeEach(() => {
    resetFeedbackRecencyBuffer();
  });

  it('guarantees rich pedagogical variety with at least 25 messages per language', () => {
    for (const lang of ['fr', 'de', 'es'] as LangCode[]) {
      const poolSize = getDynamicQuipPoolSize(lang);
      assert.ok(
        poolSize >= 25,
        `Language ${lang} must have at least 25 distinct pedagogical messages (found ${poolSize})`
      );
    }
  });

  it('adapts feedback dynamically to combo heat milestones (3x, 5x, 8x)', () => {
    const feedback1 = resolveDynamicFeedback({
      lang: 'fr',
      state: 'correct',
      comboCount: 1,
      characterId: 'pierre',
    });

    const feedback5x = resolveDynamicFeedback({
      lang: 'fr',
      state: 'correct',
      comboCount: 5,
      characterId: 'pierre',
    });

    assert.ok(feedback1.text.length > 0);
    assert.ok(feedback5x.text.length > 0);
    assert.ok(
      feedback5x.text.includes('5') ||
        feedback5x.text.includes('feu') ||
        feedback5x.text.includes('série') ||
        feedback5x.category === 'combo_heat',
      'High combo must trigger high-energy combo heat feedback'
    );
  });

  it('adapts feedback constructively on mistakes without generic repetition', () => {
    const errorFeedback1 = resolveDynamicFeedback({
      lang: 'de',
      state: 'incorrect',
      comboCount: 0,
      characterId: 'julia',
    });

    const errorFeedback2 = resolveDynamicFeedback({
      lang: 'de',
      state: 'incorrect',
      comboCount: 0,
      characterId: 'julia',
    });

    assert.ok(errorFeedback1.text.length > 0);
    assert.ok(errorFeedback2.text.length > 0);
    // Recency filter must ensure consecutive mistakes receive different advice
    assert.notEqual(
      errorFeedback1.text,
      errorFeedback2.text,
      'Consecutive mistakes must receive varied, constructive feedback'
    );
  });

  it('strictly avoids recent repeats across 10 consecutive feedback draws', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const res = resolveDynamicFeedback({
        lang: 'es',
        state: 'waiting',
        comboCount: 2,
        characterId: 'mateo',
      });
      assert.ok(!seen.has(res.text), `Message "${res.text}" was repeated within 10 draws!`);
      seen.add(res.text);
    }
    assert.equal(seen.size, 10, 'All 10 draws must be unique');
  });
});
