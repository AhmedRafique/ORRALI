# Tasks: Synchronize Complete SWE.1 Software Requirements Specification Baseline

**Work-ID**: `sync-orrali-srs`

**Track**: change

**Input**: the work item's delta folder — `artifacts/changes/sync-orrali-srs/`.

**Prerequisites**: the front doc — `requirements.md` (authoritative software requirements contract specifying REQ-001 through REQ-031) — and `design.md` (architectural design, component touch plan, REQ → Implementation Mapping, and phase breakdown). The design's Header carries the Components (Curriculum, AudioCoordinator, LexiconAnatomy, AlphabetPhonics, GrammarTenses, SpeechRecognition, ReadingLab, WritingLab, ExerciseEngine, AssessmentMastery, FSRSAdaptiveScheduler, DesignSystemUIX, MascotCompanion, GamificationLeagues, ParentDashboard, AccessibilityEngine, LocalizationEngine, ContentQualityPipeline, SecurityChildProtection, PlatformPerformance, RelationalPersistence, AnalyticsTelemetry, EthicalMonetization, ReleaseVerification) and Safety Level (N/A — Non-AUTOSAR mobile educational application).

**Tests**: Tests are NOT optional. Every REQ that touches executable code has dedicated test tasks executed via the Node native test runner and TypeScript compiler (`tsx --test`). Tests verify curriculum progression, single-stream audio mutual exclusion (<25ms preemption), 100% lexical anatomy token breakdown, arithmetic parent security gates, WCAG 2.2 Level AA contrast ratios, and COPPA/GDPR zero-PII data quarantine.

**Organisation**: Tasks are organized into 15 coherent, dependency-ordered phases aligned with `design.md`'s Phase Breakdown. Each phase forms one reviewable git commit unit for the implementer. Within each phase, every requirement (REQ-001 through REQ-031) is explicitly tagged and satisfied by implementation tasks followed by test verification tasks.

**Format**: `- [ ] T### [P?] [REQ-NNN?] Description — exact file path(s) — Validate: <how this task is checked>`

---

## Phase 1 — Setup & Environment Validation

*(Validates TypeScript compiler environment, package dependencies, and test runner harness. Blocks subsequent phases.)*

- [x] T001 Validate TypeScript environment, compiler configuration, and package dependencies — `package.json`, `tsconfig.json` — Validate: `npm run typecheck`
- [x] T002 [P] Verify test runner harness and existing test suite baseline — `src/__tests__/build-verification.test.ts` — Validate: `npx tsx --test src/__tests__/build-verification.test.ts`

---

## Phase 2 — Foundational Architecture & Shared Type Contracts

*(Establishes shared data model contracts, curriculum hierarchies, exercise schemas, and profile interfaces in `src/types.ts`. Blocks consumer phases.)*

- [x] T003 Define core curriculum, lesson hierarchy, activity item, and exercise type definitions per design decision "Domain-Driven Separation of Functional Interfaces" — `src/types.ts` — Validate: `npm run typecheck`
- [x] T004 [P] Define audio coordination mutex, FSRS card state, and privacy telemetry event contracts per design decision "Centralized State Modeling" — `src/types.ts` — Validate: `npm run typecheck`
- [x] T005 Validate type exports and module bindings across root package index — `src/types.ts`, `index.ts` — Validate: `npm run typecheck`

---

## Phase 3 — REQ-001, REQ-003, REQ-031: Core Curriculum, Phonics & Literacy Foundation

*(Zero-to-mastery curriculum containment tree, alphabet phonics catalog, stroke tracing data, and early childhood acoustic calibration.)*

