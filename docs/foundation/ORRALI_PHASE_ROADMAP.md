# ORRALI — Master Product & Engineering Roadmap (Revised)

**Document ID:** ORRALI-ROADMAP-002 (Revises ORRALI-ROADMAP-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Roadmap Principles & Architectural Decisions

This revised roadmap incorporates the architectural decisions established during the Phase 0 Reality Audit and Independent Architecture Review:
1. **Preserve Existing Project:** All Git history, branches, and tags are preserved. The existing 582 items are retained as a historical legacy baseline (frozen under an explicit compatibility adapter), never deleted without an approved migration path.
2. **Version Baseline Truth:** The proposed `0.0.1` semantic version and monotonic `versionCode: 34` are documented as target proposals. The active repository configuration remains at `10.1.6` with `versionCode: 33` until Product Owner sign-off and Play Console release history verification.
3. **Phase 1 as a Genuine Learning Journey:** Phase 1 delivers a complete, genuinely usable beginner learning foundation: 100 structured items per language, verified bilingual instruction (Arabic/English), genuine RTL/LTR rendering, 4 integrated skills distributed across unit objectives, and a **working minimum runtime learner model and SM-2 retrieval loop decoupled from temporal scheduling states**.
4. **Phase 2 Focused on Advanced Adaptive Learning:** Advanced personalization algorithms, explainable recommendation heuristics, FSRS parameter calibration, and deep error-clustering analytics are focused in Phase 2, keeping the distinction between a working learning foundation and advanced adaptive optimization explicit.
5. **Curriculum Integrity:** Unsupported C1/C2 and accredited certification claims are eliminated. Item counts are decoupled from CEFR levels. Observable communicative outcomes must precede CEFR claims. Language-specific grammar, phonology, and explicit dialect selections are maintained. Qualified human linguistic review is mandatory; bulk machine translation is prohibited.
6. **Speech & Model Licensing Verification:** Speech engine and voice model selection requires independent verification of commercial redistribution rights for both engine and model weights. Footprints are mathematically reconciled between shared-backbone and independent per-voice models.
7. **Speaking Assessment Honesty:** Automated speech checks in Phase 1 assess **Lexical Intelligibility / Transcript Agreement**, not native phonemic articulatory precision.
8. **Learning Validation Protocol:** Automated software tests verify code execution, not educational effectiveness. A five-tier learning validation protocol (baseline, post-lesson, delayed recall, transfer tasks, human review) evaluates human learning gains.

---

## 2. Phase Architecture Flow

```
+---------------------------------------------------------------------------------------------------+
| Phase 0: Reality Audit, Foundation Specs & Version Reset Baseline                      [Size: M]  |
| - Verify reality; propose 0.0.1 baseline (versionCode: 34); freeze legacy 582 items; 14 specs.   |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 1: Trustworthy Beginner Learning Foundation                                     [Size: L]  |
| - 100 items/lang (FR/DE/ES/EN); verified AR/EN layers; true RTL; 4 skills; working runtime learner|
|   model & SM-2 retrieval loop; real-device Android verification; migration safety.                |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 2: Advanced Adaptive Learning & Recommendation Quality                          [Size: M]  |
| - FSRS parameter calibration; explainable session recommendations; error-cluster remediation;    |
|   mastery decay calibration; idempotent XP loop hardening.                                         |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 3: Curriculum Expansion & Linguistic Depth                                      [Size: XL] |
| - Expand to 800 items/lang; observable A1/A2 outcomes; explicit dialect profiles; qualified sign-|
|   off from native educators; structured distractor banks.                                         |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 4: Free-First Offline Speech & Acoustic Engine                                  [Size: L]  |
| - Verified redistributable local TTS (Piper/Kokoro); authentic multi-speaker models; offline STT. |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 5: Visual Identity, Mascots & Accessibility Accommodations                      [Size: M]  |
| - Vector Lottie/Rive character art; WCAG 2.2 AA in UI; dyslexia font scaling; kid/adult modes.    |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 6: Interactive Real-World Communication & Composition                           [Size: L]  |
| - True branching situational dialogues; graded bilingual readers; composition error feedback.    |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
| Phase 7: Production Qualification & Store Release                                     [Size: M]  |
| - Physical Android multi-device matrix; COPPA/GDPR audit; Google Play production release.         |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. Phase Specifications

### Phase 0: Reality Audit & Foundation Baseline
- **Mission:** Establish undisputed ground truth, author normative foundation contracts, freeze legacy curriculum assets, and prepare the `0.0.1` version reset plan.
- **Dependencies:** None.
- **Deliverables:**
  - `ORRALI_PHASE_0_AUDIT.md` (Executive reality audit).
  - `ORRALI_FEATURE_INVENTORY.csv` (46 features classified).
  - `ORRALI_CONTENT_AUDIT.md` (Language-by-language inventory & gap analysis).
  - `ORRALI_ARCHITECTURE_ASSESSMENT.md` (System map, coupling, phantom code analysis).
  - `ORRALI_VERSION_RESET_PLAN.md` (Version reset plan: `0.0.1`, monotonic `versionCode: 34`).
  - `ORRALI_PHASE_ROADMAP.md` (This master roadmap).
  - `ORRALI_EVIDENCE_INDEX.md` (Command receipts and line-level citations).
  - `ORRALI_PHASE_1_SPECIFICATION.md` (Detailed Phase 1 scope and acceptance criteria).
  - `ORRALI_BEGINNER_CURRICULUM_SPEC.md` (100-item beginner slice specification).
  - `ORRALI_LEARNING_MASTERY_CONTRACT.md` (Learning events, decoupled mastery/scheduling, SM-2 schema).
  - `ORRALI_MIGRATION_COMPATIBILITY_PLAN.md` (Legacy 582 item preservation and data migration).
  - `ORRALI_LINGUISTIC_REVIEW_WORKFLOW.md` (Content approval gates and reviewer rubrics).
  - `ORRALI_SPEECH_EVALUATION_MATRIX.md` (Free/offline speech licensing and technical comparison).
  - `ORRALI_LEARNING_VALIDATION_PROTOCOL.md` (Educational efficacy evaluation protocol).
- **Risks:** Premature implementation before foundation approval.
- **Evidence Required:** Full test suite execution, audio decodability check, i18n literal scan, git cleanliness.
- **Acceptance Gate:** All foundation documents submitted for Product Owner review; zero application code mutations in Phase 0.
- **Relative Effort:** **M**

---

### Phase 1: Trustworthy Beginner Learning Foundation
- **Mission:** Deliver a complete, genuinely usable beginner learning journey with verified bilingual instruction, genuine bidirectional layout, integrated 4-skill practice, a working runtime learner model, and safe persistence.
- **Dependencies:** Phase 0 Product Owner approval; Version reset applied (`0.0.1`, `versionCode: 34` or verified Play Console value).
- **Deliverables:**
  1. **Curriculum Vertical Slice:** 100 structured items per language (FR, DE, ES, EN) satisfying `ORRALI_BEGINNER_CURRICULUM_SPEC.md`, mapped to observable communicative outcomes with explicit prerequisites.
  2. **Balanced 4-Skill Distribution:** Skills mapped across unit learning objectives to eliminate redundant 4-pass drills per item.
  3. **Verified Instruction Layers:** 100% human-reviewed Modern Standard Arabic and English translations; zero placeholders (`0` instances of `NEEDS_NATIVE_REVIEW`).
  4. **Genuine Bidirectional UI (RTL/LTR):** `useRtl` wired to root layout, navigation tabs, and modal containers; tested under Arabic locale (`I18nManager.isRTL`).
  5. **JSX String Literal Extraction:** 378 user-visible English literals extracted to typed keys in `src/i18n.ts`.
  6. **Working Runtime Learner Model:** Learning events emitted from `LessonScreen.tsx` update decoupled item mastery states (`not_introduced` to `mastered`) and feed the SM-2 retrieval queue (`src/srs.ts`).
  7. **Speaking Assessment Honesty:** Spoken exercises assess Lexical Intelligibility / Transcript Agreement via device STT, with explicit UI disclosure of phonemic limitations.
  8. **Migration & Backward Compatibility:** Legacy 582 items preserved under a legacy archive adapter; existing SQLite/AsyncStorage user progress safely migrated per `ORRALI_MIGRATION_COMPATIBILITY_PLAN.md`.
  9. **Decomposed Root State:** `App.tsx` refactored into modular custom hooks (`useSessionCoordinator`, `useNavigationState`).
  10. **Real-Device Android Verification:** Clean native APK execution verified on physical Android hardware.
- **Risks:** Scope creep into advanced adaptive algorithms; React Native RTL layout glitches on older Android versions.
- **Evidence Required:**
  - `npm run audit:i18n` reports `0` untranslated JSX literals.
  - `npm run audit:content` verifies 0 placeholder strings.
  - Test suite asserting decoupled learner model updates on real question attempts.
  - Real-device Android screenshot and logcat execution receipts.
- **Acceptance Gate:** Complete beginner lesson path playable in Arabic RTL and English LTR without crashes, with progress persisting across app restarts.
- **Relative Effort:** **L**

---

### Phase 2: Advanced Adaptive Learning & Recommendation Quality
- **Mission:** Elevate the working learning foundation with advanced adaptive scheduling, explainable session recommendations, deep error-cluster analysis, and calibrated mastery decay.
- **Dependencies:** Phase 1 complete and verified.
- **Deliverables:**
  1. **FSRS Spaced Retrieval Engine:** Wire `src/fsrs.ts` (DSR model) to the active card deck, replacing basic SM-2; verify retention targeting (requestRetention = 0.90).
  2. **Explainable Recommendations Engine:** Wire `src/recommendations.ts` to surface transparent practice recommendations based on stumble patterns.
  3. **Adaptive Error Clustering:** Cluster errors by category (pronunciation, conjugation, gender, syntax) and schedule targeted remedial mini-drills.
  4. **Mastery Calibration:** Enforce multi-day, multi-exercise verification before items transition to `mastered` (eliminate single-session lucky-guess mastery).
  5. **Idempotent XP Hardening:** Enforce strict XP reward caps and diminishing returns on replayed lessons.
- **Risks:** FSRS parameter over-fitting; database migration overhead for large attempt logs.
- **Evidence Required:** Deterministic interval scheduling tests; XP farming regression tests; recommendation reasoning assertions.
- **Acceptance Gate:** FSRS intervals calculate accurately across 100-attempt simulations; replaying completed lessons awards 0 XP or maintenance XP.
- **Relative Effort:** **M**

---

### Phase 3: Curriculum Expansion & Linguistic Depth
- **Mission:** Expand each language course to 800 reviewed items covering authentic CEFR A1 and foundational A2 outcomes, with structured distractor banks and explicit dialect profiles.
- **Dependencies:** Phase 1 and Phase 2 complete.
- **Deliverables:**
  1. **800 Curated Items per Language:** Expanding French, German, Spanish, and English across 12 semantic domains.
  2. **Pedagogical Distractor Banks:** Contextually plausible, linguistically informative distractors for all multiple-choice exercises.
  3. **Explicit Dialect Profiles:** Documented dialect choices (e.g. Castilian Spanish, Metropolitan French, High German, General American / RP English).
  4. **Verb Conjugation Expansion:** 100 high-frequency regular and irregular verbs with full tense matrices.
  5. **Independent Linguistic Review:** Formal sign-off receipts from qualified native language educators for all 4 target languages and Modern Standard Arabic.
- **Risks:** Content generation velocity vs. pedagogical quality trade-off; reviewer availability.
- **Evidence Required:** Formal reviewer sign-off reports; zero duplicate IDs; 100% translation coverage.
- **Acceptance Gate:** 800 validated items per language integrated and playable.
- **Relative Effort:** **XL**

---

### Phase 4: Free-First Offline Speech & Acoustic Engine
- **Mission:** Eliminate dependency on scraped proprietary TTS; integrate licensed, commercially redistributable open-source neural TTS and robust offline speech recognition.
- **Dependencies:** Phase 1 complete; Speech Evaluation Matrix approved.
- **Deliverables:**
  1. **Open-Source Local TTS:** Integration of a free, open-weights neural TTS engine (Kokoro-ONNX / Piper TTS) with verified commercial redistribution licenses for both engine and model weights.
  2. **Acoustically Distinct Character Voices:** Validated footprint (~45 MB for shared-backbone Kokoro INT8 or audited Piper voice checkpoints) providing genuine timbral diversity for cast members.
  3. **Offline STT Benchmark:** Validated on-device speech recognition with graceful fallback handling when language packs are unavailable.
  4. **Single-Stream Acoustic Preemption:** Maintained <100ms switching latency `[Engineering Budget Estimate]`.
- **Risks:** APK bundle size increase from embedded neural voice weights (must stay <= 100MB total).
- **Evidence Required:** License audit receipts; latency benchmarks on Android mid-range devices; offline speech decodability logs.
- **Acceptance Gate:** 100% offline speech synthesis and recognition operating with verified redistributable licenses.
- **Relative Effort:** **L**

---

### Phase 5: Visual Identity, Mascots & Accessibility Accommodations
- **Mission:** Implement high-charm vector character artwork, full WCAG 2.2 AA accessibility accommodations in the user interface, and tailored kid/adult presentation modes.
- **Dependencies:** Phase 1 complete.
- **Deliverables:**
  1. **Vector Mascot Artwork:** Replace React Native geometric placeholders with professionally designed Lottie or Rive vector animations for all 8 characters.
  2. **UI-Wired Accessibility Engine:** Integrate `src/accessibility.ts` into `src/theme.ts` (dyslexia font scaling, line-focus guide, high-contrast monochrome mode).
  3. **Screen Reader Semantic Tree:** Complete TalkBack and VoiceOver labeling and focus management across all 34 screens and modals.
  4. **Kid vs. Adult Presentation Modes:** Playful gamified layout for kids; sleek data-focused layout for adult professionals.
- **Risks:** Memory overhead from complex vector animations on low-end Android devices.
- **Evidence Required:** Contrast ratio test reports (>4.5:1 text, >3.0:1 UI); TalkBack navigation video/logs.
- **Acceptance Gate:** WCAG 2.2 AA verified; screen readers navigate complete lesson flow.
- **Relative Effort:** **M**

---

### Phase 6: Interactive Real-World Communication & Composition
- **Mission:** Deliver branching situational dialogues, continuous bilingual graded readers, and structured composition feedback.
- **Dependencies:** Phase 3 and Phase 4 complete.
- **Deliverables:**
  1. **Branching Dialogue Simulator:** Multi-turn situational dialogues with conversational branching and pragmatic feedback (replaces keyword-matching Roleplay).
  2. **Graded Bilingual Readers:** 20 tap-to-read cultural stories per language with inline lexical popovers and comprehension checks.
  3. **Interactive Composition Desk:** Free-form writing challenges with morphological and syntactic rule diagnostics.
- **Risks:** High authoring complexity for conversational branching state machines.
- **Evidence Required:** Dialogue graph validation tests; story comprehension test coverage.
- **Acceptance Gate:** Functional communicative scenarios playable across all 4 target languages.
- **Relative Effort:** **L**

---

### Phase 7: Production Qualification & Store Release
- **Mission:** Execute rigorous physical multi-device Android validation, complete child privacy legal compliance, and release to Google Play.
- **Dependencies:** Phases 1 through 6 complete.
- **Deliverables:**
  1. **Physical Multi-Device Matrix:** Validation across at least 8 physical Android devices (Android 10 to 15, low-end to flagship, phones and tablets).
  2. **Legal & Privacy Audit:** Formal compliance verification for COPPA, GDPR-K, and Egyptian Child Protection Law.
  3. **Production Google Play Build:** Signed release AAB with monotonic `versionCode` (verified against Play Console history).
  4. **Public Release:** Deployed to Google Play Closed Testing -> Production.
- **Risks:** Store policy rejections regarding permissions or child safety.
- **Evidence Required:** Multi-device test logs; 0 crashes across 10,000 automated actions; signed APK/AAB release checksums.
- **Acceptance Gate:** 100% store approval and successful production release.
- **Relative Effort:** **M**
