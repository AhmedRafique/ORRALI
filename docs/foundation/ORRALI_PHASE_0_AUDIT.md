# ORRALI Phase 0 — Comprehensive Reality Audit & Foundation Report

**Document ID:** ORRALI-PHASE-0-AUDIT-002 (Revises ORRALI-PHASE-0-AUDIT-001)  
**Target Product Baseline:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Audit Date:** Sunday, December 20, 2026  
**Auditor Roles:** Principal Software Architect, Independent QA Lead, Mobile Engineer, Language-Learning Product Auditor  
**Repository:** `https://github.com/AhmedRafique/ORRALI`  
**Branch:** `main` | **Commit SHA:** `3409e00` | **Working Tree:** Clean  
**Status:** Proposed — Awaiting Product Owner Approval  

---

## 1. Executive Summary

This Phase 0 Reality Audit establishes the ground truth of the ORRALI codebase to transition from historical prototype releases (tagged up to `v10.1.6`) to a trustworthy, evidence-backed engineering foundation at baseline **`0.0.1`**.

Operating under strict non-negotiable rules, every claim in the repository's documentation, release notes, status scripts, and test suites was independently evaluated against actual source code and runtime behavior.

### Core Audit Verdict: NO-GO for Phase 1 Feature Expansion Until Baseline Hardened
While the repository contains an impressive volume of functional TypeScript code (575 passing tests, single-stream audio preemption, Level 0 phonics with dynamic quizzes, SQLite attempt logging, and a cohesive design system), it is encumbered by **three critical structural disconnects**:
1. **Linguistic Reality vs. CEFR Claims (Critical):** The curriculum contains only 180 starter sentences per language (~380 unique words). Claiming CEFR C1 and awarding "C2 Accredited Master Diplomas" is pedagogically invalid.
2. **Arabic Localization Reality vs. Audit Claims (Blocker):** While audit scripts report 100% Arabic coverage, **84.6% of European language items (457 of 540) are English text wrapped in `'المعنى: ... // NEEDS_NATIVE_REVIEW'` placeholders**. Additionally, 378 user-visible UI strings remain hardcoded in English, and the `useRtl` layout engine is not imported into any screen.
3. **Specification Compliance Scaffolding / Phantom Modules (High):** Several major engines (FSRS spaced retrieval, learner knowledge tracking, explainable recommendations, offline pack manager, WCAG accessibility helpers) exist purely as unit-tested standalone files and are completely disconnected from the active user interface.

Phase 1 must not begin as a broad feature expansion. It must be executed as a **narrow, hardened beginner vertical slice (Pre-A1 to A1)** that directly resolves these integrity gaps.

---

## 2. Audit Environment & Execution Parameters

- **Operating System:** Windows 10/11 x64 (Win32 10.0.26100)
- **Runtime Toolchain:** Node.js v22.14.0, TypeScript ~6.0.3, tsx ^4.23.15, Python 3.12
- **Mobile Framework:** React Native 0.88.1, React 19.3.0, Expo SDK 58 (~58.0.25)
- **Mobile Target:** Android (compileSdk: 35, targetSdk: 35, minSdk: 24, namespace: `com.orrali.app`)
- **Execution Mode:** Read-only reality audit; zero speculative code mutations.

---

## 3. Top 10 Critical Findings (Ranked by Severity)

### Finding 1 [Blocker] — Widespread Arabic Translation Placeholder Contamination
- **Evidence:** `src/content/arabicTranslations.ts` lines 9–80; verified by Node script execution.
- **Reality:** 457 out of 540 European triad items (84.6%) contain `'المعنى: <English> // NEEDS_NATIVE_REVIEW'`.
- **Root Cause:** Bypassed automated audit regex which only tested for non-empty strings and absence of `[ARABIC PENDING]`.
- **Remediation:** Commission qualified Arabic educator review; replace all placeholders with genuine Modern Standard Arabic.