- [x] T006 [REQ-001] Implement seven-tier Level 0–6 curriculum hierarchy, pedagogical lesson phases (introduce, guided, free, produce, check), and age-band item caps (Little <= 4, Kids <= 6, Teens <= 8, Adults <= 10) — `src/content/index.ts`, `src/content/fr.ts`, `src/content/de.ts`, `src/content/es.ts` — Validate: `npm run typecheck`
- [x] T007 [P] [REQ-003] Implement alphabet phonics catalog, stroke tracing coordinates, letter audio bindings, and handwriting validation geometry — `src/alphabet.ts` — Validate: `npm run typecheck`
- [x] T008 [P] [REQ-031] Implement child acoustic calibration with fundamental pitch compensation (F0), syllable segmentation chunks, and intra-word pause tolerance — `src/speakNaturally.ts`, `src/alphabet.ts` — Validate: `npm run typecheck`
- [x] T009 [REQ-001] Unit test verifying continuous curriculum progression, age-band item caps, prerequisite unlock logic, and Level 0–6 integrity — `src/__tests__/curriculum-expansion.test.ts` — Validate: `npx tsx --test src/__tests__/curriculum-expansion.test.ts`
- [x] T010 [P] [REQ-003] Unit test verifying alphabet literacy, letter tracing stroke order, and phonics audio associations — `src/__tests__/alphabet-literacy.test.ts` — Validate: `npx tsx --test src/__tests__/alphabet-literacy.test.ts`
- [x] T011 [P] [REQ-031] Unit test verifying child speech recognition tolerances, pitch adjustment algorithms, and rhythmic syllable clap animations — `src/__tests__/real-speech.test.ts`, `src/__tests__/phoneme-clinic.test.ts` — Validate: `npx tsx --test src/__tests__/real-speech.test.ts src/__tests__/phoneme-clinic.test.ts`

---

## Phase 4 — REQ-004, REQ-028: Lexicon, Vocabulary & Tap-to-Inspect Anatomy

*(Master bilingual dictionaries, semantic exploration clusters, and 100% tap-to-inspect sentence anatomy token breakdown.)*

- [x] T012 [REQ-004] Implement master bilingual lexicon registry, CEFR level tagging, semantic word exploration clusters, and contextual examples — `src/lexicon.ts`, `src/anatomy/lexiconData.ts` — Validate: `npm run typecheck`
- [x] T013 [REQ-028] Implement 100% tap-to-inspect sentence anatomy parser with token decomposition, contraction resolution, and grammatical gender/case tags — `src/anatomy.ts` — Validate: `npm run typecheck`
- [x] T014 [REQ-004] Unit test verifying master lexicon completeness, semantic associations, and bilingual definition resolution — `src/__tests__/lexicon.test.ts`, `src/__tests__/domain-lexicon.test.ts` — Validate: `npx tsx --test src/__tests__/lexicon.test.ts src/__tests__/domain-lexicon.test.ts`
- [x] T015 [P] [REQ-028] Unit test verifying 100% lexical anatomy token breakdown, contraction handling, and grammatical tag accuracy across all curriculum phrases — `src/__tests__/anatomy.test.ts` — Validate: `npx tsx --test src/__tests__/anatomy.test.ts`

---

## Phase 5 — REQ-005, REQ-006: Grammar, Verbs & 12-Tense Dynamic Timelines

*(Grammar progression rules, irregular verb conjugation tables, morphological error tags, and dynamic 12-tense timeline visualizer.)*

- [x] T016 [REQ-005] Implement grammar progression rules, irregular verb conjugation matrices, and morphological error classification (agreement, tense, mood) — `src/verbs.ts`, `src/tenses.ts` — Validate: `npm run typecheck`
- [x] T017 [REQ-006] Implement 12-tense timeline engine with temporal aspect mapping (past, present, future, continuous, perfect) and marker coordinate calculations — `src/tenses.ts` — Validate: `npm run typecheck`
- [x] T018 [REQ-005] Unit test verifying verb conjugation matrices, root-stem morphological transformations, and error categorization — `src/__tests__/verb-gym.test.ts` — Validate: `npx tsx --test src/__tests__/verb-gym.test.ts`
- [x] T019 [P] [REQ-006] Unit test verifying 12-tense timeline coordinate mapping, temporal aspect classification, and interactive timeline rendering — `src/__tests__/tenses-timeline-engine.test.ts` — Validate: `npx tsx --test src/__tests__/tenses-timeline-engine.test.ts`

---

## Phase 6 — REQ-007, REQ-008, REQ-027: Audio Coordination, Single-Stream Preemption & Speech

*(Centralized AudioCoordinator, acoustic mutual exclusion with sub-25ms preemption, earcon sequencing, and phoneme-level speech drills.)*

