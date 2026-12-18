# Investigation Notes: Complete SWE.1 ORRALI Software Requirements Specification (ORR-SRS-001)

**Work-ID**: `sync-orrali-srs`

**Track**: change

**Created**: 2026-12-18

**Status**: non-normative — engineering context only

> **This file is NOT the requirements.** It is the Analyst's record of the
> codebase investigation that preceded them: what was read, what was found,
> and the constraints the solution inherits. It exists so that
> `requirements.md` can stay **solution-free** while the investigation
> evidence is still available to `/lite.design` (which reads this file as its
> starting knowledge) and to `/lite.qualify` (which checks it was done).
>
> Code-level facts — file paths, symbol names, signatures, types, build
> recipes, dependency refs — belong HERE and nowhere in `requirements.md`.
> Nothing in this file is a requirement, and nothing here may be used as a
> design decision: it is what the code IS today, not what the change must do
> or how it must do it.

## Project facts

- **Project type**: Non-AUTOSAR — **deciding evidence**: none found — Non-AUTOSAR. The workspace contains no `.arxml` files, no AUTOSAR RTE layer or `Rte_*` headers, no BSW/MCAL configuration files, no Vector DaVinci or EB tresos workspace, and no `.vsettings/manifest.yaml`. The project is a pure mobile application built with React Native 0.88.1, Expo 58.0.25, TypeScript 6.0.3, SQLite relational persistence (`expo-sqlite`), and native audio modules (`expo-audio`, `expo-speech`).
- **Build**: Built and tested using Node.js, npm, TypeScript compiler (`tsc --noEmit`), and `tsx` test runner (`tsx --test src/__tests__/**/*.test.ts`). Application packaging is configured via Expo CLI and EAS Build (`eas.json`).

## Files read

- `package.json` — Defines package dependencies (`expo`, `react-native`, `expo-audio`, `expo-sqlite`, `expo-speech`, `@react-native-async-storage/async-storage`), TypeScript compiler settings, and build/test scripts.
- `app.json` — Expo mobile application manifest defining bundle identifiers, display orientation, scheme, icon assets, and permissions.
- `tsconfig.json` — TypeScript compiler configuration extending `expo/tsconfig.base` with strict type checking.
- `README.md` — Architecture summary describing the European Triad curriculum (French, German, Spanish), 4-tab guided layout, vector mascots, FSRS memory model, and audio asset map.
- `AGENTS.md` — Mobile-first development guidelines for Expo 58, Expo Router, EAS workflows, and native directory generation policies.
- `BUGS.md` — Historical defect tracking registry recording fixes for UI cramming, translation omissions, audio stream bleed, and mascot rendering.
- `ROADMAP.md` — Product milestones and version logs tracking releases from prototype v1.0.0 through production v10.0.0.
- `src/types.ts` — Core domain type contracts defining `Course`, `Lesson`, `Item`, `Exercise`, `PronunciationResult`, `AnswerEvaluation`, `Card`, and `Progress`.
- `src/audio.ts` — Centralized audio coordinator enforcing single-stream preemption (`stopAllAudio()`), dual-speed playback rates, earcon chime sequencing, and TTS management.
- `src/audioSpeed.ts` — Playback speed multiplier resolver supporting standard 1.0x and slow 0.72x speed modes.
- `src/audioMap.ts` — Static asset mapping binding curriculum item identifiers to pre-rendered neural MP3 audio files.
- `src/anatomy.ts` — Sentence breakdown and lexical anatomy engine calculating token definitions, parts of speech, and grammatical genders.
- `src/anatomy/lexiconData.ts` — Master bilingual dictionaries for French, German, and Spanish with cognate expansion and elision resolution.
- `src/alphabet.ts` — Level 0 literacy foundation defining letter records, stroke vectors, minimal sound pairs, diacritic keyboards, and Arabic L1 contrast tables.
- `src/tenses.ts` — 12-tense master registry with timeline coordinates, morphological error classifications, and word-order syntactic chunk builders.
- `src/verbs.ts` — Conjugation tables and evaluation logic for regular and irregular verbs across French, German, and Spanish.
- `src/accessibility.ts` — Mathematical WCAG 2.2 AA contrast ratio calculators, dyslexia typography styling, and non-color status indicators.
- `src/parentDashboard.ts` — Multi-profile registry supporting up to 6 profiles, arithmetic parent gate challenge generator, quiet hours enforcement, and GDPR/COPPA export formats.
- `src/cqa.ts` — Content quality assurance validator enforcing lifecycle stages (Draft to Published), true-cognate whitelists, and automated curriculum QA bot simulation.
- `src/db.ts` — SQLite relational persistence layer implementing WAL mode, automated schema migrations, user progress storage, and offline transaction rollback.
- `src/events.ts` — Formal learning event telemetry taxonomy and privacy filtering ensuring zero personal data capture.
- `src/fsrs.ts` — Free Spaced Repetition Scheduler implementing DSR memory modeling with dynamic interval scaling.
- `src/theme.ts` — Design system tokens establishing 8pt spacing grid, accessible typography scale, elevation shadows, and theme palettes.
- `src/exercises.ts` — Multi-modal exercise engine supporting 25 activity types, distractor integrity checks, and normalization logic.
- `src/placement.ts` — Adaptive CEFR placement test engine evaluating multi-level competency and awarding retroactive unit unlocks.
- `src/i18n.ts` — Bilingual string catalogs supporting Arabic (RTL) and English (LTR) with layout mirroring directives.
- `src/scoring.ts` — Pedagogy scoring engine computing XP formulas, streak milestones, and consecutive combo heat multipliers.
- `src/telemetry.ts` — Diagnostic telemetry buffer capturing error events with timestamp and component context without PII.
- `src/errorBoundary.tsx` — Global React error boundary preventing fatal white-screen crashes and capturing diagnostic context.
- `src/leagues.ts` — Cultural fluency leagues managing competitive tier assignments, weekly promotions, and demotion thresholds.
- `src/quests.ts` — Daily and weekly quest generation and completion tracking.
- `src/gender.ts` — Grammatical gender detection and article agreement validation for European Triad nouns.
- `src/cloudSync.ts` — Cloud backup and restore abstraction providing dual-write synchronization for learner progress.

