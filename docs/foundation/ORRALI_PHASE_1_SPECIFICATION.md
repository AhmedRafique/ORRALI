# ORRALI Phase 1 — Trustworthy Beginner Learning Foundation Specification

**Document ID:** ORRALI-SPEC-PHASE1-001  
**Baseline Target:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Specification (Pre-Implementation Baseline)

---

## 1. Phase 1 Mission & Scope Statement

Phase 1 establishes a **complete, trustworthy, and genuinely usable beginner learning journey** for ORRALI. It transforms the audited prototype into an authentic educational product that teaches, assesses, and retains foundational language competence.

Phase 1 is **not** a cosmetic translation pass. It delivers an integrated learning system where curriculum, bidirectional presentation (RTL/LTR), 4-skill practice, active runtime learner modeling, spaced retrieval, and safe data persistence operate together on real mobile devices.

---

## 2. Core Functional Pillars

```
+----------------------------------------------------------------------------------------------------+
|                                    PHASE 1 CORE PILLARS                                            |
+----------------------------------------------------------------------------------------------------+
| 1. Curricular Slice      | 100 vetted, structured items per language (FR, DE, ES, EN).             |
| 2. Bilingual Instruction | 100% verified Modern Standard Arabic & English layers (0 placeholders). |
| 3. Bidirectional Engine  | Verified RTL and LTR layout behavior across all primary screens.        |
| 4. 4-Skill Integration   | Listening, speaking, reading, and writing for every learning objective. |
| 5. Runtime Learner Model | Live attempt events -> 5-tier mastery states -> SM-2 retrieval queue.   |
| 6. Corrective Feedback   | Sentence anatomy breakdown, chromatic gender, articulatory hints.      |
| 7. Migration Safety      | Legacy 582 items preserved; SQLite WAL schema migration safe.          |
| 8. Android Verification  | Physical hardware APK/AAB validation on reference Android device.       |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Detailed Technical Requirements

### 3.1 Curricular Vertical Slice (FR, DE, ES, EN)
- **Content Volume:** 100 structured items per target language (total 400 new beginner items), divided across 10 communicative units (10 items per unit).
- **Prerequisite Graph:** Each item explicitly declares prerequisite item IDs and grammatical concepts.
- **Skill Coverage:** Every item supports:
  - *Listening:* Native audio or dual-speed synthesis (1.0x and 0.72x).
  - *Speaking:* Speech recognition transcription evaluation with Levenshtein distance scoring.
  - *Reading:* Tap-to-inspect sentence anatomy, root meanings, and chromatic gender tokens.
  - *Writing:* Scramble tile assembly and free-text composition with diacritic keyboard support.

### 3.2 Instruction Layers & Arabic Localization
- **Zero Placeholder Guarantee:** 100% of curriculum items must have human-reviewed, culturally appropriate Modern Standard Arabic (`ar`) and English (`en`) translations. Zero strings containing `NEEDS_NATIVE_REVIEW` or `[ARABIC PENDING]` are permitted.
- **Literal Extraction:** All 378 hardcoded English JSX literals identified in `scripts/audit_i18n.ts` must be extracted into typed dictionaries in `src/i18n.ts`.
- **Bidirectional UI (`useRtl`):**
  - Connect `src/i18n/useRtl.ts` to `App.tsx`, `HomeScreen.tsx`, `LessonScreen.tsx`, and all active modals.
  - Under Arabic locale (`I18nManager.isRTL` or manual Arabic toggle), layout directions (`flexDirection: 'row-reverse'`), text alignments (`textAlign: 'right'`), and navigation chevrons (`ChevronLeft` <-> `ChevronRight`) must mirror dynamically without requiring native app restart.

### 3.3 Runtime Learner Model & Mastery Loop
- **Active UI Integration:** Do **not** defer learner modeling to Phase 2.
- **Event Emission:** Every exercise attempt in `LessonScreen.tsx` emits a typed `LearningEvent` (item ID, course, exercise kind, result, latency).
- **Mastery State Machine:**
  - `Introduced`: First encounter in a lesson.
  - `Practicing`: >= 1 correct recall; interval < 3 days.
  - `Developing`: >= 2 correct recalls across distinct sessions.
  - `Proficient`: Successful recall in at least 2 distinct exercise types (e.g. listening + speaking).
  - `Mastered`: >= 3 correct recalls across >= 2 calendar days, including at least one delayed retrieval.
- **Spaced Retrieval Integration:** Correct/incorrect outcomes directly call `review(card, isCorrect)` in `src/srs.ts`, updating `progress.cards[itemId]` and feeding the Express Review queue.

### 3.4 Data Persistence & Migration Safety
- **Schema Versioning:** Increment progress store schema version (`schemaVersion: 2`).
- **Legacy 582 Item Preservation:** Retain existing 582 items under a read-only legacy course adapter (`isLegacy: true`) so historical user completion data is never deleted or corrupted.
- **SQLite WAL Safety:** Maintain atomic transaction wrapping for attempt logging and state saves in `orrali.db`.

---

## 4. Phase 1 Work Packages & Traceability

| Work Package | Focus Area | Inputs & Dependencies | Tangible Deliverables | Objective Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **WP1.1** | Version & Identity Reset | Phase 0 audit sign-off | Updated `package.json`, `app.json`, `ProfileScreen.tsx` | Version reads `0.0.1`, `versionCode: 34`. `npm test` passes. |
| **WP1.2** | Arabic RTL & i18n Extraction | `useRtl.ts`, `audit_i18n.ts` | Refactored screen containers; expanded `src/i18n.ts` | `npm run audit:i18n` reports `0` untranslated JSX literals. RTL visually confirmed. |
| **WP1.3** | Beginner 100-Item Curriculum | `ORRALI_BEGINNER_CURRICULUM_SPEC.md` | 10 units x 10 items per language with full translations | 400 validated items; `0` placeholders in `audit:content`. |
| **WP1.4** | Runtime Learner Model & SRS | `ORRALI_LEARNING_MASTERY_CONTRACT.md` | `LessonScreen.tsx` event emission wired to `learnerModel` & `srs.ts` | Unit tests assert mastery states transition on question attempts; SM-2 intervals update. |
| **WP1.5** | Legacy 582 Migration Adapter | `ORRALI_MIGRATION_COMPATIBILITY_PLAN.md` | Legacy course bridge; SQLite migration logic | Historical progress loads without data loss; legacy items remain reviewable. |
| **WP1.6** | Modular State Refactoring | `App.tsx` analysis | Custom hooks: `useSessionCoordinator`, `useNavigationState` | `App.tsx` line count reduced by >= 35%; zero regression in modal routing. |
| **WP1.7** | Real-Device Android Validation | Android release build | Signed APK/AAB; logcat traces; physical screenshots | App installs cleanly on Android 10+; cold launch < 2.0s; 0 crashes. |

---

## 5. Phase 1 Exit Gate Criteria (Definition of Done)

Phase 1 is complete and approved for Phase 2 transition only when:
1. **Curriculum:** 100 reviewed beginner items per language (FR, DE, ES, EN) active in curriculum path.
2. **Localization:** 0 untranslated JSX literals; 0 Arabic placeholder strings; dynamic RTL verified.
3. **Learner Model:** Mastery states and retrieval intervals calculate in real time during active lessons.
4. **Data Integrity:** Legacy 582 items preserved; SQLite WAL migrations pass automated tests.
5. **Testing & CI:** 100% test pass rate on `npm test`; `tsc --noEmit` passes with 0 errors; GitHub Actions Android build succeeds.
6. **Hardware Proof:** Physical Android APK installation and lesson completion verified with documented logs.
