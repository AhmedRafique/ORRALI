# ORRALI Phase 0 — Comprehensive Evidence Index

**Document ID:** ORRALI-EVIDENCE-INDEX-002 (Revises ORRALI-EVIDENCE-INDEX-001)  
**Target Baseline:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Audit Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval  
**Scope:** Verifiable Empirical Proof, Commands, File Anchors, and Explicit Unverified Boundaries.

---

## 1. Verifiable Command Receipts (Executed in Phase 0 Audit)

| # | Command Executed | Exit Code | Verified Output / Empirical Outcome |
| :---: | :--- | :---: | :--- |
| **C1** | `git status; git branch -a; git remote -v; git describe --tags --always; git log -n 5 --oneline` | `0` | Branch: `main` (commit `3409e00`). Clean working tree. Remote: `origin https://github.com/AhmedRafique/ORRALI.git`. Latest tag: `v10.1.6`. |
| **C2** | `npm run typecheck` (`tsc --noEmit`) | `0` | 0 TypeScript compilation errors across entire codebase. |
| **C3** | `npm test` (`tsx --test src/__tests__/**/*.test.ts`) | `0` | 93 test suites executed, 575 total tests, **575 passing, 0 failing**. (Note: `STATUS.md` claimed 551 tests across 86 suites due to hardcoded string in `status.ts`). |
| **C4** | `npm run audit:audio` (`python scripts/audit_audio.py`) | `0` | Scanned `assets/audio/`. 360 physical MP3 files verified with valid MPEG Layer 3 sync headers (0xFFE0) and valid speech durations [0.2s, 15.0s]. 0 corrupt. |
| **C5** | `npm run audit:content` (`tsx scripts/audit_content.ts`) | `0` | Audited 582 items across FR (180), DE (180), ES (180), EN (42). Script asserted 582 items had non-empty Arabic strings (bypassed by placeholder strings). |
| **C6** | `npm run audit:i18n` (`tsx scripts/audit_i18n.ts`) | `0` | Verified 378 hardcoded user-visible English JSX literals across 34 modal and screen components against baseline budget (<= 381). |
| **C7** | `node -e "const { ARABIC_ITEM_TRANSLATIONS } = require('./src/content/arabicTranslations.ts'); ..."` | `0` | **457 out of 540 European triad items (84.6%) contain 'NEEDS_NATIVE_REVIEW' English placeholder strings.** Only 83 items have genuine Arabic. |
| **C8** | `git grep -i "useRtl" src/screens/` | `0 (no match)` | **0 screen components import or utilize `useRtl`.** RTL layout is completely disconnected from the rendered UI. |
| **C9** | `git grep "scheduleFSRS" src/` | `0` | Matches found only in `src/fsrs.ts` and unit tests (`fsrs.test.ts`, `production-gold-verification.test.ts`). Zero imports in `App.tsx` or screen files. |

---

## 2. Claim-to-Evidence Traceability Matrix