- [x] T020 [REQ-008] Implement centralized `AudioCoordinator` with atomic lock mutex, playback speed scaling (0.75x, 1.0x, 1.25x), and audio map resolution — `src/audio.ts`, `src/audioSpeed.ts`, `src/audioMap.ts` — Validate: `npm run typecheck`
- [x] T021 [REQ-027] Implement sub-25ms acoustic preemption (`AUDIO_PREEMPT_TIMEOUT_MS = 25`) and earcon-to-phrase audio sequencing — `src/audio.ts`, `src/earcons.ts` — Validate: `npm run typecheck`
- [x] T022 [P] [REQ-007] Implement phoneme-level pronunciation scoring, shadow recording buffer capture, and acoustic waveform comparison — `src/speakNaturally.ts`, `src/shadowStudio.ts` — Validate: `npm run typecheck`
- [x] T023 [REQ-008] Unit test verifying single-stream audio coordinator isolation, zero stream overlap, and speed multiplier accuracy — `src/__tests__/audio-isolation-coordinator.test.ts`, `src/__tests__/audio-speed.test.ts` — Validate: `npx tsx --test src/__tests__/audio-isolation-coordinator.test.ts src/__tests__/audio-speed.test.ts`
- [x] T024 [P] [REQ-027] Unit test verifying acoustic mutual exclusion, <100ms preemption cutoff, and sequential earcon playback — `src/__tests__/audio-isolation-coordinator.test.ts`, `src/__tests__/acoustic-ear-trainer.test.ts` — Validate: `npx tsx --test src/__tests__/audio-isolation-coordinator.test.ts src/__tests__/acoustic-ear-trainer.test.ts`
- [x] T025 [P] [REQ-007] Unit test verifying pronunciation evaluation scoring, phonemic accuracy analysis, and shadow studio audio comparison — `src/__tests__/real-speech.test.ts`, `src/__tests__/shadow-studio.test.ts` — Validate: `npx tsx --test src/__tests__/real-speech.test.ts src/__tests__/shadow-studio.test.ts`

---

## Phase 7 — REQ-009, REQ-010: Reading Comprehension & Writing Composition Labs

*(Graded bilingual readers, synchronized sentence highlighting, progressive writing path, and 8-point composition assessment.)*

- [x] T026 [REQ-009] Implement graded bilingual reading passages, synchronized sentence audio highlighting, tap-to-gloss popups, and comprehension checks — `src/cafeLibrary.ts` — Validate: `npm run typecheck`
- [x] T027 [P] [REQ-010] Implement progressive writing composition engine, orthographic error detection, and 8-point compositional rubric evaluation — `src/writing/engine.ts`, `src/writing/catalog.ts` — Validate: `npm run typecheck`
- [x] T028 [REQ-009] Unit test verifying reading passage level progression, audio-text sync highlighting, and bilingual reading comprehension scoring — `src/__tests__/cafe-library.test.ts` — Validate: `npx tsx --test src/__tests__/cafe-library.test.ts`
- [x] T029 [P] [REQ-010] Unit test verifying writing composition rubrics, orthographic correction feedback, and writing catalog integrity — `src/__tests__/writing-lab.test.ts` — Validate: `npx tsx --test src/__tests__/writing-lab.test.ts`

---

## Phase 8 — REQ-011: Multi-Modal Exercise Engine & Distractor Integrity

*(25 multi-modal exercise activity types, pedagogical distractor uniqueness validation, and fuzzy string match normalization.)*

- [x] T030 [REQ-011] Implement 25 multi-modal exercise activity types, distractor generator with strict uniqueness constraints, and fuzzy diacritic/punctuation normalizer — `src/exercises.ts`, `src/textMatch.ts` — Validate: `npm run typecheck`
- [x] T031 [REQ-011] Unit test verifying exercise distractor uniqueness, zero duplicated options, scramble mechanics, and fuzzy match tolerance — `src/__tests__/pedagogical-distractors.test.ts`, `src/__tests__/scramble.test.ts`, `src/__tests__/lesson-logic.test.ts` — Validate: `npx tsx --test src/__tests__/pedagogical-distractors.test.ts src/__tests__/scramble.test.ts src/__tests__/lesson-logic.test.ts`