### Finding 2 [Blocker] — Misleading C2 Native Fluency Certification
- **Evidence:** `src/screens/MasterCertificationModal.tsx` line 150.
- **Reality:** Completing 30 units (180 fixed phrases) triggers a "C2 Master Fluency Diploma" claiming "Accredited European Standard".
- **Root Cause:** Inflated marketing claims detached from pedagogical assessment evidence.
- **Remediation:** Remove misleading C2 diploma; replace with honest "Starter Course Completion Certificate".

### Finding 3 [Critical] — Severe Vocabulary Deficit vs. Claimed CEFR Levels
- **Evidence:** `src/content/fr/course.ts`, `de/course.ts`, `es/course.ts`.
- **Reality:** Exactly 180 phrases per language (~380 unique words). CEFR A1 alone requires ~800–1,000 words; C1 requires 8,000+ words.
- **Root Cause:** Prematurely labeling units 26–30 as "C1" without curricular substance.
- **Remediation:** De-escalate course labels to "Pre-A1 & Survival A1 Foundation" until comprehensive curriculum is authored.

### Finding 4 [Critical] — Completely Disconnected Phantom Modules
- **Evidence:** `src/learnerModel.ts`, `src/recommendations.ts`, `src/fsrs.ts`, `src/ecosystem.ts`, `src/accessibility.ts`.
- **Reality:** All five modules pass 100% of their unit tests, but none are imported or called in `App.tsx`, `HomeScreen.tsx`, or `LessonScreen.tsx`.
- **Root Cause:** Developed to fulfill specification checklist items without runtime UI integration.
- **Remediation:** Explicitly classify as scaffolding; wire or prune before claiming feature functionality.

### Finding 5 [High] — Arabic RTL Layout Engine Disconnected from All Screens
- **Evidence:** `src/i18n/useRtl.ts`; `git grep useRtl src/screens/` returned 0 matches.
- **Reality:** Release notes claimed R5 RTL support was delivered. In reality, `useRtl` is only used in its unit test. Arabic UI renders in LTR.
- **Root Cause:** Failure to wire the layout hook to screen container views.
- **Remediation:** Wire `useRtl` to root layouts and modal headers in Phase 1.

### Finding 6 [High] — 378 Hardcoded User-Visible English JSX Literals
- **Evidence:** `scripts/audit_i18n.ts` output (378 literals across 34 modal files).
- **Reality:** The audit script enforces a "budget" (<= 381) rather than zero untranslated strings. 378 strings remain untranslated in Arabic mode.
- **Root Cause:** Modal components constructed with inline string literals.
- **Remediation:** Extract all 378 literals into `src/i18n.ts` under typed keys.

### Finding 7 [High] — English Course Asymmetry & Exclusion
- **Evidence:** `src/content/index.ts` lines 10–21; `src/content/en/course.ts`.
- **Reality:** English has only 42 items (vs 180 in others) and 0 audio files. It is excluded from the primary `courses` array and hidden from `ProgressScreen` and badges.
- **Root Cause:** Patching English into `allCourses` without updating legacy 3-course array references.
- **Remediation:** Unify course catalog into a single dynamic array consumed by all screens.

### Finding 8 [High] — Commercial Redistribution Risk for Audio Assets
- **Evidence:** `scripts/generate_audio.py` lines 1–25.
- **Reality:** 360 bundled MP3 files were generated via `edge_tts` web scraping of Microsoft Edge cloud endpoints.
- **Root Cause:** Bypassing official API licensing terms for offline bundled app assets.
- **Remediation:** Replace with certified open-source / permissive neural TTS (Piper TTS / Kokoro ONNX) in Phase 4.

### Finding 9 [Medium] — Unlimited XP Farming on Repeated Lessons
- **Evidence:** `App.tsx` lines 190–210.
- **Reality:** Completing any regular lesson adds full XP unconditionally (`xp: p.xp + earnedXp`), enabling infinite XP inflation. Only Level 0 has an idempotent guard.
- **Root Cause:** Incomplete propagation of idempotent completion logic across the app.
- **Remediation:** Implement diminishing returns or 0 XP for replayed completed lessons in Phase 2.

