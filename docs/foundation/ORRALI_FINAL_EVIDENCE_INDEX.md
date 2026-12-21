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

### 1.2 Current Repository and CI Verification
- **Repository audit base HEAD:** `6e6c1bf5399e2c8a5c2e41efd2af28a64096ca1f`.
- **Implementation evidence HEAD:** `d83c0822ba0ccc9ac305170f2c5369349a0cc3e2` (`15` changed files).
- **Implementation CI:** [Run #149, “Build Android APK”](https://github.com/AhmedRafique/ORRALI/actions/runs/50752681075) — API-reported `completed` / `success` for workflow `.github/workflows/build-android.yml`.
- **Corrective implementation HEAD:** `c64a74f0b133e82425f2a4e6ba2204a8c1e3b4d4`.
- **Corrective CI:** [Run #151, “Build Android APK”](https://github.com/AhmedRafique/ORRALI/actions/runs/50757203716) — public status most recently observed: `In progress`; no success or failure conclusion is claimed.
- **Working-tree receipt:** The documentation pass must not claim a clean tree unless `git status --porcelain` is executed and recorded after all edits and the correction commit.
- **CI for base HEAD `7eb7c30`:** [Run #146, “Build Android APK”](https://github.com/AhmedRafique/ORRALI/actions/runs/50659102020) — API-reported `completed` / `success` for workflow `.github/workflows/build-android.yml`.
- **CI for determinism pass HEAD `c5165bf1ea77673b7d687fb784cf3f108fbba2a5`:** [Run #147, “Build Android APK”](https://github.com/AhmedRafique/ORRALI/actions/runs/50660540150) — API-reported `completed` / `success` for workflow `.github/workflows/build-android.yml`.
- **Android local build status:** local Gradle wrapper release build could not start because configured `JAVA_HOME` was invalid; retry with available Java 8 reached Gradle distribution download but failed TLS/PKIX certificate validation. This is not a build success.
- **EAS APK/AAB status:** preview and production submissions both failed before remote build because no Expo account/`EXPO_TOKEN` was available. No APK/AAB artifact or physical-device verification is claimed.
- **Historical CI:** [Run #145](https://github.com/AhmedRafique/ORRALI/actions/runs/50655926399) is retained as historical evidence for `b9cb325`, and [Run #143](https://github.com/AhmedRafique/ORRALI/actions/runs/50652924657) is historical only; neither is evidence for the new correction pass.
- **Self-reference limitation:** a commit cannot contain the SHA of a later commit that adds/changes that commit’s evidence text. The pass commit SHA above is reported outside this file and its CI is recorded after completion; documentation cannot predict or contain an immutable fixed-point of a commit that self-references its own final hash.

## 1.3 Verification classification

| Classification | Meaning in this index |
| :--- | :--- |
| **Specification Ready** | A foundation document has coherent, reviewable requirements; it is not an implementation claim. |
| **Implementation Verified** | Repository code/tests/build evidence confirms the behavior. |
| **Physical Device Verified** | Physical-device receipt exists for the stated Android behavior. |
| **Empirically Validated** | Human-cohort learning data has been collected and analyzed per the validation protocol. |

No curriculum, localization, or mastery feature is labeled Implementation-ready solely from specification completion.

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