---

## Phase 9 — REQ-012, REQ-013: Adaptive Placement & FSRS Spaced Repetition

*(15-item CEFR adaptive placement testing engine and continuous FSRS DSR memory retrievability scheduling.)*

- [x] T032 [REQ-012] Implement 15-item adaptive CEFR placement engine, question branching difficulty, and competency milestone unlock logic — `src/placement.ts`, `src/milestones.ts` — Validate: `npm run typecheck`
- [x] T033 [P] [REQ-013] Implement Free Spaced Repetition Scheduler (FSRS) DSR memory modeling, retrievability decay curves, and next-review interval calculation — `src/fsrs.ts`, `src/learnerModel.ts`, `src/srs.ts` — Validate: `npm run typecheck`
- [x] T034 [REQ-012] Unit test verifying CEFR placement convergence, milestone unlocking, and diagnostic proficiency assessment — `src/__tests__/placement.test.ts`, `src/__tests__/milestones.test.ts` — Validate: `npx tsx --test src/__tests__/placement.test.ts src/__tests__/milestones.test.ts`
- [x] T035 [P] [REQ-013] Unit test verifying FSRS DSR scheduling intervals, stability calculations, and spaced repetition review queues — `src/__tests__/fsrs.test.ts`, `src/__tests__/learner-model.test.ts` — Validate: `npx tsx --test src/__tests__/fsrs.test.ts src/__tests__/learner-model.test.ts`

---

## Phase 10 — REQ-014, REQ-015, REQ-016: Visual Design System, Mascots & Gamification Leagues

*(8pt grid design system tokens, vector mascot emotion states, streak protection shields, and 5-tier cultural leagues.)*

- [ ] T036 [REQ-014] Implement 8pt grid layout tokens, color palettes, typography scales, and minimum touch target geometry (>= 48x48dp) — `src/theme.ts` — Validate: `npm run typecheck`
- [ ] T037 [P] [REQ-015] Implement articulated mascot companion emotion states (idle, encouraging, celebrating, thinking), speech bubbles, and animation state transitions — `src/companion/`, `src/personas/` — Validate: `npm run typecheck`
- [ ] T038 [P] [REQ-016] Implement streak shield freeze protection, 5-tier cultural leagues (Bronze to Diamond), weekly quests, and milestone badges — `src/leagues.ts`, `src/quests.ts`, `src/badges.ts`, `src/streak.ts` — Validate: `npm run typecheck`
- [ ] T039 [REQ-014] Unit test verifying design system tokens, touch target dimensions, and visual hierarchy constants — `src/__tests__/design-system.test.ts` — Validate: `npx tsx --test src/__tests__/design-system.test.ts`
- [ ] T040 [P] [REQ-015] Unit test verifying mascot emotion state machine triggers, contextual feedback delivery, and persona behaviors — `src/__tests__/dynamic-feedback.test.ts`, `src/__tests__/animated-companion.test.ts` — Validate: `npx tsx --test src/__tests__/dynamic-feedback.test.ts src/__tests__/animated-companion.test.ts`
- [ ] T041 [P] [REQ-016] Unit test verifying gamification league promotions, streak freeze consumption, and weekly quest reward fulfillment — `src/__tests__/leagues.test.ts`, `src/__tests__/quests.test.ts`, `src/__tests__/streak-vault.test.ts` — Validate: `npx tsx --test src/__tests__/leagues.test.ts src/__tests__/quests.test.ts src/__tests__/streak-vault.test.ts`

---

## Phase 11 — REQ-002, REQ-017, REQ-021, REQ-025, REQ-029: Parent Oversight, Arithmetic Gate & Child Privacy

*(Multi-profile management, arithmetic parent security gate, quiet hours curfew, COPPA child privacy boundaries, and ethical monetization firewall.)*

