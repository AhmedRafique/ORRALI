import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CONTRASTIVE_PAIRS, diagnoseConfusion } from '../grammar/confusionRadar';

describe('Contrastive Linguistic Confusion Radar (TDD)', () => {
  it('diagnoses French savoir vs connaître and amener vs apporter', () => {
    const resSavoir = diagnoseConfusion('Je ne sais pas où il habite', 'fr');
    assert.ok(resSavoir);
    assert.equal(resSavoir.id, 'fr_savoir_connaitre');
    assert.ok(resSavoir.ruleTitle.includes('Savoir'));

    const resAmener = diagnoseConfusion('J’amène mon frère', 'fr');
    assert.ok(resAmener);
    assert.equal(resAmener.id, 'fr_amener_apporter');
  });

  it('diagnoses German kennen vs wissen and stellen vs legen', () => {
    const resKennen = diagnoseConfusion('Ich kenne dieses Museum sehr gut', 'de');
    assert.ok(resKennen);
    assert.equal(resKennen.id, 'de_kennen_wissen');

    const resStellen = diagnoseConfusion('Ich stelle das Glas auf den Tisch', 'de');
    assert.ok(resStellen);
    assert.equal(resStellen.id, 'de_stellen_legen');
  });

  it('diagnoses Spanish ser vs estar and por vs para', () => {
    const resSer = diagnoseConfusion('Ella es doctora en Barcelona', 'es');
    assert.ok(resSer);
    assert.equal(resSer.id, 'es_ser_estar');

    const resPor = diagnoseConfusion('Muchas gracias por la comida', 'es');
    assert.ok(resPor);
    assert.equal(resPor.id, 'es_por_para');
  });

  it('returns null when text contains no known contrastive trigger words', () => {
    const res = diagnoseConfusion('The quick brown fox jumps over the lazy dog', 'fr');
    assert.equal(res, null);
  });
});