### Finding 10 [Low] — Stale Lockfile & Hardcoded Status Metrics
- **Evidence:** `package-lock.json` line 3 (`version: "7.0.0"`); `scripts/status.ts` line 84.
- **Reality:** Lockfile root was never updated past 7.0.0. `status.ts` hardcoded "551 passing tests" even when the suite grew to 575 tests.
- **Root Cause:** Failure to run lockfile sync and hardcoding report strings.
- **Remediation:** Run `npm install --package-lock-only` and dynamically count test files in `status.ts`.

---

## 4. Work Package Detailed Findings

### WP0 — Repository and Build Identity
- **Git State:** `main` branch, commit `3409e00`, clean working tree, origin `https://github.com/AhmedRafique/ORRALI.git`.
- **Android Monotonic Invariant:** `app.json` declares `versionCode: 33`. Android `versionCode` must strictly not be reset to 1. Monotonic next value is **34**.
- **Secrets & Security:** 0 exposed secrets, API keys, or `.env` files found in repository. Android debug keystore is checked in (`android/app/debug.keystore`), standard for React Native debug builds.

### WP1 — Architecture & Maintainability
- **Entry & Routing:** Clean manual tab router in `App.tsx`. However, `App.tsx` is an overgrown 1,147-line god component.
- **Persistence:** High-performing SQLite WAL database with relational `exercise_attempts` logging. Monolithic JSON serialization of `progress_store` poses scaling limits.
- **Audio Preemption:** `src/audio.ts` `stopAllAudio()` coordinator provides rock-solid single-stream mutual exclusion (<100ms preemption).

### WP2 — Feature Reality Inventory
- Enumerate 46 total user-visible features:
  - **Implemented & Verified:** 25 features (54.3%)
  - **Partial / Constrained:** 13 features (28.3%)
  - **Broken / Misleading:** 2 features (4.3% — C2 Certification, Unlimited XP Farming)
  - **Missing / Phantom:** 3 features (6.5% — Disconnected FSRS/LearnerModel/Ecosystem)
  - **Unverified (Hardware Required):** 3 features (6.5% — Native RTL rendering, Physical STT, Audio listening)
- Full details documented in `docs/foundation/ORRALI_FEATURE_INVENTORY.csv`.

### WP3 — Curriculum & Linguistic Quality
- Detailed language-by-language analysis published in `docs/foundation/ORRALI_CONTENT_AUDIT.md`.
- 582 total items frozen as baseline. 457 Arabic translations require native educator replacement.

### WP4 — Arabic/English Localization & RTL
- `src/i18n.ts` contains ~50 localized strings.
- 378 hardcoded English JSX literals need extraction.
- `useRtl.ts` layout hook requires wiring to all screen and modal views.

### WP5 — Audio and Speech
- 360 physical MP3 files verified via MPEG frame header sync parsing in `scripts/audit_audio.py`.
- 8 character voices are software pitch/rate modulations of a single device voice.
- Speech recognition evaluates transcripts via Levenshtein distance; requires on-device language models for offline use.

### WP6 — Learning Science & Assessment
- Spaced repetition currently runs basic SM-2 (`src/srs.ts`).
- FSRS engine (`src/fsrs.ts`) exists as disconnected unit-tested code.
- Mastery gates currently permit advancing after a single correct session; multi-day spaced retrieval evidence is not required.

### WP7 — UX, Visual Design & Accessibility
- Cohesive 8pt design token scale (`SPACING`, `TYPOGRAPHY`, `RADIUS`) and Midnight Dark Mode.
- Mathematical WCAG 2.2 AA contrast formulas in `accessibility.ts` are disconnected from UI component themes.
- Touch targets generally comply with >= 48dp on mobile layouts.

### WP8 — Engineering Quality & Release Safety
- Test suite: 93 test suites, 575 tests, 575 passed (100% pass rate).
- TypeScript: `tsc --noEmit` passes with 0 errors.
- CI Workflow: `.github/workflows/build-android.yml` successfully gates on tests, typecheck, audio audit, and content audit, producing APK and AAB bundles.

---

## 5. Required Deliverables Manifest