- [ ] T042 [REQ-002] Implement guided onboarding flow with age-band gate and multi-profile registry supporting up to 6 isolated learner profiles — `src/parentDashboard.ts` — Validate: `npm run typecheck`
- [ ] T043 [REQ-029] Implement arithmetic parent challenge generator (a * b - c), 30-second TTL verification token, and 3-attempt cooldown lockout — `src/parentDashboard.ts` — Validate: `npm run typecheck`
- [ ] T044 [REQ-017] Implement parent dashboard oversight, quiet hours curfew schedule enforcement, and daily screen-time limit tracking — `src/parentDashboard.ts` — Validate: `npm run typecheck`
- [ ] T045 [REQ-021] Implement COPPA, GDPR, and Law 151 zero-PII data quarantine, local-only progress storage, and consent audit logging — `src/parentDashboard.ts`, `src/events.ts` — Validate: `npm run typecheck`
- [ ] T046 [REQ-025] Implement ethical monetization perimeter preventing in-app purchases, advertisements, and commercial upsells on child profiles — `src/parentDashboard.ts` — Validate: `npm run typecheck`
- [ ] T047 [REQ-002] Unit test verifying guided onboarding walkthrough, maximum 6-profile capacity limit, and isolated profile state — `src/__tests__/onboarding-flow.test.ts` — Validate: `npx tsx --test src/__tests__/onboarding-flow.test.ts`
- [ ] T048 [P] [REQ-029] Unit test verifying arithmetic parent gate challenge generation, solution verification, token TTL expiry, and lockout cooldown — `src/__tests__/parent-teacher-dashboard.test.ts` — Validate: `npx tsx --test src/__tests__/parent-teacher-dashboard.test.ts`
- [ ] T049 [P] [REQ-017] Unit test verifying parent dashboard metrics, quiet hours curfew cutoff, and screen time duration alerts — `src/__tests__/parent-teacher-dashboard.test.ts` — Validate: `npx tsx --test src/__tests__/parent-teacher-dashboard.test.ts`
- [ ] T050 [P] [REQ-021] Unit test verifying child privacy protections, COPPA zero-PII data quarantine, and local-only persistence guarantees — `src/__tests__/parent-teacher-dashboard.test.ts` — Validate: `npx tsx --test src/__tests__/parent-teacher-dashboard.test.ts`
- [ ] T051 [P] [REQ-025] Unit test verifying commercial monetization firewall, suppression of ad networks, and external link protection — `src/__tests__/parent-teacher-dashboard.test.ts` — Validate: `npx tsx --test src/__tests__/parent-teacher-dashboard.test.ts`

---

## Phase 12 — REQ-018, REQ-030: Accessibility WCAG 2.2 AA & Multi-Sensory Support

*(Mathematical contrast ratio validation (>= 4.5:1), TalkBack/VoiceOver semantic labels, reduced motion, dyslexia fonts, and multi-sensory accommodations.)*

- [ ] T052 [REQ-018] Implement WCAG 2.2 Level AA relative luminance contrast validation (>= 4.5:1), color-blind triple indicators, and screen reader accessibility properties — `src/accessibility.ts` — Validate: `npm run typecheck`
- [ ] T053 [P] [REQ-030] Implement multi-sensory accommodations, dyslexia font typography scaling, high-contrast themes, and haptic feedback pattern toggles — `src/accessibility.ts`, `src/sensory.ts` — Validate: `npm run typecheck`
- [ ] T054 [REQ-018] Unit test verifying WCAG 2.2 AA relative luminance formulas, minimum contrast compliance, and accessibility announcement bindings — `src/__tests__/accessibility-engine.test.ts` — Validate: `npx tsx --test src/__tests__/accessibility-engine.test.ts`
- [ ] T055 [P] [REQ-030] Unit test verifying multi-sensory accommodations, dyslexia font options, and haptic trigger patterns — `src/__tests__/accessibility-engine.test.ts`, `src/__tests__/sensory.test.ts` — Validate: `npx tsx --test src/__tests__/accessibility-engine.test.ts src/__tests__/sensory.test.ts`

---

## Phase 13 — REQ-019, REQ-020: Localization, RTL Arabic Mirroring & CQA Pipeline

*(Bilingual English/Arabic string catalogs, bidirectional UI layout mirroring, and automated 5-stage Content Quality Assurance bot simulation.)*

