# ORRALI — Migration & Backward Compatibility Plan

**Document ID:** ORRALI-MIGRATION-002 (Revises ORRALI-MIGRATION-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Migration Philosophy & Invariants

This plan governs the proposed transition from the legacy prototype releases (v10.1.6) to the clean foundation baseline (**`0.0.1`**).

### Core Invariants
1. **Zero Data Loss for Existing Learners:** Upgrading to version 0.0.1 must **never** wipe user progress, streaks, accumulated XP, or SQLite attempt histories.
2. **Preservation of the Legacy 582 Baseline:** The existing 582 curriculum items across French, German, Spanish, and English must not be deleted or discarded. They are preserved under an explicit **Legacy Archive Adapter**.
3. **Atomic Migration & Automatic Recovery:** SQLite database schema upgrades must execute inside an atomic transaction. If migration fails, the app must roll back cleanly to the pre-migration snapshot and alert the user without crashing.
4. **Android Monotonicity & Play Console Verification:** While `versionCode: 34` is the next monotonic integer above `33` in `app.json`, Google Play Console internal track history must be verified before release builds to confirm no higher internal build code exists.

---

## 2. Legacy Content Preservation Strategy

```
+----------------------------------------------------------------------------------------------------+
|                                    CURRICULUM CONTENT REGISTRY                                     |
+----------------------------------------------------------------------------------------------------+
                                                  |
                 +--------------------------------+--------------------------------+
                 |                                                                 |
                 v                                                                 v
+--------------------------------------------------+   +-------------------------------------------+
|          ACTIVE PRODUCTION CURRICULUM            |   |          LEGACY ARCHIVE ADAPTER           |
|            (src/content/beginner/)               |   |            (src/content/legacy/)          |
|  - 100 Vetted Beginner Items / Language          |   |  - Historical 582 Items (Frozen)          |
|  - 100% Verified Arabic/English Translations     |   |  - Marked with `isLegacy: true`           |
|  - 4 Integrated Skills + Prerequisite Graph      |   |  - Preserves user completion keys         |
|  - Connected to Runtime Learner Model            |   |  - Accessible via "Legacy Phrasebook"     |
+--------------------------------------------------+   +-------------------------------------------+
```

### Technical Implementation
- Existing files in `src/content/` (`fr/course.ts`, `de/course.ts`, `es/course.ts`, `en/course.ts`) are encapsulated within `src/content/legacy/`.
- Legacy items retain their original IDs (`fr-1-1`, `de-15-4`, etc.).
- The new 100-item beginner slice lives under `src/content/beginner/` with distinct namespaced identifiers (e.g. `fr-b1-u01-01`).
- This guarantees that legacy card review data and completion flags in user profiles never collide with the new curriculum.

---

## 3. Storage & Schema Migration Specification

### 3.1 Schema Versioning
- Current Storage Schema: `schemaVersion: 1` (implicit unversioned JSON blob in SQLite `progress_store`).
- Baseline 0.0.1 Storage Schema: `schemaVersion: 2`.

### 3.2 Migration Transformation (`migrateProgressV1ToV2`)

```typescript
export interface ProgressV1 {
  xp: number;
  streak: number;
  lastActiveDate: string;
  completed: Record<string, boolean>;
  cards: Record<string, any>;
  badges?: Record<string, number>;
  // ... other legacy fields
}

export interface ProgressV2 extends ProgressV1 {
  schemaVersion: 2;
  migratedAt: number;
  legacyCardIds: string[];
  activeCurriculumVersion: '0.0.1';
  masteryLevels: Record<
    string,
    'not_introduced' | 'introduced' | 'practicing' | 'developing' | 'proficient' | 'mastered'
  >;
}

export function migrateProgressV1ToV2(oldData: any): ProgressV2 {
  const isV1 = !oldData.schemaVersion || oldData.schemaVersion < 2;
  if (!isV1) return oldData as ProgressV2;

  const legacyCards = oldData.cards ?? {};
  const legacyCardIds = Object.keys(legacyCards);

  // Preserve all historical XP, streaks, badges, and completed lesson nodes
  const migrated: ProgressV2 = {
    ...oldData,
    schemaVersion: 2,
    migratedAt: Date.now(),
    legacyCardIds,
    activeCurriculumVersion: '0.0.1',
    cards: { ...legacyCards },
    masteryLevels: {},
  };

  // Initialize mastery records for legacy cards so they remain reviewable
  for (const id of legacyCardIds) {
    const card = legacyCards[id];
    migrated.masteryLevels[id] = card.reps >= 3 ? 'proficient' : 'practicing';
  }

  return migrated;
}
```

---

## 4. SQLite WAL Migration & Safety Guarantees

1. **Pre-Migration Safety Snapshot:**
   Before running the v1-to-v2 transformation, `store.ts` writes a raw copy of the current SQLite progress blob to AsyncStorage key `orrali.migration_backup.v1.<timestamp>`.
2. **Transaction Isolation:**
   The SQLite update is wrapped in `BEGIN TRANSACTION` / `COMMIT`. If any exception is thrown, `ROLLBACK` executes immediately.
3. **Table Compatibility:**
   - `exercise_attempts`: Historical attempt rows remain intact. A new optional column `unit_id TEXT` is added via `ALTER TABLE exercise_attempts ADD COLUMN unit_id TEXT;` (wrapped in a try-catch for idempotent migration).
   - `learning_events`: The structured telemetry table remains compatible.

---

## 5. Migration Verification Test Cases

| Test Case ID | Test Scenario | Expected Outcome |
| :--- | :--- | :--- |
| **MIG-001** | First-time installation (clean storage, no previous progress). | Initializes clean `ProgressV2` with `schemaVersion: 2`; 0 errors. |
| **MIG-002** | Upgrade from v10.1.6 with 1,500 XP, 14-day streak, and 50 completed lessons. | All 1,500 XP, 14-day streak, and 50 completed keys preserved exactly; schemaVersion set to 2. |
| **MIG-003** | Legacy card deck review after migration. | Legacy cards (`fr-1-1`) load cleanly in Express Review without crashing. |
| **MIG-004** | Simulating SQLite transaction write failure during migration. | App catches error, loads backup snapshot, alerts user gracefully, and logs telemetry. |
