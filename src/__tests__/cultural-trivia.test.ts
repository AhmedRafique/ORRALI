import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CULTURAL_TRIVIA, getCulturalTrivia } from '../content/trivia';
import { LangCode } from '../types';

describe('European Cultural Etiquette & Trivia Engine (TDD)', () => {
  const languages: LangCode[] = ['fr', 'de', 'es'];

  it('contains verified cultural etiquette secrets for French, German, and Spanish', () => {
    for (const lang of languages) {
      const items = CULTURAL_TRIVIA[lang];
      assert.ok(items.length >= 4, `Expected at least 4 trivia items for ${lang}`);

      for (const item of items) {
        assert.equal(item.lang, lang);
        assert.ok(item.title.length > 5, 'Title should be informative');
        assert.ok(item.summary.length > 10, 'Summary should be clear');
        assert.ok(item.deepDive.length > 30, 'Deep dive should provide authentic cultural context');
        assert.ok(item.practicalTip.length > 15, 'Practical tip should give actionable native advice');
        assert.ok(
          ['etiquette', 'history', 'language_quirk', 'food_culture'].includes(item.category),
          `Valid category for ${item.id}`,
        );
      }
    }
  });

  it('retrieves deterministic cultural trivia with getCulturalTrivia', () => {
    const fr0 = getCulturalTrivia('fr', 0);
    const fr0Repeat = getCulturalTrivia('fr', 0);
    assert.equal(fr0.id, fr0Repeat.id);
    assert.equal(fr0.id, 'fr-bread-superstition');

    const de1 = getCulturalTrivia('de', 1);
    assert.equal(de1.id, 'de-ruhezeit-quiet-hours');

    const es0 = getCulturalTrivia('es', 0);
    assert.equal(es0.id, 'es-sobremesa');

    // Handles negative or large indexes gracefully
    const wrapped = getCulturalTrivia('fr', 4);
    assert.equal(wrapped.id, fr0.id);
  });
});
