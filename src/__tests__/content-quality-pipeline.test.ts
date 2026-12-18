import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContentItem,
  simulateQaBotPlaythrough,
  ContentMistakeReporter,
  COGNATE_WHITELIST,
  ManagedContentItem,
} from '../cqa';
import { courses } from '../content';

describe('Content Quality Assurance Pipeline & Automated QA Bot (ORR-CQA-001..014)', () => {
  const validItem: ManagedContentItem = {
    id: 'fr-01-01',
    language: 'fr',
    level: 'L1',
    target: 'Bonjour',
    en: 'Hello',
    ar: 'مرحبًا',
    partOfSpeech: 'greeting',
    state: 'published',
    auditTrail: [
      { action: 'create', author: 'linguist_01', timestamp: '2026-12-01T10:00:00Z' },
      { action: 'human_review', author: 'reviewer_fr', timestamp: '2026-12-02T12:00:00Z' },
      { action: 'publish', author: 'lead_curator', timestamp: '2026-12-03T14:00:00Z' },
    ],
  };

  it('ORR-CQA-001 & ORR-CQA-002: verifies valid published items pass and draft items are blocked', () => {
    const res = validateContentItem(validItem);
    assert.equal(res.isValid, true);
    assert.equal(res.errors.length, 0);

    const draftItem: ManagedContentItem = {
      ...validItem,
      state: 'draft',
    };
    const draftRes = validateContentItem(draftItem);
    assert.equal(draftRes.isValid, false);
    assert.ok(draftRes.errors.some((e) => e.includes('must be "published"')));
  });

  it('ORR-CQA-003: blocks items where target equals translation unless on true cognate whitelist', () => {
    // Illegitimate identical word (e.g. French 'gare' translated as 'gare')
    const badItem: ManagedContentItem = {
      ...validItem,
      id: 'fr-bad-01',
      target: 'Gare',
      en: 'Gare', // Untranslated
    };
    const badRes = validateContentItem(badItem);
    assert.equal(badRes.isValid, false);
    assert.ok(badRes.errors.some((e) => e.includes('identical to English translation')));

    // Legitimate whitelisted cognate (e.g. 'taxi', 'hotel', 'croissant')
    assert.ok(COGNATE_WHITELIST.has('taxi'));
    assert.ok(COGNATE_WHITELIST.has('croissant'));

    const cognateItem: ManagedContentItem = {
      ...validItem,
      id: 'fr-cog-01',
      target: 'Taxi',
      en: 'Taxi',
    };
    const cogRes = validateContentItem(cognateItem);
    assert.equal(cogRes.isValid, true);
  });

  it('ORR-CQA-008: "Report a mistake" engine logs reports with 48h SLA triage deadline', () => {
    const reporter = new ContentMistakeReporter();
    const report = reporter.submitReport({
      itemId: 'fr-1-2',
      exerciseKind: 'speak',
      reportedBy: 'learner_42',
      category: 'audio',
      userComment: 'Audio ends 0.2s early on final consonant.',
    });

    assert.ok(report.reportId.startsWith('rep_'));
    assert.equal(report.status, 'open');
    assert.ok(report.slaDeadline.length > 0);

    // Verify 48-hour SLA calculation
    const createdTime = new Date(report.createdAt).getTime();
    const slaTime = new Date(report.slaDeadline).getTime();
    const diffHours = Math.round((slaTime - createdTime) / (1000 * 60 * 60));
    assert.equal(diffHours, 48);

    // Resolution
    assert.equal(reporter.resolveReport(report.reportId), true);
    assert.equal(reporter.getReports()[0].status, 'resolved');
  });

  it('ORR-CQA-009: automated QA Bot plays complete curriculum across French, German, and Spanish with zero failures', () => {
    for (const course of courses) {
      const qaResult = simulateQaBotPlaythrough(course);

      assert.ok(
        qaResult.totalExercisesTested >= 360,
        `QA Bot must test all exercises in ${course.code} (tested ${qaResult.totalExercisesTested})`
      );
      assert.equal(
        qaResult.failCount,
        0,
        `QA Bot found ${qaResult.failCount} failures in ${course.code}: ${qaResult.failures.join(', ')}`
      );
      assert.equal(qaResult.passCount, qaResult.totalExercisesTested);
    }
  });
});
