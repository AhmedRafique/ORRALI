import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content';
import { auditAudioHealth } from '../audio/audioHealth';

describe('Audio Asset Health & Self-Healing Pre-flight (TDD)', () => {
  it('audits total items across European Triad curricula and verifies health', () => {
    const report = auditAudioHealth(courses);

    assert.ok(report.totalItems >= 540, 'Should audit at least 540 total curriculum phrases');
    assert.ok(report.mappedAudioCount >= 300, 'Should find extensive pre-rendered studio recordings');
    assert.ok(report.coverageRatio >= 0 && report.coverageRatio <= 1, 'Coverage ratio must be honest');
    assert.ok(report.earconsCount >= 3, 'All 3 core earcons must exist');
    assert.equal(report.healthy, report.unmappedIds.length === 0, 'Health reflects real unmapped IDs');
    assert.ok(report.diagnostics.length > 0);
  });
});
