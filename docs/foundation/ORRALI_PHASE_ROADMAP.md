# ORRALI — Master Product & Engineering Roadmap

**Document ID:** ORRALI-ROADMAP-001  
**Baseline:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Framework (Aligned with ORRALI-PV-001)

---

## 1. Roadmap Architecture & Principles

This roadmap organizes ORRALI's evolution into **eight prioritized, dependency-ordered phases** (Phase 0 through Phase 7). Each phase defines:
- **Core Mission:** The pedagogical and technical milestone.
- **Dependencies:** What must be verifiably complete before this phase begins.
- **Key Deliverables:** Specific architectural, curricular, and platform assets.
- **Architectural Risks:** Failure modes and technical hazards.
- **Acceptance Criteria (Gates):** Objective, empirical pass/fail conditions.
- **Relative Effort:** S (Small / 1–2 weeks of focused effort), M (Medium / 3–5 weeks), L (Large / 6–10 weeks), XL (Extra Large / multi-month sustained program). *No calendar dates are promised.*

---

## 2. Phase Breakdown

```
+---------------------------------------------------------------------------------------------------+
| Phase 0: Reality Audit & Foundation (Baseline 0.0.1)                                   [Size: M]  |
| - Verify real code vs documentation claims; freeze 582 items; establish honest baseline.          |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 1: Trustworthy Beginner Learning Slice                                          [Size: L]  |
| - Pre-A1 to A1 vertical slice (100 vetted items/lang); true Arabic RTL; 100% verified translations|
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 2: Learning & Mastery Engine Hardening                                          [Size: M]  |
| - Wire learnerModel to UI; connect FSRS/SM-2 spaced review; eliminate XP farming exploits.       |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 3: Curriculum Expansion & Linguistic Quality                                    [Size: XL] |
| - Expand to genuine A1/A2 outcomes (800 items/lang); qualified native linguistic review.          |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 4: Free-First Speech & Acoustic Engine                                          [Size: L]  |
| - Offline neural TTS (Piper/Kokoro); authentic multi-speaker models; noise-resilient STT.          |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 5: Visual Identity, Mascots & Kid/Adult Presentation                            [Size: M]  |
| - High-polish Lottie/vector character art; full WCAG 2.2 AA accessibility; dyslexia mode in UI.   |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 6: Communication, Reading & Real-World Use                                      [Size: L]  |
| - True branching dialogues; expanded bilingual readers; interactive composition feedback.         |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 7: Production Qualification & Store Release                                     [Size: M]  |
| - Multi-device Android hardware matrix; COPPA/GDPR audit; Google Play production submission.       |
+---------------------------------------------------------------------------------------------------+
```

---

### Phase 0: Reality Audit & Foundation
- **Status:** **In Progress / Under Completion**
- **Relative Effort:** **M**
- **Prerequisites:** None.
- **Objectives:** Establish ground truth across git history, architecture, content, audio, translations, and tests. Enumerate all version-bearing files, prepare version reset plan (`0.0.1`, `versionCode: 34`), and generate 7 foundation deliverables under `docs/foundation/`.
- **Risks:** Scope creep into broad refactoring before truth is established.
- **Acceptance Gate:** All 7 deliverables published; no code edits executed until human review and approval.

---

### Phase 1: Trustworthy Beginner Learning Slice
- **Status:** **Planned (Next Execution Phase)**
- **Relative Effort:** **L**
- **Prerequisites:** Phase 0 approval; Version reset applied (`0.0.1`, `versionCode: 34`).
- **Objectives:**
  1. Build a narrow, rock-solid **Beginner Vertical Slice** (Pre-A1 to foundational A1) with 100 items per language across English, French, German, and Spanish.
  2. Implement real, verified **Arabic RTL layout** across all primary screens by wiring `useRtl` into root and modal containers.
  3. Replace all 457 Arabic placeholder strings with human-reviewed Modern Standard Arabic translations.
  4. Extract all 378 hardcoded English JSX literals into `src/i18n.ts`.
  5. Harmonize course catalogs so English is fully integrated alongside French, German, and Spanish.
  6. Decompose `App.tsx` into modular state hooks.
- **Risks:** Linguistic review delays for Arabic translations; React Native RTL layout glitches on older Android API levels.
- **Acceptance Gate:**
  - 0 untranslated JSX literals reported by `audit:i18n`.
  - 0 placeholder strings in `arabicTranslations.ts`.
  - Tested and visually verified in both Arabic RTL and English LTR on Android device/emulator.
  - Complete lesson flow passes without crashes.

---

### Phase 2: Learning & Mastery Engine Hardening
- **Status:** **Planned**
- **Relative Effort:** **M**
- **Prerequisites:** Phase 1 complete.
- **Objectives:**
  1. Connect the learner knowledge model (`src/learnerModel.ts`) and recommendation engine (`src/recommendations.ts`) to live learning events emitted in `App.tsx`.
  2. Determine authoritative spaced retrieval engine (wire `src/fsrs.ts` to progress deck or harden SM-2 in `src/srs.ts`).
  3. Close all XP farming loops: make lesson completion, review, and mini-game XP rewards strictly idempotent or diminishing per day.
  4. Require multi-day, multi-exercise evidence before an item achieves "Mastered" status (eliminate lucky-guess mastery).
