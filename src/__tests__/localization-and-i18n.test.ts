import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  t,
  formatNumber,
  isRtlLanguage,
  getTextDirection,
  pseudoLocalize,
  validateStringTableCompleteness,
  ENGLISH_STRINGS,
  ARABIC_STRINGS,
} from '../i18n';

describe('Localization, ICU Plurals & Arabic RTL Engine (ORR-LOC-001 .. ORR-LOC-008)', () => {
  it('ORR-LOC-001 & ORR-LOC-002: string tables have 100% key parity between English and Arabic without missing keys', () => {
    const check = validateStringTableCompleteness();
    assert.equal(check.isComplete, true, `Missing Arabic translations for: ${check.missingKeys.join(', ')}`);
    assert.ok(Object.keys(ENGLISH_STRINGS).length >= 20);
    assert.equal(Object.keys(ENGLISH_STRINGS).length, Object.keys(ARABIC_STRINGS).length);
  });

  it('ORR-LOC-003: formats ICU plural strings correctly for singular and plural counts', () => {
    // English singular & plural
    const enOne = t('streak_active', 'en', { count: 1 });
    assert.equal(enOne, '1 Day Streak');

    const enFive = t('streak_active', 'en', { count: 5 });
    assert.equal(enFive, '5 Day Streak');

    // Arabic singular & plural
    const arOne = t('streak_active', 'ar', { count: 1 });
    assert.equal(arOne, 'يوم واحد متتالي');

    const arFive = t('streak_active', 'ar', { count: 5 });
    assert.equal(arFive, '5 أيام متتالية');
  });

  it('ORR-LOC-005: converts numbers to Eastern Arabic numerals when requested', () => {
    assert.equal(formatNumber(123, 'western'), '123');
    assert.equal(formatNumber(123, 'eastern_arabic'), '١٢٣');
    assert.equal(formatNumber(2026, 'eastern_arabic'), '٢٠٢٦');
    assert.equal(formatNumber(0, 'eastern_arabic'), '٠');
  });

  it('ORR-LOC-008: pseudo-localization expands string length by >= 40% to expose UI clipping', () => {
    const original = 'Welcome to ORRALI';
    const pseudo = pseudoLocalize(original);

    assert.ok(pseudo.length >= original.length * 1.4, 'Pseudo string must expand by >= 40%');
    assert.ok(pseudo.startsWith('[') && pseudo.endsWith(']'));
    assert.ok(pseudo.includes('é') || pseudo.includes('Á') || pseudo.includes('í'));
  });

  it('ORR-ACC-009 & ORR-ALP-017: correctly identifies RTL language and mixed script direction', () => {
    assert.equal(isRtlLanguage('ar'), true);
    assert.equal(isRtlLanguage('en'), false);

    assert.equal(getTextDirection('مرحبًا بك'), 'rtl');
    assert.equal(getTextDirection('Bonjour à tous'), 'ltr');
    assert.equal(getTextDirection('Guten Tag'), 'ltr');
  });
});
