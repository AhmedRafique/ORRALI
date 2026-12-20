# ORRALI — Final Pre-Implementation Evidence Index

**Document ID:** ORRALI-EVIDENCE-INDEX-003 (Revises ORRALI-EVIDENCE-INDEX-002)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Verifiable Command Receipts (Software Execution Integrity)

The following commands were executed sequentially on the repository to verify code compilation and static asset integrity. Passing these tests verifies software execution, but **does not** prove pedagogical validity.

### 1.1 Historical Phase 0 Snapshot Execution (Commit `3409e00`)
| # | Command Executed | Exit Code | Verified Output / Empirical Outcome |
| :---: | :--- | :---: | :--- |
| **C1** | `git status; git branch -a; git describe --tags` | `0` | Branch: `main` (commit `3409e00`). Clean working tree. Latest historical tag: `v10.1.6`. |
| **C2** | `npm run typecheck` (`tsc --noEmit`) | `0` | 0 TypeScript compilation errors across entire codebase. |
| **C3** | `npm test` | `0` | 93 test suites, 575 total tests, **575 passing**. |
| **C4** | `npm run audit:audio` | `0` | 360 MP3 files verified. MPEG Layer 3 sync headers valid. Duration [0.2s, 15.0s]. |
| **C5** | `npm run audit:i18n` | `0` | 378 hardcoded English JSX literals identified (budget <= 381). |
| **C6** | `node -e "...ARABIC_ITEM_TRANSLATIONS..."` | `0` | 457 of 540 European triad items (84.6%) contain English placeholders (`NEEDS_NATIVE_REVIEW`). |
| **C7** | `git grep -i "useRtl" src/screens/` | `0 (none)` | 0 imports of `useRtl` across UI screens. RTL layout is disconnected. |

### 1.2 Current Continuous Integration Verification (Commit `125052b`)
- **Status:** CI Pipeline `Build Android APK` ([Run #50649674624](https://github.com/AhmedRafique/ORRALI/actions/runs/50649674624)) executed successfully on the latest documentation corrections. No application code, dependencies, or releases were mutated.

---

## 2. Unverified Claims Register (Requires Action in Phase 1)

The following claims found in legacy documentation or Phase 1 requirements cannot be verified from a headless CLI audit. They are classified as **UNVERIFIED**.

| Claim / Requirement | Unverified Status Rationale | Required Evidence to Verify |
| :--- | :--- | :--- |
| **"RTL mirroring functions perfectly"** | CLI cannot evaluate native Android flexbox rendering or text clipping. | Screenshot/Video of active RTL locale rendering on a physical Android device. |
| **"Speech models evaluate pronunciation accurately"** | Current code uses Levenshtein STT transcript matching, not articulatory evaluation. | Audio log and STT transcript dump proving Lexical Intelligibility threshold. |
| **"Voice models sound natural and engaging"** | Acoustic naturalness and dialect appropriateness require human ear evaluation. | Likert score > 4 from a native speaker listening test. |
| **"Students reach A1 proficiency"** | 582 automated items do not establish communicative competence or long-term retention. | Learning Validation Protocol results (Tier 3 delayed recall and Tier 4 transfer task). |
| **"Android cold start is fast"** | Headless CLI test runners do not execute the native React Native Android bridge. | Logcat boot trace showing `ActivityTaskManager` Displayed latency < 2.5s. |
| **"Play Console versionCode is 33"** | Local `app.json` claims 33, but Play Console internal track could have higher orphan builds. | Screenshot/API query from Google Play Developer Console showing highest published versionCode. |

---

## 3. Contradiction & Claim Resolution Traceability

| Contradiction Resolved | Resolution Location (Canonical Doc) |
| :--- | :--- |
| Single-guess mastery demotion vs Pedagogical competence | `ORRALI_MASTERY_TRANSITION_TABLE.md` |
| "Approved" tech vs Candidate evaluation | `ORRALI_SPEECH_TECHNOLOGY_FINAL_REVIEW.md` |
| 600ms blind-tap vs Accessibility needs | `ORRALI_XP_AND_ENGAGEMENT_RULES.md` |
| 4-drill redundancy vs Integrated 4-skill balance | `ORRALI_PHASE_1_SPECIFICATION.md` |
| Software test pass vs Educational effectiveness | `ORRALI_LEARNING_VALIDATION_PROTOCOL.md` |
