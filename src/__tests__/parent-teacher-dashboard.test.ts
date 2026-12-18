import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  MultiProfileRegistry,
  generateParentGateChallenge,
  verifyParentGateChallenge,
  isWithinQuietHours,
  isDailyTimeLimitReached,
  exportTeacherRosterCsv,
  exportChildProfileDataPackage,
  LearnerProfile,
} from '../parentDashboard';
import { emptyProgress } from '../streak';

describe('Parent Dashboard, Gate & Child Protection (ORR-PAR-001..010, ORR-SEC-001..005)', () => {
  let registry: MultiProfileRegistry;

  const mockProfile = (id: string, name: string): LearnerProfile => ({
    id,
    name,
    ageBand: 'kids',
    birthYear: 2017,
    targetLang: 'fr',
    uiLang: 'en',
    dailyLimitMinutes: 15,
    quietHours: { enabled: true, startHour: 20, endHour: 8 },
    parentConsentVerified: true,
    consentTimestamp: '2026-12-18T10:00:00.000Z',
    createdAt: '2026-12-18T10:00:00.000Z',
  });

  beforeEach(() => {
    registry = new MultiProfileRegistry();
  });

  it('ORR-ONB-012: supports up to 6 learner profiles per device and safely caps further additions', () => {
    for (let i = 1; i <= 6; i++) {
      const res = registry.addProfile(mockProfile(`prof_${i}`, `Learner ${i}`));
      assert.equal(res.success, true);
    }
    assert.equal(registry.getProfilesCount(), 6);

    // 7th profile should be rejected
    const overLimit = registry.addProfile(mockProfile('prof_7', 'Learner 7'));
    assert.equal(overLimit.success, false);
    assert.ok(overLimit.error?.includes('Maximum profile limit reached'));
  });

  it('ORR-ONB-006 & ORR-MON-002: generates adult parent gate challenge and validates answers', () => {
    const challenge = generateParentGateChallenge();
    assert.ok(challenge.prompt.includes('Adult verification'));
    assert.ok(challenge.expectedAnswer >= 12);

    // Correct answer passes
    const pass = verifyParentGateChallenge(challenge, challenge.expectedAnswer);
    assert.equal(pass, true);

    // Random incorrect toddler tap fails
    const fail = verifyParentGateChallenge(challenge, challenge.expectedAnswer + 1);
    assert.equal(fail, false);
  });

  it('ORR-PAR-003 & ORR-ONB-016: enforces quiet hours between 20:00 and 08:00', () => {
    const quietConfig = { enabled: true, startHour: 20, endHour: 8 };

    assert.equal(isWithinQuietHours(21, quietConfig), true, '21:00 is within quiet hours');
    assert.equal(isWithinQuietHours(23, quietConfig), true, '23:00 is within quiet hours');
    assert.equal(isWithinQuietHours(3, quietConfig), true, '03:00 is within quiet hours');
    assert.equal(isWithinQuietHours(7, quietConfig), true, '07:00 is within quiet hours');

    assert.equal(isWithinQuietHours(10, quietConfig), false, '10:00 is during active hours');
    assert.equal(isWithinQuietHours(14, quietConfig), false, '14:00 is during active hours');
  });

  it('ORR-PAR-003: flags when child reaches daily screen time limit', () => {
    assert.equal(isDailyTimeLimitReached(10, 15), false);
    assert.equal(isDailyTimeLimitReached(15, 15), true);
    assert.equal(isDailyTimeLimitReached(20, 15), true);
  });

  it('ORR-PAR-004: exports student progress roster to standard teacher CSV', () => {
    const roster = [
      {
        studentName: 'Yara Ahmed',
        profileId: 'prof_01',
        currentLevel: 'L1 A1',
        completedUnitsCount: 8,
        totalXp: 350,
        averageAccuracyPercent: 94,
        lastActiveDate: '2026-12-18',
      },
      {
        studentName: 'Tarek Omar',
        profileId: 'prof_02',
        currentLevel: 'L2 A2',
        completedUnitsCount: 14,
        totalXp: 620,
        averageAccuracyPercent: 91,
        lastActiveDate: '2026-12-18',
      },
    ];

    const csv = exportTeacherRosterCsv(roster);
    assert.ok(csv.includes('Student Name,Profile ID,Current Level'));
    assert.ok(csv.includes('"Yara Ahmed",prof_01,L1 A1,8,350,94%,2026-12-18'));
    assert.ok(csv.includes('"Tarek Omar",prof_02,L2 A2,14,620,91%,2026-12-18'));
  });

  it('ORR-PAR-007, ORR-PAR-008 & ORR-DAT-009: supports parental consent withdrawal, GDPR export package, and instant profile erasure', () => {
    const p = mockProfile('prof_del', 'Sami');
    registry.addProfile(p);
    assert.equal(registry.getProfilesCount(), 1);

    // Consent update / withdrawal
    assert.equal(registry.updateConsent('prof_del', false), true);
    assert.equal(registry.getActiveProfile()?.parentConsentVerified, false);

    // Data export package
    const exportJson = exportChildProfileDataPackage(p, emptyProgress());
    assert.ok(exportJson.includes('GDPR / COPPA / Law 151 of 2020'));
    assert.ok(exportJson.includes('prof_del'));

    // Immediate local profile deletion
    const deleted = registry.deleteProfile('prof_del');
    assert.equal(deleted, true);
    assert.equal(registry.getProfilesCount(), 0);
  });
});
