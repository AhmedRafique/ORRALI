export interface TelemetryRecord {
  id: string;
  timestamp: number;
  message: string;
  stack?: string;
  component?: string;
  deviceTime: string;
}

const IN_MEMORY_TELEMETRY: TelemetryRecord[] = [];
const MAX_TELEMETRY_RECORDS = 50;

/**
 * Records a diagnostic error event safely without throwing.
 */
export function recordErrorTelemetry(params: {
  message: string;
  stack?: string;
  component?: string;
}): TelemetryRecord {
  const now = new Date();
  const record: TelemetryRecord = {
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.getTime(),
    message: params.message,
    stack: params.stack,
    component: params.component ?? 'UnknownComponent',
    deviceTime: now.toISOString(),
  };

  IN_MEMORY_TELEMETRY.unshift(record);

  if (IN_MEMORY_TELEMETRY.length > MAX_TELEMETRY_RECORDS) {
    IN_MEMORY_TELEMETRY.pop();
  }

  return record;
}

/**
 * Queries recent error records capped by limit.
 */
export function queryRecentErrors(limit = 20): TelemetryRecord[] {
  return IN_MEMORY_TELEMETRY.slice(0, limit);
}

/**
 * Clears telemetry records (useful for test resets).
 */
export function clearTelemetry(): void {
  IN_MEMORY_TELEMETRY.length = 0;
}
