# Performance Budgets & Privacy-Preserving Telemetry

**Trace**: code `src/audio.ts`, `src/events.ts`, `src/telemetry.ts`, `src/theme.ts` · REQ-022, REQ-024

The Performance & Telemetry subsystem enforces mobile runtime resource budgets, unloads unmounted audio objects, maintains a rolling 100-event privacy-preserving telemetry ring buffer, and traps unhandled exceptions via a global React `ErrorBoundary`.

## Mobile Platform Performance Budgets

- **Cold Launch Latency**: Process start to interactive home screen <= 2.5 seconds on reference mid-range hardware.
- **Rendering Frame Rate**: Targets 60 frames per second; never drops below 30 fps during animations.
- **Memory Footprint Limits**: Peak RAM <= 300MB; sustained client JavaScript heap <= 120MB.
- **Audio Object Unmount Cleanup**: Modal screens and exercise containers unload sound objects upon unmount to eliminate native audio player leaks.
- **Thermal Throttling Resilience**: Degrades background vector particle effects while preserving acoustic voice continuity.

## Privacy-Preserving Event Telemetry Ring Buffer

- **100-Event Ring Buffer**: `src/telemetry.ts` maintains an in-memory buffer capped at `TELEMETRY_BUFFER_MAX = 100` events. Oldest entries are overwritten when capacity is reached.
- **Automatic PII Scrubbing**: All event payloads are sanitized; free-text inputs, usernames, emails, and device IDs are strictly filtered out (`hasPii: false`).
- **Crash Context Capture**: Global `ErrorBoundary` logs stack trace, component hierarchy, and active lesson ID to local diagnostic storage without personal data.

## Interface Contract

### Key Types (`src/types.ts`, `src/telemetry.ts`)
```typescript
export interface PrivacyTelemetryRecord {
  eventId: string;
  category: 'learning' | 'system' | 'audio' | 'navigation';
  action: string;
  timestamp: number;
  hasPii: false;
  metadata?: Record<string, string | number | boolean>;
}

export interface PerformanceMetrics {
  coldLaunchMs: number;
  fpsAverage: number;
  heapAllocatedMb: number;
}
```

### Exposed APIs (`src/telemetry.ts`, `src/events.ts`)
- `recordTelemetryEvent(category: string, action: string, metadata?: Record<string, any>): void`: Sanitizes payload and appends to circular ring buffer.
- `getRecentTelemetryBuffer(): PrivacyTelemetryRecord[]`: Returns current 100-event diagnostic log.
- `clearTelemetryBuffer(): void`: Empties telemetry ring buffer.
- `measurePerformanceMetrics(): Promise<PerformanceMetrics>`: Samples memory and launch latency.