| Area | Material Finding / Claim | Source Anchor / Line Citation | Empirical Proof / Test Reference | Reality Status |
| :--- | :--- | :--- | :--- | :---: |
| **WP0: Identity** | Android `versionCode` is 33 | `app.json` line 34 | `git grep versionCode app.json` -> `"versionCode": 33` | **Verified [observed]** |
| **WP0: Identity** | App version is 10.1.6 | `package.json` line 3, `app.json` line 5 | `"version": "10.1.6"` | **Verified [observed]** |
| **WP0: Identity** | Lockfile root version is stale (7.0.0) | `package-lock.json` line 3 | `"version": "7.0.0"` in lockfile v3 header | **Verified [observed]** |
| **WP1: Architecture** | Single-stream audio isolation enforced | `src/audio.ts` lines 80–120 | `stopAllAudio()` halts player, earcon, and TTS; tested in `audio-isolation-coordinator.test.ts` | **Verified [observed]** |
| **WP1: Architecture** | Monolithic root state in `App.tsx` | `App.tsx` lines 1–1147 | 1,147 lines managing 34 modal states and 18 completion handlers | **Verified [observed]** |
| **WP1: Architecture** | Dual persistence: SQLite WAL + AsyncStorage | `src/store.ts` lines 40–100; `src/db.ts` | Table `progress_store` stores monolithic JSON; AsyncStorage key `orrali.progress.v2` | **Verified [observed]** |
| **WP2: Features** | FSRS spaced retrieval is disconnected | `src/fsrs.ts`, `App.tsx` line 185 | `App.tsx` imports `review()` from `src/srs.ts` (SM-2); `fsrs.ts` unused | **Partial / Phantom** |
| **WP2: Features** | Roleplay is keyword regex, not AI | `src/companion/roleplay.ts` lines 1–100 | `ROLEPLAY_SCENARIOS` (5 scenarios) with `containsAny(text, keywords)` | **Partial / Scripted** |
| **WP2: Features** | AI Tutor is static dictionary of 15 rules | `src/companion/tutor.ts` lines 1–100 | `TUTOR_KNOWLEDGE_BASE` (15 hardcoded entries) | **Partial / Scripted** |
| **WP2: Features** | Cloud Sync is in-memory placebo | `src/cloudSync.ts`, `src/screens/ProfileScreen.tsx` line 229 | Generates `chk_<hash>` string; no network or cloud API called | **Partial / Placebo** |
| **WP2: Features** | Offline pack manager downloads nothing | `src/ecosystem.ts` lines 65–85 | `manageOfflinePack` toggles string state; only 3 mock false friends | **Missing / Placebo** |
| **WP2: Features** | C2 Native Fluency diploma awarded on Unit 30 | `src/screens/MasterCertificationModal.tsx` line 150 | Awards C2 diploma after 180 starter phrases | **Broken / Misleading** |
| **WP3: Content** | Total curriculum items = 582 | `src/content/index.ts`, `scripts/items.json` | FR (180), DE (180), ES (180), EN (42) = 582 items | **Verified [observed]** |
| **WP3: Content** | CEFR C1 claim is linguistically false | `src/content/fr/course.ts`, `de/course.ts`, `es/course.ts` | 180 phrases per course (~380 unique words); A1 alone requires ~800+ words | **Verified [observed]** |
| **WP3: Content** | English course excluded from main app views | `src/content/index.ts` lines 10–21 | `courses` has 3 languages; `allCourses` has 4. `ProgressScreen` uses `courses` | **Verified [observed]** |
| **WP4: Localization** | 457 Arabic translations are English placeholders | `src/content/arabicTranslations.ts` | Node audit confirmed 457 entries contain `'المعنى: ... // NEEDS_NATIVE_REVIEW'` | **Verified [observed]** |
| **WP4: Localization** | 378 user-visible JSX literals hardcoded | `scripts/audit_i18n.ts` output | 378 literals across 34 screens not routed through `t(key)` | **Verified [observed]** |
| **WP4: Localization** | `useRtl` layout hook never connected to screens | `src/i18n/useRtl.ts`, `src/screens/` | 0 imports of `useRtl` in any screen component | **Verified [observed]** |
| **WP5: Audio** | Units 1–20 of FR, DE, ES have MP3s (360 files) | `assets/audio/`, `src/audioMap.ts` | `scripts/audit_audio.py` passes 360 files; MPEG sync headers validated | **Verified [observed]** |
| **WP5: Audio** | Units 21–30 & all English have 0 MP3s | `src/audioMap.ts` lines 1–376 | Fall back dynamically to `speakNaturalPhrase` (`expo-speech`) | **Verified [observed]** |
| **WP5: Audio** | 8 characters are pitch/rate shifts of 1 voice | `src/audio.ts` lines 141–152 | `CHARACTER_VOICE_SPECS`: pitch 0.78–1.25, rate 0.80–0.98 | **Verified [observed]** |
| **WP5: Audio** | Audio generated via Edge TTS web scraping | `scripts/generate_audio.py` lines 1–25 | Uses `edge_tts` with Microsoft cloud voices (`fr-FR-VivienneMultilingualNeural`) | **Verified [observed]** |
| **WP6: Pedagogy** | Unlimited XP farming on repeated lessons | `App.tsx` lines 190–210 | `xp: p.xp + earnedXp` added unconditionally on every lesson completion | **Verified [observed]** |
| **WP6: Pedagogy** | Level 0 XP farming guarded idempotently | `src/screens/level0/progress.ts` lines 10–30 | `completeL0Lesson` returns `awardedXp: 0` if node already in `completed` | **Verified [observed]** |
| **WP7: UX & Access** | Design system tokens defined | `src/theme.ts` lines 50–120 | `SPACING` (4-40pt), `TYPOGRAPHY`, `RADIUS` defined and tested | **Verified [observed]** |
| **WP7: Access** | Accessibility contrast engine disconnected | `src/accessibility.ts`, `src/screens/` | `computeWcagContrastRatio` and `getDyslexiaStyles` never imported into screens | **Verified [observed]** |

---

## 3. Explicit Inventory of Unverified Areas & Limitations

Per Non-negotiable operating rules #8 and #15, the following areas cannot be certified from headless automated CLI execution and remain **`Unverified`**:

1. **Visual UI-Level RTL Rendering on Physical Hardware:**
   - *Status:* `Unverified (Headless Environment Limitation)`
   - *Reason:* No physical Android or iOS device was attached in this CLI session. While code inspection proves `useRtl` is not imported, exact visual overlap, text clipping, and glyph mirroring under native Android RTL conditions require physical device inspection.
   - *Required Action:* Run on physical device with OS set to Arabic (`ar-EG` or `ar-SA`).
2. **Audio Perceptual Quality & Naturalness:**
   - *Status:* `Unverified (Perceptual Listening Required)`
   - *Reason:* While bitrates, MPEG sync headers, and durations were empirically validated by `scripts/audit_audio.py`, human perceptual naturalness, mispronunciations, and acoustic balance cannot be evaluated without human listening.
   - *Required Action:* Conduct native-speaker listening sessions for representative audio samples across French, German, and Spanish.
3. **Physical Device Speech Recognition Accuracy:**
   - *Status:* `Unverified (Hardware Microphone Required)`
   - *Reason:* Speech recognition unit tests evaluate transcript strings against target phrases via mock data. Real-world microphone input, acoustic background noise, and device STT package availability on Android vary widely by hardware vendor.
   - *Required Action:* Test speaking exercises on low-end and mid-range Android devices with Google Speech Services installed.
4. **CEFR Outcome Validation:**
   - *Status:* `Unverified (Curriculum Educator Sign-Off Required)`
   - *Reason:* Automated scripts can only verify text presence and schema structure. Independent verification of communicative outcomes against the CEFR framework requires qualified language educators.
   - *Required Action:* Commission educational audit by native CEFR language specialists.
