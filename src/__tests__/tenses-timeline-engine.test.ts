import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MASTER_TENSE_REGISTRY,
  classifyMorphologicalError,
  generateTenseContrastDrill,
  calculateTenseMasteryHeatmap,
  buildWordOrderChunks,
} from '../tenses';
import { emptyProgress } from '../streak';
import { Progress } from '../types';

describe('Tenses, Timelines & Morphological Analyzer (ORR-TNS-001..012, ORR-GRM-020..024)', () => {
  it('ORR-TNS-001 & ORR-TNS-002: master tense registry provides timeline coordinates, formulas, and time signal words', () => {
    assert.ok(MASTER_TENSE_REGISTRY.length >= 10);

    for (const tense of MASTER_TENSE_REGISTRY) {
      assert.ok(tense.id.length > 0);
      assert.ok(tense.name.length > 0);
      assert.ok(tense.timeline.xPercent >= 0 && tense.timeline.xPercent <= 100);
      assert.ok(tense.formulaAffirmative.length > 0);
      assert.ok(tense.formulaNegative.length > 0);
      assert.ok(tense.timeSignalWords.length >= 2, `Tense ${tense.id} must have time signal words`);
      assert.ok(tense.usageCases.length >= 1);
    }
  });

  it('ORR-TNS-005: generates contrast drills with time signals and pedagogical justification', () => {
    const drill = generateTenseContrastDrill('en_present_simple', 'en_present_continuous');
    assert.ok(drill.prompt.includes('She _____'));
    assert.ok(drill.correctAnswer.length > 0);
    assert.ok(drill.distractorAnswer.length > 0);
    assert.ok(drill.pedagogicalJustification.includes('demands Present Simple'));
  });

  it('ORR-TNS-009: calculates tense mastery heatmap with status and stability percentage', () => {
    const progress: Progress = {
      ...emptyProgress(),
      cards: {
        tns_en_present_simple: { reps: 4, interval: 4, ease: 2.5, due: 1000 },
        tns_en_past_simple: { reps: 1, interval: 1, ease: 2.0, due: 1000 },
      },
    };

    const heatmap = calculateTenseMasteryHeatmap(progress, [
      'en_present_simple',
      'en_past_simple',
      'en_future_simple',
    ]);

    assert.equal(heatmap.en_present_simple.masteryStatus, 'mastered');
    assert.equal(heatmap.en_present_simple.scorePercent, 95);

    assert.equal(heatmap.en_past_simple.masteryStatus, 'learning');
    assert.equal(heatmap.en_past_simple.scorePercent, 25);

    assert.equal(heatmap.en_future_simple.masteryStatus, 'untested');
    assert.equal(heatmap.en_future_simple.scorePercent, 0);
  });

  it('ORR-GRM-020 & ORR-GRM-021: classifies morphological errors with specific rule references', () => {
    // 1. Missing word
    const missingRes = classifyMorphologicalError('She speaks French fluently', 'She speaks French');
    assert.equal(missingRes.errorType, 'missing_word');
    assert.equal(missingRes.expectedWord, 'fluently');

    // 2. Word order error
    const orderRes = classifyMorphologicalError('She speaks French fluently', 'She French speaks fluently');
    assert.equal(orderRes.errorType, 'word_order');
    assert.ok(orderRes.ruleReference.includes('SYNTAX'));

    // 3. Article error
    const articleRes = classifyMorphologicalError('She took the train', 'She took a train');
    assert.equal(articleRes.errorType, 'article');
    assert.equal(articleRes.expectedWord, 'the');

    // 4. Preposition error
    const prepRes = classifyMorphologicalError('He goes to Paris', 'He goes in Paris');
    assert.equal(prepRes.errorType, 'preposition');
    assert.equal(prepRes.expectedWord, 'to');

    // 5. Flawless match
    const perfectRes = classifyMorphologicalError('She speaks French fluently', 'She speaks French fluently');
    assert.equal(perfectRes.errorType, 'none');
  });

  it('ORR-GRM-024: word-order sentence builder creates colored grammar role chunks', () => {
    const chunks = buildWordOrderChunks([
      { text: 'The teacher', role: 'subject' },
      { text: 'explains', role: 'verb' },
      { text: 'the rule', role: 'object' },
      { text: 'in Paris', role: 'prepositional' },
    ]);

    assert.equal(chunks.length, 4);
    assert.equal(chunks[0].role, 'subject');
    assert.ok(chunks[0].colorToken.startsWith('#'));
    assert.equal(chunks[1].role, 'verb');
    assert.equal(chunks[2].role, 'object');
    assert.equal(chunks[3].role, 'prepositional');
  });
});
