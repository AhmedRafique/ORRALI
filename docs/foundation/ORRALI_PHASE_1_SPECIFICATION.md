# ORRALI Phase 1 — Trustworthy Beginner Learning Foundation Specification

**Document ID:** ORRALI-SPEC-PHASE1-002 (Revises ORRALI-SPEC-PHASE1-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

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
| 4. 4-Skill Integration   | Listening, speaking, reading, and writing mapped across unit objectives.|
| 5. Runtime Learner Model | Live attempt events -> decoupled mastery states -> SM-2 retrieval queue.|
| 6. Corrective Feedback   | Sentence anatomy breakdown, chromatic gender, articulatory hints.      |
| 7. Migration Safety      | Legacy 582 items preserved; SQLite WAL schema migration safe.          |
| 8. Android Verification  | Physical hardware APK/AAB validation on reference Android device.       |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Detailed Technical Requirements

### 3.1 Curricular Vertical Slice & Balanced 4-Skill Distribution
- **Content Volume:** 100 structured items per target language (total 400 new beginner items), divided across 10 communicative units (10 items per unit).
- **Workload Balance (Preventing Redundant Drills):** Learners must **not** be forced through four identical mechanical drills (listening, speaking, reading, writing) for every single item. Instead:
  - Each item declares a **Primary Target Modality** based on its pedagogical role (e.g. conversational greetings prioritize listening and oral response; content nouns prioritize reading and spelling; function words prioritize syntax scramble).
  - Four-skill mastery is aggregated at the **Unit and Domain Level**. Across a 10-item unit, learners encounter an integrated mixture: ~3 modeled listening/reading items, ~3 guided comprehension tasks, ~2 productive scramble/writing tasks, and ~2 spoken oral response tasks.
- **Prerequisite Graph:** Each item explicitly declares prerequisite item IDs and grammatical concepts.

### 3.2 Speaking Assessment Validity in Phase 1
- **Honest Scope:** Automated speech checks in Phase 1 assess **Lexical Intelligibility / Transcript Agreement** via device speech recognition (`expo-speech-recognition`), verifying that the learner produced the correct target words.
- **No False Phonetic Claims:** Phase 1 does **not** perform acoustic phone formant analysis or claim to evaluate native accent quality.
- **UI Disclosure:** Spoken exercise cards must explicitly state:  
  `"Evaluates spoken word recognition. Automated checks cannot evaluate native accent nuances."`

### 3.3 Instruction Layers & Arabic Localization
- **Zero Placeholder Guarantee:** 100% of curriculum items must have human-reviewed Modern Standard Arabic (`ar`) and English (`en`) translations. Zero strings containing `NEEDS_NATIVE_REVIEW` or `[ARABIC PENDING]` are permitted.
- **Literal Extraction:** All 378 hardcoded English JSX literals identified in `scripts/audit_i18n.ts` must be extracted into typed dictionaries in `src/i18n.ts`.
- **Bidirectional UI (`useRtl`):**
  - Connect `src/i18n/useRtl.ts` to `App.tsx`, `HomeScreen.tsx`, `LessonScreen.tsx`, and active modal views.
  - Under Arabic locale (`I18nManager.isRTL` or manual Arabic toggle), layout directions (`flexDirection: 'row-reverse'`), text alignments (`textAlign: 'right'`), and navigation chevrons mirror dynamically.

### 3.4 Runtime Learner Model & Spaced Retrieval Decoupling
- **Active UI Integration:** Learner modeling is **not** deferred to Phase 2.
- **Event Emission:** Every exercise attempt in `LessonScreen.tsx` emits a typed `LearningEvent` (item ID, course, exercise kind, isCorrect, latencyMs).
- **Decoupled Mastery vs. Scheduling:**
  - *Pedagogical Mastery:* Transitions through `not_introduced` -> `introduced` -> `practicing` -> `developing` -> `proficient` -> `mastered` per `ORRALI_LEARNING_MASTERY_CONTRACT.md`.
  - *Spaced Scheduling:* Overdue cards (`isDue: true`) do **not** demote pedagogical mastery. Demotion occurs only upon an actual failed retrieval attempt.
- **SM-2 Retrieval Integration:** Review outcomes update `progress.cards[itemId]` and populate the Express Review queue.

### 3.5 Data Persistence & Migration Safety
- **Storage Versioning:** Increment storage schema version to `schemaVersion: 2`.
- **Legacy Preservation:** Existing 582 items remain accessible under a read-only legacy course adapter (`isLegacy: true`) so historical user completion data is never deleted or corrupted.
- **SQLite WAL Safety:** Maintain atomic transaction wrapping for attempt logging and state saves in `orrali.db`.

---

## 4. Phase 1 Work Packages & Traceability

| Work Package | Focus Area | Inputs & Dependencies | Tangible Deliverables | Objective Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **WP1.1** | Version & Identity Reset | Phase 0 audit PO approval | Updated `package.json`, `app.json`, `ProfileScreen.tsx` | Version reads `0.0.1`, `versionCode: 34` (or verified Play Console value). `npm test` passes. |
| **WP1.2** | Arabic RTL & i18n Extraction | `useRtl.ts`, `audit_i18n.ts` | Refactored screen containers; expanded `src/i18n.ts` | `npm run audit:i18n` reports `0` untranslated JSX literals. RTL visually verified. |
| **WP1.3** | Beginner 100-Item Curriculum | `ORRALI_BEGINNER_CURRICULUM_SPEC.md` | 10 units x 10 items per language with full translations | 400 validated items; `0` placeholders in `audit:content`. |
| **WP1.4** | Runtime Learner Model & SRS | `ORRALI_LEARNING_MASTERY_CONTRACT.md` | `LessonScreen.tsx` event emission wired to `learnerModel` & `srs.ts` | Unit tests assert decoupled mastery and scheduling state transitions; SM-2 intervals update. |
| **WP1.5** | Legacy 582 Migration Adapter | `ORRALI_MIGRATION_COMPATIBILITY_PLAN.md` | Legacy course bridge; SQLite migration logic | Historical progress loads without data loss; legacy items remain reviewable. |
| **WP1.6** | Modular State Refactoring | `App.tsx` analysis | Custom hooks: `useSessionCoordinator`, `useNavigationState` | `App.tsx` line count reduced by >= 35%; zero regression in modal routing. |
| **WP1.7** | Real-Device Android Validation | Android release build | Signed APK/AAB; logcat traces; physical screenshots | App installs cleanly on Android 10+; cold launch < 2.0s `[Engineering Budget Estimate]`; 0 crashes. |

---

## 5. Phase 1 Exit Gate Criteria (Definition of Done)

Phase 1 is complete and ready for Product Owner review for Phase 2 transition only when:
1. **Curriculum:** 100 reviewed beginner items per language (FR, DE, ES, EN) active in curriculum path.
2. **Localization:** 0 untranslated JSX literals; 0 Arabic placeholder strings; dynamic RTL verified.
3. **Learner Model:** Decoupled mastery states and retrieval intervals calculate in real time during active lessons.
4. **Data Integrity:** Legacy 582 items preserved; SQLite WAL migrations pass automated tests.
5. **Testing & CI:** 100% test pass rate on `npm test`; `tsc --noEmit` passes with 0 errors; GitHub Actions Android build succeeds.
6. **Hardware Proof:** Physical Android APK installation and lesson completion verified with documented logs.
