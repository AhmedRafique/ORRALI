# ORRALI Phase 0 — Architecture & Maintainability Assessment

**Document ID:** ORRALI-ARCH-ASSESSMENT-002 (Revises ORRALI-ARCH-ASSESSMENT-001)  
**Target Baseline:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Audit Date:** 2026-12-20  
**Repository State:** Branch `main` (commit `3409e00`), Clean Working Tree  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. System Architecture Overview

ORRALI is structured as a client-side, offline-first mobile application built on **React Native 0.88.1**, **Expo SDK 58 (~58.0.25)**, **React 19.3.0**, and **TypeScript ~6.0.3**. It runs on both Android and iOS, with primary automated CI compilation targeting Android APK/AAB formats.

```
+----------------------------------------------------------------------------------------------------+
|                                    ENTRY POINT (index.ts)                                          |
|                                 registerRootComponent(App)                                         |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                   ROOT CONTAINER (App.tsx)                                         |
|  - ErrorBoundary Crash Guard                                                                       |
|  - Monolithic Root State: [progress, setProgress], [code, setCode], [themeMode, setThemeMode]      |
|  - Manual Tab Routing: 'home' | 'practice' | 'journey' | 'profile'                                 |
|  - Modal Overlays & Session Mounts: LessonScreen, Onboarding, Survey, Placement, Clinic, etc.      |
+----------------------------------------------------------------------------------------------------+
        |                            |                             |                       |
        v                            v                             v                       v
+----------------+          +-------------------+          +---------------+       +---------------+
|   HomeScreen   |          |  PracticeScreen   |          |ProgressScreen |       | ProfileScreen |
|  - Path Nodes  |          | - 20 Studio Hubs  |          | - CEFR Radar  |       | - Goals/Theme |
|  - Level 0 Bar |          | - Quick Modals    |          | - Badges/Stats|       | - Backup/Gate |
+----------------+          +-------------------+          +---------------+       +---------------+
        |                            |
        +-------------+--------------+
                      |
                      v
+----------------------------------------------------------------------------------------------------+
|                                      FULL-SCREEN LESSON FLOW                                       |
|                                       (src/screens/LessonScreen.tsx)                               |
|  - Multi-Modal Exercise Scaffolding (Intro, Choice, Listening, Scramble, Speaking)                 |
|  - Audio Preemption Coordinator (src/audio.ts -> stopAllAudio())                                  |
|  - Sentence Anatomy & Chromatic Gender (src/anatomy.ts, src/gender.ts)                             |
|  - Speech Recognition & Scoring (expo-speech-recognition -> src/scoring.ts)                        |
|  - In-Lesson Checkpointing & Auto-Save (SQLite WAL + AsyncStorage)                                 |
+----------------------------------------------------------------------------------------------------+
                      |
                      v
+----------------------------------------------------------------------------------------------------+
|                                     DATA & PERSISTENCE LAYER                                       |
|  - Dual Persistence Model: SQLite (expo-sqlite WAL mode) + AsyncStorage fallback                   |
|  - Relational Schema: progress_store (monolithic JSON), exercise_attempts, learning_events          |
|  - Static Curricular Assets: src/content/ (FR, DE, ES, EN), assets/audio/ (360 physical MP3s)      |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Core Subsystems Analysis

### 2.1 Navigation & Presentation Layer
- **Architecture Pattern:** Zero external navigation libraries (no React Navigation or Expo Router). All navigation is driven by local React state within `App.tsx`:
  `const [tab, setTab] = useState<'home' | 'practice' | 'journey' | 'profile'>('home');`
- **Session Routing:** When a lesson or workout starts, `App.tsx` replaces the tab view with a dedicated full-screen component (e.g. `<LessonScreen ... />`).
- **Modal Stack:** 34 distinct screen and modal components live under `src/screens/`. Most are rendered via React Native `<Modal visible={...}>` mounted within `HomeScreen`, `PracticeScreen`, or `App.tsx`.
- **Verdict:** Highly responsive and predictable for simple tab navigation without deep linking overhead. However, `App.tsx` has grown into a **1,147-line monolithic orchestrator** handling 25+ distinct completion callbacks.

### 2.2 State Management & Persistence
- **State Store:** Monolithic `Progress` object held in React state at the root of `App.tsx` and updated via `updateProgress(updater)`.
- **Dual-Layer Storage (`src/store.ts`):**
  - Layer 1 (Primary): `expo-sqlite` database (`orrali.db`) in Write-Ahead Logging (WAL) mode. Table `progress_store` holds the serialized JSON payload.
  - Layer 2 (Secondary): `@react-native-async-storage/async-storage` (`orrali.progress.v2`).
- **Granular Database Tables (`src/db.ts`):**
  - `exercise_attempts`: Logs every individual question attempt (item ID, course, exercise kind, isCorrect, latency, timestamp). Powers the Mistake Clinic (`MistakeClinicModal.tsx`).
  - `learning_events`: Structured telemetry logging for analytics and audit trails.
- **Architectural Risk:** The entire learner progress is serialized as a single JSON string in `progress_store`. While convenient for atomic save/load, as the card deck (`cards`) and completed lessons grow, serializing and deserializing several hundred kilobytes on every question completion creates unnecessary I/O thrashing.

### 2.3 Audio Coordination & Speech Engine (`src/audio.ts`)
- **Audio Preemption Coordinator (`stopAllAudio()`):**
  - Atomically clears sequence timers, releases phrase player handles, stops earcon chimes, and halts `expo-speech` synthesis before starting any new audio.
  - Strictly enforces single-stream acoustic isolation (`getActiveAudioChannelsCount() <= 1`).
- **Acoustic Asset Mapping (`src/audioMap.ts`):**
  - Maps 360 static MP3 files for Units 1–20 across French, German, and Spanish.
  - Units 21–30 and English gracefully fall back to device TTS (`expo-speech`).
- **Voice Profile Modulation (`CHARACTER_VOICE_SPECS`):**
  - All 8 character personas use the single underlying device TTS voice, modulated solely via software `pitch` (0.78 to 1.25) and `rate` (0.80 to 0.98).
- **Speech Recognition (`expo-speech-recognition`):**
  - Live STT streaming transcripts evaluated against target phrases using Levenshtein distance with position and inversion penalties (`src/scoring.ts`). Fails cleanly when offline if device lacks target language models.

---

## 3. Disconnected & "Phantom" Modules

The repository contains several sophisticated modules that are fully implemented with passing unit test suites, but are **completely disconnected** from the application's runtime UI:

| Module Path | Intended Purpose | Test Suite | Runtime Connection State | Impact & Risk |
| :--- | :--- | :--- | :---: | :--- |
| `src/i18n/useRtl.ts` | Dynamic RTL layout helper & mirrored glyphs | `a2-r5-rtl-support.test.ts` | **Disconnected** | Never imported into any screen; Arabic mode renders LTR |
| `src/fsrs.ts` | DSR FSRS adaptive spaced retrieval algorithm | `fsrs.test.ts` | **Disconnected** | `App.tsx` imports and uses legacy SM-2 from `src/srs.ts` |
| `src/learnerModel.ts` | 10-domain learner knowledge & mastery tracker | `learner-model.test.ts` | **Disconnected** | Never called by `App.tsx` or any screen |
| `src/recommendations.ts` | Explainable practice session recommendations | `recommendations.test.ts` | **Disconnected** | Only imported in its own unit test |
| `src/accessibility.ts` | WCAG 2.2 contrast validation & dyslexia styles | `accessibility-engine.test.ts` | **Disconnected** | Never imported into screens; only static `accessibilityRole` |
| `src/ecosystem.ts` | Offline pack manager & false friends guide | `ecosystem.test.ts` | **Disconnected** | Toggles mock string; never downloads real language packs |
| `src/cloudSync.ts` | Google Play Cloud Sync conflict engine | `cloud-sync.test.ts` | **Placebo** | Only generates in-memory checksum string in `ProfileScreen` |

**Conclusion:** These modules represent "specification compliance scaffolding"—code written to pass specific unit test assertions during prior development cycles without ever being integrated into the user-facing application loop.

---

## 4. Tight Coupling & Maintainability Hotspots

1. **`App.tsx` God Component (1,147 lines):**
   - Directly manages 34 modal states, 18 workout completion callbacks, theme mode toggling, course switching, daily XP tracking, and raw SQLite database hydration.
   - Any modification to lesson completion or state flow risks breaking unrelated modal interactions.
2. **`courses` vs. `allCourses` Split (`src/content/index.ts`):**
   - `courses` exports `[frCourse, deCourse, esCourse]`.
   - `allCourses` exports `[frCourse, deCourse, esCourse, enCourse]`.
   - Legacy test suites assert `courses.length === 3` and iterate through the 3 European courses.
   - Consequently, `ProgressScreen.tsx`, `ProfileScreen.tsx`, and `badges.ts` only receive `courses`, rendering English invisible in major parts of the app.
3. **Hardcoded English JSX Literals (378 strings):**
   - `scripts/audit_i18n.ts` identified 378 user-visible strings hardcoded directly in JSX across 34 screens and modals rather than invoking `t(key)`.
   - The localization subsystem cannot provide a complete Arabic user experience until these strings are extracted.

---

## 5. Architectural Reuse vs. Redesign Recommendations

### Code to Retain & Reuse (Solid Foundation)
- **Audio Isolation Coordinator (`src/audio.ts`):** Extremely reliable single-stream mutual exclusion; prevents overlapping speech and earcons.
- **SQLite Database Layer (`src/db.ts`):** Relational logging of attempts and telemetry in WAL mode provides an excellent foundation for mistake analysis.
- **Sentence Anatomy & Gender Engine (`src/anatomy.ts`, `src/gender.ts`):** Working lexical breakdown and color-coding logic.
- **Level 0 Phonics Architecture (`src/alphabet.ts`, `src/screens/level0/`):** Working alphabet and number data models with dynamic quiz generation.
- **Design System Tokens (`src/theme.ts`):** Well-structured 8pt spacing and typography scale with midnight dark mode.

### Code to Redesign / Refactor in Phase 1+
- **Decompose `App.tsx`:** Extract modal coordinator and session completion handlers into dedicated custom hooks (`useSessionCoordinator`, `useNavigationState`).
- **Unify Course Catalogs:** Retire the dual `courses`/`allCourses` export; make all screens dynamically adapt to whichever courses are loaded.
- **Wire or Prune Phantom Modules:** Either wire `useRtl.ts`, `accessibility.ts`, and `fsrs.ts` into the actual component tree, or isolate them from the 0.0.1 release baseline so documentation and code reality match.
- **Rebrand Scripted Engines:** Remove all "AI" labels from `TutorModal` and `RoleplayModal`; present them accurately as curated grammar handbooks and dialogue simulators.