- [ ] T056 [REQ-019] Implement bilingual English/Arabic localization catalogs, I18n translation resolver, and RTL layout mirroring transforms — `src/i18n.ts` — Validate: `npm run typecheck`
- [ ] T057 [P] [REQ-020] Implement automated 5-stage Content Quality Assurance (CQA) playthrough bot simulator and curriculum audit scripts — `src/cqa.ts`, `scripts/audit_content.ts` — Validate: `npm run typecheck`
- [ ] T058 [REQ-019] Unit test verifying localization key completeness, Arabic numeral formatting, and bidirectional RTL layout mirroring — `src/__tests__/localization-and-i18n.test.ts` — Validate: `npx tsx --test src/__tests__/localization-and-i18n.test.ts`
- [ ] T059 [P] [REQ-020] Unit test verifying automated CQA bot playthrough simulation, untranslated token detection, and curriculum asset integrity — `src/__tests__/content-quality-pipeline.test.ts` — Validate: `npx tsx --test src/__tests__/content-quality-pipeline.test.ts`

---

## Phase 14 — REQ-022, REQ-023, REQ-024: Relational Persistence, Offline Sync, Telemetry & Performance

*(SQLite WAL relational persistence, optimistic concurrency versioning, privacy-preserving event telemetry, and mobile heap performance budgets.)*

- [ ] T060 [REQ-023] Implement SQLite WAL mode persistence, relational schema migrations (`progress_store`, `exercise_attempts`, `learning_events`), and repository optimistic concurrency versioning — `src/db.ts`, `src/repository.ts`, `src/store.ts`, `src/cloudSync.ts` — Validate: `npm run typecheck`
- [ ] T061 [P] [REQ-024] Implement privacy-preserving telemetry event collector with local 100-event ring buffer and zero PII logging — `src/events.ts`, `src/telemetry.ts` — Validate: `npm run typecheck`
- [ ] T062 [P] [REQ-022] Implement client JavaScript heap memory budget enforcement (<120MB), audio object unmount cleanup, and animation teardown — `src/audio.ts`, `src/theme.ts` — Validate: `npm run typecheck`
- [ ] T063 [REQ-023] Unit test verifying SQLite relational operations, schema migration idempotency, optimistic concurrency conflict resolution, and offline sync state — `src/__tests__/repository.test.ts`, `src/__tests__/cloud-sync.test.ts` — Validate: `npx tsx --test src/__tests__/repository.test.ts src/__tests__/cloud-sync.test.ts`
- [ ] T064 [P] [REQ-024] Unit test verifying telemetry event buffering, 100-event ring buffer capping, and zero-PII event sanitization — `src/__tests__/telemetry.test.ts`, `src/__tests__/learning-events.test.ts` — Validate: `npx tsx --test src/__tests__/telemetry.test.ts src/__tests__/learning-events.test.ts`
- [ ] T065 [P] [REQ-022] Unit test verifying platform performance limits, memory heap thresholds, and rapid navigation teardown stability — `src/__tests__/production-gold-verification.test.ts` — Validate: `npx tsx --test src/__tests__/production-gold-verification.test.ts`

---

## Phase 15 — Final Phase: Verification, PlantUML Sync & Release Governance (REQ-026)

*(Full adversarial bug-hunter stress testing across all 31 REQs, PlantUML diagram synchronization, full typecheck, and full automated test suite pass.)*

- [ ] T066 [REQ-026] Execute multi-device adversarial bug-hunter stress suite validating distractor uniqueness, zero audio stream bleed, and extreme input strings across all 31 requirements — `src/__tests__/adversarial-audit.test.ts`, `src/__tests__/round1-adversarial-audit.test.ts`, `src/__tests__/round2-adversarial-audit.test.ts`, `src/__tests__/round3-adversarial-audit.test.ts` — Validate: `npx tsx --test src/__tests__/adversarial-audit.test.ts src/__tests__/round1-adversarial-audit.test.ts src/__tests__/round2-adversarial-audit.test.ts src/__tests__/round3-adversarial-audit.test.ts`
- [ ] T067 [REQ-026] Synchronize PlantUML architecture and lesson flow diagrams with SWE.1 specification baseline per project memory instructions — `docs/architecture.puml`, `docs/lesson-flow.puml` — Validate: manual check of PlantUML component declarations against `design.md` Component Architecture
- [ ] T068 [REQ-026] Execute full repository static analysis across all application source files, type contracts, and test suites — `tsconfig.json` — Validate: `npm run typecheck`
- [ ] T069 [REQ-026] Run complete automated test suite to verify 100% pass rate across all 86 test suites — `package.json`, `src/__tests__/` — Validate: `npm test`
- [ ] T070 [REQ-026] Verify requirements traceability matrix and confirm every REQ acceptance criterion is satisfied by automated test suites — `artifacts/changes/sync-orrali-srs/requirements.md` — Validate: manual inspection of Traceability table and test mapping