All required foundation deliverables have been generated and published in `docs/foundation/`:

### Core Audit & Baseline Framework
1. `docs/foundation/ORRALI_DOCUMENTATION_SOURCE_OF_TRUTH.md` — Canonical documentation hierarchy and active version truth matrix.
2. `docs/foundation/ORRALI_FINAL_DOCUMENTATION_AUDIT.md` — Final executive readiness report and contradiction register.
3. `docs/foundation/ORRALI_PHASE_0_AUDIT.md` — The original master executive audit report and findings.
4. `docs/foundation/ORRALI_FEATURE_INVENTORY.csv` — 46-row comprehensive feature reality inventory.
5. `docs/foundation/ORRALI_CONTENT_AUDIT.md` — Language-by-language curriculum and translation audit.
6. `docs/foundation/ORRALI_ARCHITECTURE_ASSESSMENT.md` — Architecture, coupling, and phantom module assessment.
7. `docs/foundation/ORRALI_VERSION_RESET_PLAN.md` — Version location inventory, Android `versionCode: 34` plan, and tag policy.
8. `docs/foundation/ORRALI_PHASE_ROADMAP.md` — 8-phase prioritized master engineering roadmap.
9. `docs/foundation/ORRALI_FINAL_EVIDENCE_INDEX.md` — Command receipts, line citations, and explicit unverified boundaries.

### Detailed Engineering & Pedagogical Contracts
10. `docs/foundation/ORRALI_PHASE_1_SPECIFICATION.md` — Detailed Phase 1 scope, architecture, and work packages.
11. `docs/foundation/ORRALI_PHASE_1_FINAL_ACCEPTANCE_CHECKLIST.md` — 17 empirical pass/fail acceptance gates for Phase 1.
12. `docs/foundation/ORRALI_BEGINNER_CURRICULUM_SPEC.md` — 100-item beginner vertical slice specification and Can-Do outcomes.
13. `docs/foundation/ORRALI_MASTERY_TRANSITION_TABLE.md` — Deterministic state transitions, decoupling scheduling from pedagogical competence.
14. `docs/foundation/ORRALI_XP_AND_ENGAGEMENT_RULES.md` — Multi-signal anti-farming heuristics and accessibility speed rules.
15. `docs/foundation/ORRALI_MIGRATION_COMPATIBILITY_PLAN.md` — Legacy 582 item preservation and schema migration safety.
16. `docs/foundation/ORRALI_LINGUISTIC_REVIEW_WORKFLOW.md` — 4-stage native review pipeline and scoring rubrics.
17. `docs/foundation/ORRALI_SPEECH_TECHNOLOGY_FINAL_REVIEW.md` — Free/offline TTS/STT technology evaluation and commercial redistribution licenses.
18. `docs/foundation/ORRALI_LEARNING_VALIDATION_PROTOCOL.md` — 5-tier learning validation protocol and construct validity gates.

---

## 6. Go / No-Go Recommendation for Phase 1

### Verdict: NO-GO for Implementation Until Foundation Specifications Are Approved
**Condition for "GO":**
The human supervisor must review and approve:
1. The **Version Reset Plan (`0.0.1`, `versionCode: 34`)**.
2. The **Reworked Phase 1 Specification (`ORRALI_PHASE_1_SPECIFICATION.md`)**.
3. The **Supporting Architectural & Pedagogical Contracts (Items 8–14 above)**.

Once approved, Phase 1 execution shall begin strictly focused on:
1. Applying the version reset across package manifests and config (`0.0.1`, `versionCode: 34`).
2. Wiring `useRtl` to all primary screen containers.
3. Replacing the 457 Arabic placeholder translations with verified Modern Standard Arabic.
4. Extracting the 378 hardcoded English JSX literals into `src/i18n.ts`.
5. Harmonizing the English course into the global course catalog.
6. Implementing the 100-item beginner vertical slice with 4-skill integration.
7. Wiring the minimum runtime learner model and SM-2 retrieval loop to active lesson attempts.
8. Verifying clean APK installation and execution on physical Android hardware.
