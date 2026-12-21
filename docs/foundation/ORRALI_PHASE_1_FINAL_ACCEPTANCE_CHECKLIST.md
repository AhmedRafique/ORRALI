# ORRALI — Phase 1 Final Acceptance Checklist

**Document ID:** ORRALI-PHASE1-CHECKLIST-001  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Acceptance Criteria Mapping

This checklist defines the empirical evidence required to approve the transition from Phase 1 to Phase 2. Advanced personalization and FSRS calibration are explicitly deferred to Phase 2.

| # | Acceptance Requirement | Verification Method | Required Evidence | Responsible Reviewer | Dependency | Pass/Fail Condition |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | 100 structured beginner items per language for FR, DE, ES, EN. | Code Audit | Array length `== 100` in `src/content/beginner/` files. | Principal Architect | Curricular Spec | Fail if count != 100 or fields missing. |
| **2** | Human-reviewed Arabic and English instruction layers. | Linguistic Audit | Signed JSON receipt in `evidence/linguistic-reviews/`. | Native Educator | Review Workflow | Fail if receipt missing or score < 4. |
| **3** | Zero translation placeholders in approved curriculum. | CI Script | `npm run audit:content` output. | QA Lead | Requirement 2 | Fail if any `NEEDS_NATIVE_REVIEW` found. |
| **4** | Genuine Arabic RTL and English LTR behavior. | Physical Device Test | Screenshots / Video of `I18nManager.isRTL` rendering correctly. | Mobile Engineer | i18n Extraction | Fail if mirrored chevrons or flexbox fail. |
| **5** | Listening, speaking, reading, writing integrated across unit objectives. | Curriculum Map | Unit arrays show balanced modality distribution. | Pedagogy Auditor | Curricular Spec | Fail if 4 redundant drills per item forced. |
| **6** | Runtime `LearningEvent` emission. | Unit Test | Test verifying UUID, timestamp, latency, and correctness. | Software Architect | App.tsx refactor | Fail if events are missing or malformed. |
| **6a** | EventValidity semantics. | Contract/Unit Tests | Tests covering `valid_intro`, `valid_correct`, `valid_incorrect`, `invalid_exercise`, `sensor_noise`, `suspected_farming`, and `duplicate_event`. | Software Architect | Learning Mastery Contract | Fail if `valid_intro` is omitted or a duplicate UUID changes mastery, scheduling, or XP. |
| **7** | Persistent learner model. | SQLite Verification | DB dump showing pedagogical mastery states. | QA Lead | Mastery Contract | Fail if state resets on app restart. |
| **8** | Pedagogical mastery and review scheduling separation. | Integration Test | Overdue card test: `isDue=true` does not change mastery state. | Software Architect | Mastery Contract | Fail if overdue triggers automatic demotion. |
| **9** | Working spaced-retrieval loop. | Unit Test | SM-2 interval expansion tests (`srs.test.ts`). | Learning Systems Eng. | SRS Implementation | Fail if interval calculation math errors. |
| **10** | Corrective feedback. | UI Verification | Sentence anatomy popovers and gender colors render. | Mobile Engineer | Curriculum Spec | Fail if popovers crash or show raw JSON. |
| **11** | Legacy curriculum preservation. | Code Audit | 582 items present in `src/content/legacy/` with `isLegacy: true`. | Principal Architect | Migration Plan | Fail if historical IDs are deleted. |
| **12** | Safe SQLite migration. | Device Upgrade Test | Upgrade installed `v10.1.6` (`versionCode: 33`) directly to `v0.0.1` (`versionCode: 34`). | QA Lead | Migration Plan | Fail if XP, streaks, historical IDs, or progress are lost. |
| **13** | Offline operation. | Device Test | Airplane mode completion of unit 1 using local MP3s. | QA Lead | Speech Matrix | Fail if lesson hangs waiting for network. |
| **14** | Android physical-device verification. | Hardware Benchmark | Logcat traces from physical reference devices (e.g. Pixel 6a & low-end Galaxy A13). | Mobile Engineer | APK Release | Fail if any crashes occur, or if latency estimates significantly exceed theoretical benchmarks. |
| **15** | Automated regression tests. | CI Pipeline | `npm test` and `npm run typecheck` output logs. | Principal Architect | Feature branches | Fail if test suite < 100% pass rate. |
| **16** | Learning validation protocol. | Educational Pilot | `educational_pilot_report.json` for the canonical exploratory pilot: N>=30 learners per target language; 20-item baseline; 20-item immediate post-test; 20-item 72-hour delayed recall; 10-item transfer assessment. | Pedagogy Auditor | Validation Protocol | Fail if pilot is not conducted, or if report lacks the canonical instruments or statistical distribution mapping. |
| **17** | Qualified linguistic review. | Audit | Countersignatures on all curriculum receipts. | Product Owner | Review Workflow | Fail if unauthorized auto-translation used. |
