import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  clearTelemetry,
  queryRecentErrors,
  recordErrorTelemetry,
} from '../telemetry';

describe('Diagnostic Error Telemetry Engine (TDD)', () => {
  beforeEach(() => {
    clearTelemetry();
  });

  it('records structured diagnostic errors with timestamp and component context', () => {
    const record = recordErrorTelemetry({
      message: 'Failed to decode audio packet',
      stack: 'Error: Failed\n at AudioDecoder.decode',
      component: 'LessonScreen',
    });

    assert.ok(record.id.startsWith('err_'));
    assert.equal(record.message, 'Failed to decode audio packet');
    assert.equal(record.component, 'LessonScreen');
    assert.ok(record.timestamp > 0);
    assert.ok(record.deviceTime.includes('T'));

    const queried = queryRecentErrors();
    assert.equal(queried.length, 1);
    assert.equal(queried[0].id, record.id);
  });

  it('caps rolling telemetry records at max buffer size without unbounded growth', () => {
    for (let i = 0; i < 60; i++) {
      recordErrorTelemetry({ message: `Error message ${i}` });
    }

    const queried = queryRecentErrors(100);
    assert.equal(queried.length, 50, 'Buffer should strictly cap at 50 records');
    // Newest record should be at the front
    assert.equal(queried[0].message, 'Error message 59');
  });

  it('clears telemetry history cleanly', () => {
    recordErrorTelemetry({ message: 'Temporary error' });
    assert.equal(queryRecentErrors().length, 1);

    clearTelemetry();
    assert.equal(queryRecentErrors().length, 0);
  });
});
