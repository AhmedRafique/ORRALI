import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { allCourses } from '../content';
import { getMeaning } from '../content/arabicTranslations';

describe('R4: Arabic Translations for All Curriculum Items & getMeaning Helper', () => {
  it('retrieves Arabic translation when instructionLang is "ar"', () => {
    const itemWithAr = { id: 'test-1', en: 'Hello', ar: 'مرحبًا' };
    assert.equal(getMeaning(itemWithAr, 'ar'), 'مرحبًا');
    assert.equal(getMeaning(itemWithAr, 'en'), 'Hello');
  });

  it('retrieves from ARABIC_ITEM_TRANSLATIONS dictionary when item.ar is absent', () => {
    const itemWithoutAr = { id: 'fr-1-1', en: 'Hello' };
    const arMeaning = getMeaning(itemWithoutAr, 'ar');
    assert.ok(arMeaning && arMeaning.length > 0);
    assert.ok(arMeaning.includes('مرحبًا') || arMeaning.includes('صباح الخير'));
  });

  it('ensures all 582 items across all 4 courses have non-empty Arabic translations', () => {
    let checkedCount = 0;
    for (const course of allCourses) {
      for (const lesson of course.lessons) {
        for (const item of lesson.items) {
          checkedCount++;
          const ar = getMeaning(item, 'ar');
          assert.ok(
            ar && ar.trim().length > 0,
            `Item ${item.id} (${course.code}) lacks Arabic translation`
          );
          assert.ok(
            !ar.startsWith('[ARABIC PENDING]'),
            `Item ${item.id} has pending placeholder`
          );
        }
      }
    }
    assert.equal(checkedCount, 582, 'Expected exactly 582 items audited across all 4 courses');
  });
});