## Components / modules in scope

- **Curriculum Architecture** (`src/content/`, `src/types.ts`)
- **Audio Coordinator** (`src/audio.ts`, `src/audioSpeed.ts`, `src/audioMap.ts`)
- **Lexicon and Anatomy** (`src/anatomy.ts`, `src/anatomy/lexiconData.ts`, `src/lexicon/`)
- **Alphabet and Phonics** (`src/alphabet.ts`)
- **Grammar and Tenses** (`src/tenses.ts`, `src/verbs.ts`, `src/grammar/`)
- **Speaking and Pronunciation** (`src/speakNaturally.ts`, `src/shadowStudio.ts`)
- **Reading and Text Comprehension** (`src/cafeLibrary.ts`, `src/content/stories.ts`)
- **Writing and Composition Lab** (`src/writing/`)
- **Exercise Engine** (`src/exercises.ts`, `src/textMatch.ts`)
- **Assessment and Mastery** (`src/placement.ts`, `src/milestones.ts`)
- **Adaptive Scheduler** (`src/fsrs.ts`, `src/learnerModel.ts`, `src/srs.ts`)
- **Design System and UX** (`src/theme.ts`, `src/screens/`)
- **Character and Mascot Engine** (`src/personas/`, `src/companion/`)
- **Gamification and Leagues** (`src/leagues.ts`, `src/quests.ts`, `src/badges.ts`, `src/scoring.ts`, `src/streak.ts`)
- **Parent and Teacher Oversight** (`src/parentDashboard.ts`)
- **Accessibility and WCAG Engine** (`src/accessibility.ts`)
- **Localization and i18n** (`src/i18n.ts`)
- **Content Quality Pipeline** (`src/cqa.ts`, `scripts/audit_content.ts`)
- **Security and Child Protection** (`src/parentDashboard.ts`, `src/events.ts`)
- **Platform Performance** (`src/audio.ts`, `src/theme.ts`)
- **Relational Persistence and Offline** (`src/db.ts`, `src/cloudSync.ts`, `src/repository.ts`)
- **Analytics and Telemetry** (`src/events.ts`, `src/telemetry.ts`, `src/errorBoundary.tsx`)
- **Ethical Monetization** (`src/parentDashboard.ts`, `src/store.ts`)
- **Release Verification and QA** (`src/cqa.ts`, `src/__tests__/`)

## Integration points

- **React Native & Expo APIs**: Integration with `expo-audio` for sub-150ms latency playback, `expo-speech` and `expo-speech-recognition` for child-tuned speech recognition, and `expo-sqlite` for encrypted relational persistence.
- **Accessibility APIs**: Native TalkBack (Android) and VoiceOver (iOS) accessibility properties, OS font scaling handlers (up to 200%), and RTL mirroring hooks.
- **Parent Gate Challenge Interface**: Arithmetic verification challenge contract isolating sensitive operations (purchases, data deletion, external links).
- **Single-Stream Audio Coordinator**: Atomic playback coordinator guaranteeing strict mutual exclusion between phrase audio, earcon sound effects, and text-to-speech streams.
- **Content Pipeline CI Hooks**: Automated QA bot playthrough (`simulateQaBotPlaythrough`) running in the automated test suite to validate distractor integrity and translation completeness.

## Constraints inherited from the codebase

- **Cross-Platform Mobile Support**: Must operate reliably across iOS 15+ and Android 8.0+ devices, including mid-range and low-end hardware profiles.
- **Strict Single-Audio Execution**: Under no circumstances may multiple audio streams (voice, chime, speech synthesis) play concurrently; preemption must occur within 100ms.
- **Child Protection Mandates**: COPPA, GDPR, and Egyptian Law 151 of 2020 compliance requires verifiable parental consent, zero third-party behavioral tracking, zero advertising on child profiles, and encrypted temporary voice storage.
- **Accessibility Baselines**: WCAG 2.2 AA compliance requires contrast ratios of at least 4.5:1 for standard text and 3.0:1 for large text/interactive components, minimum touch targets of 48dp (adults) and 64dp (kids), and non-color dependent state indications.
- **Offline-First Resilience**: All core learning interactions must execute completely without network connectivity; state must be stored in encrypted local relational tables.

## Read-only zones nearby

- `node_modules/` — Third-party library sources managed strictly by package manager.
- `android/` and `ios/` — Native platform directories generated via Expo prebuild / Continuous Native Generation (CNG); configured via `app.json`.
- `assets/audio/` — Pre-rendered neural audio recordings and earcon sound effect assets.

## Related in-flight work

- `None` — Green-field specification baseline establishment for ORR-SRS-001.

## Dependency target

- `N/A` — All changes are in-project application requirements.

## Knowledge base

- **Entries used**: `no knowledge base yet`
- **New findings for the knowledge base**:
  - `knowledge/overview.md` — Project is an offline-first Expo React Native educational application featuring SQLite WAL persistence, single-stream audio coordination, and bilingual Arabic/English interfaces.

## Open technical questions

- `_None._`