- **Risks:** Migration complexity for existing SQLite user progress databases.
- **Acceptance Gate:**
  - FSRS/SM-2 card intervals update deterministically on real lesson completion.
  - Replaying an already-completed lesson awards 0 XP or minimal maintenance XP.
  - Mastery status requires >= 3 successful recalls across at least 2 distinct calendar days.

---

### Phase 3: Curriculum Expansion & Linguistic Quality
- **Status:** **Planned**
- **Relative Effort:** **XL**
- **Prerequisites:** Phase 2 complete.
- **Objectives:**
  1. Expand each language course from 100 starter items to 800 items (covering authentic CEFR A1 and foundational A2 outcomes).
  2. Build structured pedagogical distractor banks for each exercise rather than random lesson-item sampling.
  3. Expand the verb conjugation gym to 100 high-frequency verbs per language including irregulars.
  4. Commission native-speaker review for all pedagogical examples, cultural trivia, and grammatical explanations.
- **Risks:** Quality inconsistency in large-scale curriculum authoring.
- **Acceptance Gate:**
  - 800 reviewed items per language with 100% audio and translation coverage.
  - Zero duplicate item IDs or malformed punctuation.
  - Independent sign-off from qualified language educators for FR, DE, ES, EN, and AR.

---

### Phase 4: Free-First Speech & Acoustic Engine
- **Status:** **Planned**
- **Relative Effort:** **L**
- **Prerequisites:** Phase 1 complete.
- **Objectives:**
  1. Eliminate dependency on scraped Microsoft Edge TTS assets; integrate an open-source, commercially redistributable neural TTS engine (e.g. Piper TTS, Kokoro ONNX, or certified open-weights local models).
  2. Provide authentic, acoustically distinct voices for all 8 character personas rather than pitch/rate modulations of a single voice.
  3. Benchmark offline speech recognition resilience on low-end Android hardware.
- **Risks:** Neural TTS model size constraints (must stay within reasonable APK download limits, <= 100MB total).
- **Acceptance Gate:**
  - 100% of bundled audio models/assets have explicit open-source / commercial redistribution licenses.
  - TTS functions entirely offline without network access.
  - Audio isolation coordinator strictly maintains single-channel preemption (<100ms switch latency).

---

### Phase 5: Visual Identity, Mascots & Kid/Adult Presentation
- **Status:** **Planned**
- **Relative Effort:** **M**
- **Prerequisites:** Phase 1 complete.
- **Objectives:**
  1. Commission and integrate high-charm, vector-based mascot illustrations and animations (Lottie or Rive) for all 8 cast members.
  2. Fully wire `src/accessibility.ts` into `src/theme.ts` to support dyslexia font scaling, high-contrast monochrome, and color-vision accommodation modes.
  3. Implement distinct visual layouts for Kid Mode (playful, uncluttered, gamified) vs. Adult Pro Mode (sleek, data-dense, minimalist).
- **Risks:** Asset bloat and memory leaks with complex animated vectors on low-end Android devices.
- **Acceptance Gate:**
  - WCAG 2.2 AA contrast verified (>4.5:1 for normal text, >3.0:1 for large UI) across light and dark themes.
  - Dyslexia font spacing toggle functions across all screens.
  - TalkBack and VoiceOver screen readers navigate and announce all interactive controls.

---

### Phase 6: Communication, Reading & Real-World Use
- **Status:** **Planned**
- **Relative Effort:** **L**
- **Prerequisites:** Phase 3 and Phase 4 complete.
- **Objectives:**
  1. Expand the Café Library to 20 graded bilingual cultural stories per language with comprehension checkpoints.
  2. Rebuild the Roleplay studio into genuine branching dialogues with situational branching.
  3. Expand the Writing Lab with targeted morphological and syntactic error diagnostics for intermediate learners.
- **Risks:** High authoring complexity for branching dialogue state machines.
- **Acceptance Gate:**
  - All 4 target languages have equal reading and dialogue practice volume.
  - Dialogues test functional communicative competence (ordering, asking directions, handling emergencies).

---

### Phase 7: Production Qualification & Store Release
- **Status:** **Planned**
- **Relative Effort:** **M**
- **Prerequisites:** Phases 1 through 6 complete.
- **Objectives:**
  1. Execute comprehensive multi-device physical Android testing across at least 8 device profiles (low-end, mid-range, flagship, tablet; Android 10 to 15).
  2. Perform formal COPPA, GDPR-K, and Egyptian Child Protection legal privacy audits.
  3. Build and sign release AAB with Google Play App Signing key; increment `versionCode` monotonically.
  4. Submit to Google Play Closed Testing / Production tracks.
- **Risks:** Google Play review rejections or policy flags regarding child safety or background audio permissions.
- **Acceptance Gate:**
  - 0 crashes across 10,000 automated monkey-test actions.
  - Cold startup time < 2.0 seconds on mid-range reference hardware (e.g. Pixel 6a / Galaxy A53).
  - 100% store compliance sign-off.
