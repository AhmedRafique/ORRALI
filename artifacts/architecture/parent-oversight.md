# Parent Oversight & Arithmetic Security Gate

**Trace**: code `src/parentDashboard.ts`, `src/types.ts` · REQ-002, REQ-017, REQ-029

The Parent Oversight & Security Gate subsystem isolates administrative settings, store views, and profile controls behind an adult arithmetic challenge, while managing multi-profile device registration (up to 6 profiles) and quiet hours curfew schedules.

## Parent Gate Challenge & Restricted Access

```mermaid
sequenceDiagram
    participant Parent
    participant UI as ParentDashboardScreen
    participant Gate as ParentGateChallenge
    participant DB as SQLiteRelationalDB

    Parent->>UI: Attempts to open Parent Controls / Clear Data / Store
    UI->>Gate: generateChallenge()
    Gate->>Gate: createArithmeticEquation() -> "8 × 7 - 14" (Answer: 42)
    Gate-->>UI: Challenge(prompt: "What is 8 × 7 - 14?", challengeToken, expiresAt)
    UI-->>Parent: Display Parent Gate modal challenge
    
    Parent->>UI: Inputs answer "42"
    UI->>Gate: verifyChallenge(challengeToken, answer: "42")
    
    alt Answer is Valid (Parent Verified)
        Gate-->>UI: VerificationResult(success: true, sessionToken)
        UI->>DB: queryProfilesAndTelemetry(sessionToken)
        DB-->>UI: ProfileData & QuietHoursSettings
        UI-->>Parent: Open unlocked Parent Oversight Dashboard
    else Answer is Incorrect or Expired
        Gate-->>UI: VerificationResult(success: false, attemptsRemaining: 2)
        UI-->>Parent: Shake animation, error toast & challenge refresh
    end
```

## Security Perimeter & Curfew Controls

- **Arithmetic Equation Logic**: Two-step multiplication and subtraction (`a * b - c`) with random integers ($a \in [6, 12], b \in [4, 9], c \in [5, 20]$).
- **TTL & Rate Limiting**: Challenges expire after 30 seconds (`PARENT_GATE_EXPIRY_S = 30`); 3 consecutive failed attempts trigger a 5-minute lockout cooldown.
- **Quiet Hours Curfew**: Evening quiet hours (e.g., 20:00–08:00) suppress all push reminders and lock interactive child sessions.
- **Multi-Profile Isolation**: Stores up to 6 profiles (`MAX_PROFILES_PER_DEVICE = 6`), maintaining isolated progress trees and guest persistence.

## Interface Contract

### Key Types (`src/parentDashboard.ts`)
```typescript
export interface ParentGateChallenge {
  token: string;
  prompt: string;
  expiresAt: number;
}

export interface ParentSettings {
  id: number;
  quietHoursEnabled: boolean;
  quietStart: string; // HH:mm
  quietEnd: string;   // HH:mm
  maxScreenTimeMin: number;
}
```

### Exposed APIs (`src/parentDashboard.ts`)
- `generateParentChallenge(): ParentGateChallenge`: Produces dynamic arithmetic verification challenge.
- `verifyParentChallenge(token: string, answer: number): boolean`: Validates response against token and TTL.
- `enforceQuietHours(profileId: string, now: Date): boolean`: Returns true if active time falls within curfew.
- `registerProfile(data: ProfileInput): Profile`: Creates new isolated profile (enforcing capacity <= 6).