---

## Dependencies

- Phase 1 (Setup) blocks Phase 2 (Foundational Architecture & Types) and all subsequent phases.
- Phase 2 (Shared Type Contracts) blocks Phases 3 through 14.
- Within each REQ phase: type contracts and interfaces serialize before business logic implementations; implementations serialize before unit test execution.
- Independent phases without file collisions can execute concurrently:
  - Phase 4 (Lexicon & Anatomy) can run in parallel with Phase 5 (Grammar & Tenses).
  - Phase 7 (Reading & Writing Labs) can run in parallel with Phase 8 (Exercise Engine).
  - Phase 9 (Placement & FSRS) can run in parallel with Phase 10 (Design System & Gamification).
  - Phase 12 (Accessibility) can run in parallel with Phase 13 (Localization & CQA).
- Phase 15 (Final Phase: Verification & Release Governance) depends on all Phases 1 through 14 closing successfully.

---

## REQ Coverage Matrix

| Requirement | Implementation Task(s) | Test / Verification Task(s) | Status |
| ----------- | ---------------------- | --------------------------- | ------ |
| **REQ-001** | T006                   | T009                        | Covered |
| **REQ-002** | T042                   | T047                        | Covered |
| **REQ-003** | T007                   | T010                        | Covered |
| **REQ-004** | T012                   | T014                        | Covered |
| **REQ-005** | T016                   | T018                        | Covered |
| **REQ-006** | T017                   | T019                        | Covered |
| **REQ-007** | T022                   | T025                        | Covered |
| **REQ-008** | T020                   | T023                        | Covered |
| **REQ-009** | T026                   | T028                        | Covered |
| **REQ-010** | T027                   | T029                        | Covered |
| **REQ-011** | T030                   | T031                        | Covered |
| **REQ-012** | T032                   | T034                        | Covered |
| **REQ-013** | T033                   | T035                        | Covered |
| **REQ-014** | T036                   | T039                        | Covered |
| **REQ-015** | T037                   | T040                        | Covered |
| **REQ-016** | T038                   | T041                        | Covered |
| **REQ-017** | T044                   | T049                        | Covered |
| **REQ-018** | T052                   | T054                        | Covered |
| **REQ-019** | T056                   | T058                        | Covered |
| **REQ-020** | T057                   | T059                        | Covered |
| **REQ-021** | T045                   | T050                        | Covered |
| **REQ-022** | T062                   | T065                        | Covered |
| **REQ-023** | T060                   | T063                        | Covered |
| **REQ-024** | T061                   | T064                        | Covered |
| **REQ-025** | T046                   | T051                        | Covered |
| **REQ-026** | T066, T067, T068, T069 | T066, T068, T069, T070      | Covered |
| **REQ-027** | T021                   | T024                        | Covered |
| **REQ-028** | T013                   | T015                        | Covered |
| **REQ-029** | T043                   | T048                        | Covered |
| **REQ-030** | T053                   | T055                        | Covered |
| **REQ-031** | T008                   | T011                        | Covered |

## Approval record

<!-- Written by approval-record.mjs at each approval — one row per approval; do not edit by hand. -->

| Approved by | Date and time | Content fingerprint |
| ----------- | ------------- | ------------------- |
| Ahmed RAFIQUE <ahmed.rafique@valeo.com> | 2026-12-19 00:32 (UTC+02:00) | 6066b748 |
