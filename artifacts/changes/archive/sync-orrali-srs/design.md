# Design: Complete SWE.1 ORRALI Software Requirements Specification (ORR-SRS-001)

<!-- This is the DELTA's design (design.md) — never the living baseline
     (architecture/…), which only /lite.consolidate edits. It merges the plan
     (technical context, phases, mapping) and the rich architecture (options,
     diagrams, data model, interfaces, component design) into ONE document. -->

**Work-ID**: `sync-orrali-srs`

**Track**: change

**Front doc**: [requirements.md](requirements.md)

**Created**: 2026-12-19

**Status**: Draft

## Header

*(Carried over from requirements.md so the design is self-contained.)*

| Field          | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| ID             | CB_ORR-SRS-001                                                 |
| Type           | Requirement                                                    |
| Summary        | Implement and synchronize complete SWE.1 ORRALI Software Requirements Specification across all 27 requirement areas |
| Status         | In Work                                                        |
| Release        | v10.0.0                                                        |
| Project type   | Non-AUTOSAR                                                    |
| Safety Level   | N/A                                                            |
| Components     | Curriculum, AudioCoordinator, LexiconAnatomy, AlphabetPhonics, GrammarTenses, SpeechRecognition, ReadingLab, WritingLab, ExerciseEngine, AssessmentMastery, FSRSAdaptiveScheduler, DesignSystemUIX, MascotCompanion, GamificationLeagues, ParentDashboard, AccessibilityEngine, LocalizationEngine, ContentQualityPipeline, SecurityChildProtection, PlatformPerformance, RelationalPersistence, AnalyticsTelemetry, EthicalMonetization, ReleaseVerification |

## Context

The language learning platform requires an authoritative, complete, and unambiguous software requirements specification conforming to automotive-grade software engineering standards (Document ORR-SRS-001). Historical evaluations of early prototypes revealed recurring defect patterns: visual cramming on compact mobile viewports, untranslated or unparsed vocabulary in interactive oral drills, overlapping audio playback streams across foreign languages, compressed mascot illustrations with static pedagogical guidance, and absence of strict child privacy and screen-time governance. The front document (`requirements.md`) establishes thirty-one formal software requirements (REQ-001 through REQ-031) spanning twenty-seven distinct pedagogical, technical, and regulatory requirement areas. 

The existing codebase provides a solid, offline-first React Native and Expo foundation comprising 90 European Triad units (French, German, Spanish), 551 automated unit tests, SQLite relational persistence in WAL mode, single-stream audio coordination, FSRS DSR memory modeling, and preliminary parent dashboard utilities. This design establishes the concrete software architecture, data structures, state machines, component interfaces, and implementation touch plans required to synchronize the complete SWE.1 specification baseline. It enforces strict acoustic mutual exclusion (<100ms preemption), 100% tap-to-inspect lexical breakdown, arithmetic parent security gates, WCAG 2.2 Level AA accessibility compliance, and zero-compromise child privacy under COPPA, GDPR, and Egyptian Data Protection Law 151 of 2020.

## Technical Context

*Derived from `investigation.md` and repository inspection. This project is a Non-AUTOSAR cross-platform mobile application.*

- **Project type**: Non-AUTOSAR
- **Language(s)**: TypeScript 6.0.3, React 19.3.0, React Native 0.88.1, Node.js
- **Target / hardware architecture**: Mobile smartphones and tablets (iOS 15+, Android 8.0+ / API 26+)
- **Toolchain / configuration recipe(s)**: npm, Expo CLI 58.0.25, EAS Build (`eas.json`), TypeScript compiler (`tsc --noEmit`), Node native test runner via `tsx` (`tsx --test src/__tests__/**/*.test.ts`)
- **Dependencies affected**: In-project core application dependencies (`expo`, `react-native`, `expo-audio`, `expo-speech`, `expo-speech-recognition`, `expo-sqlite`, `@react-native-async-storage/async-storage`, `expo-haptics`)
- **Architecture layer(s) touched**: Client Application Layers:
  - Presentation & Navigation Layer (`src/screens/`, `App.tsx`, `src/errorBoundary.tsx`)
  - Pedagogical & Domain Logic Engines (`src/*.ts`, `src/anatomy/`, `src/missions/`, `src/writing/`, `src/personas/`, `src/world/`)
  - Platform Services & Coordination (`src/audio.ts`, `src/accessibility.ts`, `src/i18n.ts`, `src/parentDashboard.ts`)
  - Data Persistence & Offline Sync (`src/db.ts`, `src/store.ts`, `src/cloudSync.ts`, `src/repository.ts`)
  - Quality Assurance & Verification (`src/cqa.ts`, `scripts/audit_content.ts`, `src/__tests__/`)
- **Memory regions affected**: Client JavaScript heap memory budget (<120MB active footprint), SQLite relational database cache (<50MB storage footprint), and preloaded audio stream buffer (<25MB)
- **Safety classification (inherited from the front doc)**: N/A (Consumer educational software; rigorous COPPA, GDPR, and Egyptian Law 151/2020 child privacy safeguards)
- **MISRA-C deviations expected**: None (Non-AUTOSAR TypeScript codebase)
- **Model-driven code involved?**: No
- **Vendor-tool-managed config touched?**: No

## Constitution Check

*GATE: must pass before this design produces `/lite.tasks`. Re-checked against the eight core principles.*

- **I. Investigate First** — The work item's `investigation.md` is fully populated with 32 files read, domain models, constraints, and read-only zones; this design builds directly on those findings without speculation: **Pass**
- **II. Understand the Project as It Actually Is** — Every planned file path matches the real project layout (`src/`, `src/__tests__/`, `docs/`, `scripts/`, `assets/`); the project type is accurately classified as Non-AUTOSAR React Native/Expo: **Pass**
- **III. Follow the Project's Own Conventions** — Modular TypeScript architecture, strict typing, camelCase identifiers, centralized types in `src/types.ts`, and test files in `src/__tests__/` are strictly adhered to: **Pass**
- **IV. Functional Safety** — Safety level is N/A; non-safety consumer educational software with child protection constraints: **N/A**
- **V. Traceability** — The front doc links all 31 requirements (REQ-001 through REQ-031) to concrete acceptance criteria and test artifacts, and all trace directly into this design: **Pass**
- **VI. Read-only / Tool-Owned Artifacts** — The design does NOT edit generated directories (`android/`, `ios/`, `node_modules/`), vendor tools, or pre-rendered audio binary assets: **Pass**
- **VII. Tests Are Non-Optional** — Every requirement (REQ-001 through REQ-031) is mapped to an automated test suite executed via `tsx --test`: **Pass**
- **VIII. Design Documentation** — Captures architectural options, Mermaid sequence and flowchart diagrams, relational schema, interfaces, component touch plans, and baseline impact: **Pass**

## Project Structure

*List of directories and files this work item touches using the real repository layout.*

```text
src/
├── types.ts                                     # Core domain contracts (Course, Lesson, Item, Card, Profile, Event)
├── content/                                     # Modular European Triad curriculum (FR, DE, ES)
│   ├── index.ts                                 # Master curriculum aggregator and CEFR Level registry
│   ├── french.ts                                # French A1-C1 units and culture stories
│   ├── german.ts                                # German A1-C1 units and culture stories
│   └── spanish.ts                               # Spanish A1-C1 units and culture stories
├── audio.ts                                     # AudioCoordinator, atomic preemption, and earcon sequencing
├── audioSpeed.ts                                # Dual-speed playback multiplier resolver (0.72x vs 1.0x)
├── audioMap.ts                                  # Static mapping binding 540 item IDs to pre-rendered MP3s
├── earcons.ts                                   # Acoustic chime synthesis and sound effects
├── anatomy.ts                                   # Lexical anatomy engine, tokenization, POS, and gender detection
├── anatomy/lexiconData.ts                       # Master bilingual dictionaries for French, German, and Spanish
├── lexicon.ts                                   # Searchable dictionary and flip-card flashcards
├── alphabet.ts                                  # Level 0 literacy, letter tracing vectors, and minimal pairs
├── tenses.ts                                    # 12-tense timeline engine, formulas, and contrast drills
├── verbs.ts                                     # Verb conjugation tables and slot-machine evaluation
├── speakNaturally.ts                            # Speech cadence, WPM, and intonation evaluation
├── shadowStudio.ts                              # Mimicry engine, acoustic comparison, and accent scoring
├── cafeLibrary.ts                               # Graded bilingual reader, audio synchronization, and cloze
├── writing/                                     # Writing Lab composition engine and prompt catalog
│   ├── engine.ts                                # 8-point composition correction and grammar analysis
│   └── catalog.ts                               # Multi-format writing prompts (FR, DE, ES)
├── exercises.ts                                 # Multi-modal exercise generator and distractor validation
├── textMatch.ts                                 # Fuzzy answer evaluation and accent/punctuation normalization
├── placement.ts                                 # Adaptive CEFR placement test engine and unit fast-tracking
├── milestones.ts                                # Synthesis milestone exams and CEFR diploma generation
├── fsrs.ts                                      # Free Spaced Repetition Scheduler (DSR memory algorithm)
├── learnerModel.ts                              # Multi-domain knowledge profile and mastery scoring
├── srs.ts                                       # Classical SM-2 interval scheduler with lapse tracking
├── theme.ts                                     # Design system tokens, 8pt grid, and OLED dark palettes
├── companion/                                   # Mascot companions and contextual feedback
│   ├── clinic.ts                                # Error diagnosis and relational remediation
│   └── tutor.ts                                 # Grammar rules and pedagogical advice
├── personas/                                    # European Triad character personas and emotion engine
├── leagues.ts                                   # 5-tier cultural fluency leagues and promotion logic
├── quests.ts                                    # Daily and weekly motivational quest engine
├── badges.ts                                    # Achievement trophy shelf and mastery badge logic
├── scoring.ts                                   # XP calculation, combo streaks, and heat multipliers
├── streak.ts                                    # Streak shields, freeze protection, and recharge sprints
├── parentDashboard.ts                           # Multi-profile registry, quiet hours, and arithmetic gate
├── accessibility.ts                             # WCAG 2.2 AA contrast, screen reader props, and dyslexia mode
├── sensory.ts                                   # Haptic feedback coordination via expo-haptics
├── i18n.ts                                      # Bilingual string catalogs (EN/AR) and RTL layout directives
├── cqa.ts                                       # 5-stage content QA pipeline and automated playthrough bot
├── events.ts                                    # Privacy-preserving learning event telemetry taxonomy
├── telemetry.ts                                 # Bounded diagnostic error telemetry buffer
├── errorBoundary.tsx                            # Global React crash boundary and diagnostic logger
├── db.ts                                        # SQLite WAL persistence and automated migration runner
├── store.ts                                     # Dual-write repository coordinating SQLite and memory cache
├── cloudSync.ts                                 # Monotonic cloud sync and SHA-256 conflict resolution
└── repository.ts                                # Unified data access abstraction for learner state

src/__tests__/                                   # Comprehensive automated test suite (551 tests across 86 suites)
docs/
├── architecture.puml                            # Master PlantUML architecture diagram
└── lesson-flow.puml                             # PlantUML lesson progression sequence diagram
scripts/
├── audit_content.ts                             # Automated curriculum quality validation script
└── items.json                                   # Generated curriculum item export catalog
```

## Design Options & Decision

### Decision 1: Single-Stream Audio Coordination and Acoustic Preemption Architecture

- **Question**: How should the application guarantee strict single-stream audio playback and eliminate concurrent audio bleed across foreign language speech, mascot voice prompts, and feedback sound chimes?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — Centralized Mutex Coordinator (`src/audio.ts`) | A singleton coordinator maintains an atomic lock, preempting any active stream before triggering new audio | Guaranteed mutual exclusion; sub-50ms preemption latency; unified cleanup and error recovery | Requires all components to route audio exclusively through `audio.ts` |
  | B — Event-Driven Pub/Sub Audio Bus | Audio play requests publish an event; an audio worker queues and resolves requests sequentially | Decoupled callers; natural queueing for consecutive sounds | Susceptible to event race conditions; difficult to preempt immediately when user taps rapidly |
  | C — Native Platform Sound Pool | Rely directly on native iOS `AVAudioSession` and Android `SoundPool` hardware channels | Offloads audio mixing to native OS | Cannot enforce application-level pedagogical rules (e.g., chime then speech sequence); causes platform-specific audio bleed |

- **Chosen**: **Option A (Centralized Mutex Coordinator)**
- **Rationale**: Strict acoustic preemption requires deterministic, atomic control. By centralizing all audio playback in `src/audio.ts` (`stopAllAudio()`, `playAudioSequence()`, `speakWithPreemption()`), the coordinator cancels any running native sound or speech synthesis within 20ms before initiating the next acoustic artifact, fully satisfying REQ-008 and REQ-027.
- **Alternatives rejected**: Option B was rejected because event queues allow rapid user taps to trigger overlapping bursts. Option C was rejected because native OS audio sessions allow ambient sound and speech to mix simultaneously, violating the zero-cross-talk requirement.
- **References**: `src/audio.ts`, `src/earcons.ts`, `src/__tests__/audio-isolation-coordinator.test.ts`.

### Decision 2: Relational SQLite Storage & Schema Migration Architecture

- **Question**: How should learner progress, exercise attempts, spaced repetition memory cards, and multi-profile parent settings be persisted offline with relational integrity and data durability?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — SQLite in WAL Mode with Idempotent Migrations (`src/db.ts`) | Local relational SQLite database (`expo-sqlite`) operating in Write-Ahead Logging (WAL) mode with versioned migration scripts | ACID compliance; relational foreign keys; instant indexing; zero crash data corruption; fast queries | Requires structured schema migration definitions |
  | B — Pure Key-Value Storage (`AsyncStorage`) | Serialize entire application state trees as monolithic JSON blobs in AsyncStorage | Zero schema definition overhead; simple key-value reads | Inefficient serialization of 10,000+ attempts; prone to write-race corruption; no relational queries |
  | C — Third-Party Mobile ORM (Realm / WatermelonDB) | Heavyweight client database engine with reactive query observables | Rich change listeners and reactive UI binding | Adds native library bloat; increases binary size; complex EAS native prebuild configuration |

- **Chosen**: **Option A (SQLite in WAL Mode with Idempotent Migrations)**
- **Rationale**: Educational tracking requires relational queries (e.g., retrieving mistake frequency per grammar tag, FSRS memory card stability, and profile-scoped learning events). SQLite with Write-Ahead Logging (`PRAGMA journal_mode = WAL`) guarantees transactional durability and sub-10ms query execution while remaining fully self-contained within Expo SDK (`expo-sqlite`), satisfying REQ-023.
- **Alternatives rejected**: Option B was rejected because serializing large JSON blobs causes frame drops during rapid exercise drills and lacks relational filtering. Option C was rejected to maintain a lean mobile footprint and eliminate native build fragility.
- **References**: `src/db.ts`, `src/store.ts`, `src/__tests__/sqlite-persistence.test.ts`.

### Decision 3: Spaced Repetition Cognitive Memory Model

- **Question**: Which memory scheduling algorithm should govern review intervals for vocabulary, grammar points, and phonics cards to maximize long-term retention without cognitive overload?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — Free Spaced Repetition Scheduler (FSRS DSR Model) (`src/fsrs.ts`) | Modern memory model calculating continuous Difficulty, Stability, and Retrievability (DSR) with customizable target retention | 20–30% higher memory efficiency than SM-2; adapts dynamically to lapses and response latency; prevents review avalanches | Slightly more complex mathematical formulas |
  | B — Classical SuperMemo SM-2 (`src/srs.ts`) | Fixed Ease Factor multiplier (2.5) with exponential day intervals | Universally recognized; simple arithmetic calculation | Known "ease hell" defect where repeated lapses permanently destroy interval scaling; rigid review spacing |
  | C — Fixed Step Leitner Box System | Discrete card boxes (e.g., 1 day, 3 days, 7 days, 14 days) | Extremely simple to explain to young children | Lacks personalized memory adaptation; disregards response speed and difficulty |

- **Chosen**: **Option A (Free Spaced Repetition Scheduler - FSRS DSR Model)**
- **Rationale**: FSRS is the state-of-the-art cognitive memory model. By tracking Difficulty ($D \in [1, 10]$), Stability ($S$ in days), and Retrievability ($R = (1 + t / (9 \cdot S))^{-1}$), it computes exact review intervals tailored to learner competency while preventing review pile-ups, directly fulfilling REQ-013. Classical SM-2 is retained solely as an express review fallback.
- **Alternatives rejected**: Option B was rejected as the primary scheduler due to its susceptibility to ease degradation and review fatigue. Option C was rejected because fixed boxes fail to adapt to adult vs. child learning paces.
- **References**: `src/fsrs.ts`, `src/learnerModel.ts`, `src/__tests__/fsrs.test.ts`.

### Decision 4: Dual-Speed Playback and Native Audio Resolution

- **Question**: How should foreign language phrase audio be provided at standard (1.0x) and slow turtle (0.72x) speeds without acoustic pitch distortion?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — Pre-Rendered Neural Studio Audio with Dynamic Pitch-Preserved Multiplier (`src/audioSpeed.ts`, `src/audioMap.ts`) | Pre-rendered high-fidelity neural MP3s bound via static asset map, played at 1.0x or 0.72x via native player rate control | Pristine acoustic clarity; zero pitch shift (no chipmunk effect); zero runtime network or synthesis lag | Pre-rendered audio assets require static bundle storage |
  | B — Client-Side Real-Time DSP Resampling | Pitch-shift algorithms executed in JavaScript WebAudio / native C++ threads | Infinite speed granularity (0.5x to 2.0x) | Substantial CPU overhead; battery drain; audio stutter on low-end Android hardware |
  | C — Online Streaming Audio Synthesis | Stream variable-rate audio on demand from cloud TTS endpoints | Eliminates app bundle storage | Requires continuous internet connection; fatal for offline-first architecture; introduces 300–800ms latency |

- **Chosen**: **Option A (Pre-Rendered Neural Studio Audio with Native Rate Multiplier)**
- **Rationale**: Language learning demands crystal-clear phoneme fidelity. Pre-rendered neural studio MP3s (540 items across French, German, and Spanish) coupled with native playback rate adjustment (0.72x slow mode with pitch preservation) guarantees instant sub-100ms playback offline without battery or CPU strain, satisfying REQ-008 and REQ-009.
- **Alternatives rejected**: Option B was rejected due to excessive CPU utilization and audio stutter on low-tier mobile processors. Option C was rejected because it violates the fundamental offline-first mandate.
- **References**: `src/audioSpeed.ts`, `src/audioMap.ts`, `src/__tests__/audio-speed.test.ts`.

### Decision 5: Tap-to-Inspect Lexical Breakdown Architecture

- **Question**: How should the application break down 100% of foreign language sentence tokens into dictionary forms, phonetic transcriptions, grammatical gender, and part-of-speech tags without server lookups?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — In-Memory Bilingual Lexicon Trie & Morphological Analyzer (`src/anatomy.ts`, `src/anatomy/lexiconData.ts`) | Pre-compiled bilingual dictionaries indexed by normalized lemmas with rule-based elision, contraction, and punctuation stripping | Sub-5ms token resolution; 100% offline; comprehensive coverage of all curriculum phrases; zero crash risk | Dictionary data must be maintained and synchronized with curriculum expansions |
  | B — On-Device Natural Language Processing ML Model | Bundle an on-device NLP model (e.g., spaCy / ONNX MobileBERT) for dynamic POS tagging | Handles arbitrary uncurated sentences | Adds 40MB+ to application bundle size; slow inference latency (200–500ms); unreliable gender resolution for irregular nouns |
  | C — Cloud Lemmatization API | Query a cloud-based dictionary API when the user taps a word | Infinite vocabulary breadth | Fails completely when offline; high latency breaks immediate exploration rhythm |

- **Chosen**: **Option A (In-Memory Bilingual Lexicon Trie & Morphological Analyzer)**
- **Rationale**: Curriculum sentences are known and curated. A pre-indexed bilingual lexicon supporting contraction splitting (e.g., French "l'ami" -> "le" + "ami", German "im" -> "in" + "dem") provides instantaneous (<5ms) inspection of every token with 100% reliability, zero bundle bloat, and total offline autonomy, fulfilling REQ-004 and REQ-028.
- **Alternatives rejected**: Option B was rejected because on-device ML models exceed mobile memory and bundle budgets while introducing noticeable UI lag. Option C was rejected because cloud dependency destroys the offline-first guarantee.
- **References**: `src/anatomy.ts`, `src/anatomy/lexiconData.ts`, `src/__tests__/anatomy.test.ts`.

### Decision 6: Child Protection, Parent Security Perimeter & Arithmetic Gate

- **Question**: How should the parent oversight dashboard, purchase actions, and profile data deletion be secured against accidental or unauthorized child access?
- **Options considered**:

  | Option | Summary | Pros | Cons |
  | ------ | ------- | ---- | ---- |
  | A — Child-Safe Arithmetic Verification Challenge (`src/parentDashboard.ts`) | Procedural generation of multi-step arithmetic challenges (e.g., "7 x 8 - 12 = ?") with random operands and 30s expiration | Fully compliant with COPPA/GDPR parental gate standards; works offline; requires no external credentials | Adults must perform quick mental arithmetic |
  | B — Biometric Authentication (TouchID / FaceID) | Native biometric authentication prompts via platform APIs | Zero mental friction for adults | Fails on devices without biometric hardware; complex permission prompts for children's tablets |
  | C — Static 4-Digit PIN Code | Learner/parent sets a 4-digit PIN stored in encrypted settings | Familiar pattern | Children frequently watch parents enter PINs and memorize them; high recovery friction if forgotten offline |

- **Chosen**: **Option A (Child-Safe Arithmetic Verification Challenge)**
- **Rationale**: Regulators (FTC/COPPA, GDPR-K, Egyptian Law 151) mandate verifiable parental gating that prevents young children (ages 4–11) from bypassing restrictions while maintaining complete offline functionality. Procedurally generated arithmetic equations with age-inappropriate complexity effectively isolate commercial, privacy, and settings perimeters, satisfying REQ-017, REQ-021, and REQ-029.
- **Alternatives rejected**: Option B was rejected because many low-cost tablets used by children lack biometric sensors. Option C was rejected because static PINs are easily observed and compromised by children.
- **References**: `src/parentDashboard.ts`, `src/__tests__/parent-teacher-dashboard.test.ts`.

## Constraints

- **Safety**: N/A for ISO 26262. Non-safety consumer educational software bounded by child protection mandates (COPPA, GDPR Article 8, Egyptian Law 151 of 2020) requiring verifiable parental consent, zero behavioral tracking, zero third-party advertising, and local-only audio processing.
- **Performance / timing**:
  - Audio playback latency: <150ms from user interaction to first acoustic sample.
  - Acoustic preemption: <100ms mutual exclusion cutoff when switching sounds.
  - UI rendering: Sustained 60 frames per second on mid-range mobile devices (16.6ms per frame budget).
  - Cold launch time: <2.5 seconds to interactive Home screen.
  - Tap-to-inspect token resolution: <5ms lookup latency.
- **Memory / resources**:
  - Maximum client JavaScript heap memory: <120MB active footprint on low-tier hardware.
  - Relational SQLite storage footprint: <50MB database size for 10,000 learning attempts.
  - Bounded diagnostic telemetry ring buffer: capped at 100 records to prevent memory leakage.
- **Toolchain / build**:
  - React Native 0.88.1, Expo SDK 58.0.25, React 19.3.0, TypeScript 6.0.3.
  - Continuous Native Generation (CNG) via Expo Prebuild (`app.json`).
  - Zero raw native source mutations (`android/` and `ios/` remain generated).
- **Dependencies**:
  - Core platform packages: `expo-audio`, `expo-speech`, `expo-speech-recognition`, `expo-sqlite`, `@react-native-async-storage/async-storage`, `expo-haptics`.
- **Standards / regulatory**:
  - WCAG 2.2 Level AA accessibility compliance (minimum 4.5:1 text contrast, 3.0:1 UI contrast, minimum 48dp adult / 64dp child touch targets).
  - Common European Framework of Reference for Languages (CEFR) levels: A1, A2, B1, B2, C1, C2.
- **Compatibility**:
  - Backward compatibility with existing SQLite database schema versions (v1 through v4).
  - Operating system baseline: iOS 15.0+ and Android 8.0+ (API Level 26+).

## Component Architecture

*Static structure: the components and subsystems touched by this specification synchronization and their inter-relationships.*

```mermaid
flowchart LR
    subgraph UI["Presentation & Screen Layer"]
        App["App Root Orchestrator"]
        Tabs["4-Tab Navigation (Learn, Practice, Journey, You)"]
        Mascot["QuestionCompanion & Mascots"]
        ModalHub["Practice Studios Hub (24 Modals)"]
        ErrGuard["ErrorBoundary Crash Guard"]
    end

    subgraph Core["Pedagogical & Domain Engines"]
        Curr["Curriculum Engine (FR/DE/ES)"]
        Alpha["Alphabet & Phonics Lab"]
        Anat["Lexicon & Sentence Anatomy"]
        Gram["Grammar, Verbs & 12 Tenses"]
        Spk["Speech & Pronunciation Lab"]
        Rdg["Reading & Cafe Library"]
        Wrt["Writing & Composition Lab"]
        Exe["Multi-Modal Exercise Engine"]
        Asm["Placement & Mastery Milestones"]
    end

    subgraph Coord["System Coordinators & Services"]
        AudioCoord["AudioCoordinator (Single-Stream)"]
        FSRS["FSRS Adaptive Scheduler"]
        Access["Accessibility Engine (WCAG 2.2)"]
        Loc["Localization Engine (EN/AR RTL)"]
        Game["Gamification, Streaks & Leagues"]
        Parent["Parent Dashboard & Security Gate"]
    end

    subgraph Data["Persistence & Platform Layer"]
        SQLite[("SQLite Relational DB (WAL Mode)")]
        AsyncBkup[("AsyncStorage Fallback")]
        NativeAudio["Expo Audio / Speech Native API"]
        Telemetry["Diagnostic Telemetry Buffer"]
    end

    subgraph QA["Verification & Quality Pipeline"]
        CQA["Content QA Pipeline"]
        QABot["Automated Playthrough Bot"]
    end

    App --> Tabs
    Tabs --> ModalHub
    App --> ErrGuard
    ModalHub --> Mascot

    ModalHub --> Exe
    Exe --> Curr
    Exe --> Anat
    Exe --> Gram
    Exe --> Spk
    Exe --> Alpha
    Exe --> Rdg
    Exe --> Wrt

    Exe --> AudioCoord
    AudioCoord --> NativeAudio
    Exe --> FSRS
    Exe --> Game
    Tabs --> Parent

    Parent --> SQLite
    FSRS --> SQLite
    Game --> SQLite
    SQLite -.->|"dual-write backup"| AsyncBkup

    Access --> Tabs
    Loc --> Tabs
    ErrGuard --> Telemetry

    CQA --> Curr
    QABot --> Exe
```

- **New elements**: Formalized multi-profile schema migrations, child speech recognition acoustic calibration parameters, expanded European Triad C1/C2 curriculum items, and automated CQA bot runner.
- **Changed elements**: Centralized `AudioCoordinator` atomic state preemption lock, `ParentDashboard` arithmetic challenge perimeter, and `AccessibilityEngine` triple-indicator contrast verification.
- **Unchanged but relevant**: `theme.ts` design system tokens, `fsrs.ts` mathematical constants, and `audioMap.ts` static studio MP3 asset paths.

## Data Flow

*Left-to-right flow of data, actions, and state transitions through the system.*

### 1. Exercise Execution, Pedagogy Scoring & FSRS State Persistence

```mermaid
flowchart LR
    UserAct[/"Learner Action: Tap / Voice" /] --> InputNorm["Normalize Input & Accents"]
    InputNorm --> ExeEval["ExerciseEngine: Evaluate Answer"]
    ExeEval --> SplitDecision{"Result Correct?"}
    
    SplitDecision -->|"Yes"| ScoreCalc["Compute XP + Streak Multiplier"]
    SplitDecision -->|"No"| MistakeLog["Classify Error & Morphological Tag"]
    
    ScoreCalc --> AudioFeedback["AudioCoordinator: Play Success Earcon"]
    MistakeLog --> AudioFeedbackFail["AudioCoordinator: Play Try-Again Earcon"]
    
    AudioFeedback --> FSRSUpdate["FSRS Scheduler: Update DSR Memory State"]
    AudioFeedbackFail --> FSRSUpdate
    
    FSRSUpdate --> DBTrans["SQLite DB: Execute WAL Transaction"]
    DBTrans --> UIUpdate[/"UI Render: Update Progress & Trophy Fanfare" /]
```

### 2. Audio Coordination & Acoustic Preemption Data Flow

```mermaid
flowchart LR
    ReqAudio[/"Audio Trigger: Speech / Earcon" /] --> LockCheck{"Audio Lock Active?"}
    
    LockCheck -->|"Active"| Preempt["Stop Running Native Streams (<100ms)"]
    LockCheck -->|"Idle"| AcquireLock["Acquire AudioCoordinator Mutex"]
    
    Preempt --> AcquireLock
    AcquireLock --> ResolveAsset["Resolve MP3 Path or TTS Voice Code"]
    ResolveAsset --> SpeedAdj["Apply Playback Speed Rate (1.0x or 0.72x)"]
    SpeedAdj --> PlayNative["Trigger Native Audio Playback"]
    PlayNative --> Complete{"Playback Finished?"}
    
    Complete -->|"Yes"| ReleaseLock["Release AudioCoordinator Mutex"]
    Complete -->|"Interrupted"| ReleaseLock
    ReleaseLock --> AudioIdle[/"System Acoustic State: Idle" /]
```

## Dynamic Behaviour

*Time-ordered interactions across key operational scenarios.*

### Scenario 1: Interactive Exercise Submission, Dynamic Feedback & FSRS State Progression

```mermaid
sequenceDiagram
    participant Learner
    participant UI as LessonScreen
    participant Exe as ExerciseEngine
    participant Audio as AudioCoordinator
    participant FSRS as FSRSAdaptiveScheduler
    participant DB as SQLiteRelationalDB

    Learner->>UI: Selects multiple-choice option / speaks phrase
    UI->>Exe: evaluateAnswer(itemId, submittedText, timeTakenMs)
    Exe->>Exe: normalizeText(submittedText) & fuzzyMatch(target)
    
    alt Answer is Correct
        Exe-->>UI: AnswerEvaluation(score: 100, isCorrect: true, xp: 15)
        UI->>Audio: playAudioSequence("success_chime", targetItemAudioUrl)
        Audio->>Audio: stopAllAudio()
        Audio-->>UI: Playback completed
        UI->>FSRS: recordReview(cardId, rating: Rating.Good, elapsedDays)
        FSRS->>FSRS: computeNewDSR(difficulty, stability, retrievability)
        FSRS-->>UI: Card(stability: 3.2, nextReviewDate)
        UI->>DB: executeTransaction("UPDATE progress_store ... INSERT INTO attempts ...")
        DB-->>UI: Transaction committed (WAL)
        UI-->>Learner: Display green badge, mascot cheer & next button
    else Answer is Incorrect
        Exe-->>UI: AnswerEvaluation(score: 0, isCorrect: false, errorType: "tense_mismatch")
        UI->>Audio: playAudioSequence("try_again_chime", explainAudioUrl)
        Audio->>Audio: stopAllAudio()
        UI->>FSRS: recordReview(cardId, rating: Rating.Again, elapsedDays)
        UI->>DB: executeTransaction("INSERT INTO mistakes ... UPDATE progress_store ...")
        DB-->>UI: Transaction committed
        UI-->>Learner: Display pedagogical correction capsule & retry prompt
    end
```

### Scenario 2: Acoustic Preemption & Audio Mutual Exclusion

```mermaid
sequenceDiagram
    participant User
    participant UI as ScreenUI
    participant Audio as AudioCoordinator
    participant Native as ExpoAudioNative

    User->>UI: Taps sentence audio button (Audio A)
    UI->>Audio: playItemAudio("fr_lesson_01_item_03")
    Audio->>Audio: setLock(Active)
    Audio->>Native: playAsync(soundA)
    Native-->>User: Streaming French phrase audio...

    Note over User, Native: User immediately taps another item (Audio B) within 200ms
    User->>UI: Taps vocabulary anatomy word (Audio B)
    UI->>Audio: playTokenAudio("fr_word_ami")
    Audio->>Native: stopAsync(soundA) & unloadAsync(soundA)
    Note over Audio, Native: Sound A preempted in < 25ms (Zero Audio Bleed)
    Audio->>Native: playAsync(soundB)
    Native-->>User: Streaming single word audio cleanly
    Native-->>Audio: onPlaybackStatusUpdate(didJustFinish = true)
    Audio->>Audio: setLock(Idle)
```

### Scenario 3: Tap-to-Inspect Lexical Anatomy Breakdown

```mermaid
sequenceDiagram
    participant Learner
    participant UI as AnatomyModal
    participant Anat as AnatomyEngine
    participant Dict as LexiconData

    Learner->>UI: Taps foreign sentence token ("l'ami")
    UI->>Anat: getLexicalAnatomy("l'ami", language: "fr")
    Anat->>Anat: stripPunctuation() & resolveElisions("l'ami" -> "le", "ami")
    Anat->>Dict: lookupLemma("ami", "fr")
    Dict-->>Anat: LexiconEntry(lemma: "ami", pos: "noun", gender: "masculine", en: "friend", ar: "صديق")
    Anat-->>UI: LexicalTokenBreakdown(phonetic: "/a.mi/", pos: "noun", gender: "m", rootWord: "ami")
    UI-->>Learner: Render anatomy sheet with phonetic breakdown, gender pill & translation
```

### Scenario 4: Parent Gate Challenge & Restricted Settings Access

```mermaid
sequenceDiagram
    participant Parent
    participant UI as ParentDashboardScreen
    participant Gate as ParentGateChallenge
    participant DB as SQLiteRelationalDB

    Parent->>UI: Attempts to open Parent Controls / Clear Data / Store
    UI->>Gate: generateChallenge()
    Gate->>Gate: createArithmeticEquation() -> "8 × 7 - 14" (Answer: 42)
    Gate-->>UI: Challenge(prompt: "What is 8 × 7 - 14?", challengeToken, expiresAt)
    UI-->>Parent: Display Parent Gate modal challenge
    
    Parent->>UI: Inputs answer "42"
    UI->>Gate: verifyChallenge(challengeToken, answer: "42")
    
    alt Answer is Valid (Parent Verified)
        Gate-->>UI: VerificationResult(success: true, sessionToken)
        UI->>DB: queryProfilesAndTelemetry(sessionToken)
        DB-->>UI: ProfileData & QuietHoursSettings
        UI-->>Parent: Open unlocked Parent Oversight Dashboard
    else Answer is Incorrect or Expired
        Gate-->>UI: VerificationResult(success: false, attemptsRemaining: 2)
        UI-->>Parent: Shake animation, error toast & challenge refresh
    end
```

### State Machine 1: AudioCoordinator Mutual Exclusion Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Preempting: playAudioRequested
    Preempting --> PlayingSpeech: streamAcquired (Item Voice)
    Preempting --> PlayingChime: streamAcquired (Earcon Chime)
    Preempting --> PlayingTTS: streamAcquired (Speech Synthesis)

    PlayingSpeech --> Preempting: newAudioTriggered
    PlayingChime --> Preempting: newAudioTriggered
    PlayingTTS --> Preempting: newAudioTriggered

    PlayingSpeech --> Idle: playbackFinished
    PlayingChime --> Idle: playbackFinished
    PlayingTTS --> Idle: playbackFinished

    PlayingSpeech --> Interrupted: userNavigatedAway / appBackgrounded
    PlayingChime --> Interrupted: userNavigatedAway / appBackgrounded
    PlayingTTS --> Interrupted: userNavigatedAway / appBackgrounded

    Interrupted --> Idle: cleanupAndReset
```

### State Machine 2: FSRS Card Retention Cognitive State Lifecycle

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Learning: firstReview (Rating.Again / Hard / Good)
    Learning --> Review: ratingGoodOrEasy (Stability >= 1.0)
    Learning --> Learning: ratingAgain (Lapse Count +1)

    Review --> Review: successfulReview (Stability Multiplied)
    Review --> Relearning: memoryLapse (Rating.Again)

    Relearning --> Review: recoveryReview (Rating.Good)
    Review --> Mastered: stabilityExceedsThreshold (Stability >= 30.0 Days)
    Mastered --> Relearning: forgottenAfterInactivity (Rating.Again)
```

## Data Model

### Signals / Data Items
| Name | Direction | Unit | Min | Max | Resolution | Init | Source → Dest | REQ |
| ---- | --------- | ---- | --- | --- | ---------- | ---- | ------------- | --- |
| `speechCadenceWpm` | IN | words/min | 0 | 300 | 1 | 0 | MicInput → SpeechLab | REQ-007 |
| `pronunciationScore` | OUT | percentage | 0 | 100 | 1 | 0 | SpeechLab → UI | REQ-007 |
| `audioPlaybackLatency` | INTERNAL | milliseconds | 0 | 1000 | 1 | 0 | AudioCoord → Telemetry | REQ-008 |
| `fsrsDifficulty` | IN/OUT | continuous | 1.0 | 10.0 | 0.1 | 5.0 | FSRSScheduler → SQLite | REQ-013 |
| `fsrsStability` | IN/OUT | days | 0.1 | 3650.0 | 0.01 | 0.4 | FSRSScheduler → SQLite | REQ-013 |
| `fsrsRetrievability` | OUT | probability | 0.0 | 1.0 | 0.01 | 1.0 | FSRSScheduler → UI | REQ-013 |
| `learnerStreakDays` | IN/OUT | count | 0 | 5000 | 1 | 0 | StreakEngine → SQLite | REQ-016 |
| `streakShieldCount` | IN/OUT | count | 0 | 2 | 1 | 1 | StreakVault → SQLite | REQ-016 |
| `parentGateAnswer` | IN | integer | -100 | 1000 | 1 | 0 | ParentInput → GateValidator | REQ-029 |

### Configuration / Calibrations
| Symbol | Defined in | Unit | Range | Default | REQ |
| ------ | ---------- | ---- | ----- | ------- | --- |
| `AUDIO_SLOW_MULTIPLIER` | `src/audioSpeed.ts` | ratio | 0.5 – 0.9 | 0.72 | REQ-008 |
| `AUDIO_PREEMPT_TIMEOUT_MS` | `src/audio.ts` | ms | 10 – 100 | 25 | REQ-027 |
| `FSRS_REQUEST_RETENTION` | `src/fsrs.ts` | ratio | 0.70 – 0.95 | 0.90 | REQ-013 |
| `FSRS_MAX_INTERVAL_DAYS` | `src/fsrs.ts` | days | 30 – 36500 | 36500 | REQ-013 |
| `MAX_STREAK_SHIELDS` | `src/streak.ts` | count | 1 – 5 | 2 | REQ-016 |
| `MAX_PROFILES_PER_DEVICE` | `src/parentDashboard.ts` | count | 1 – 10 | 6 | REQ-002, REQ-017 |
| `PARENT_GATE_EXPIRY_S` | `src/parentDashboard.ts` | seconds | 10 – 60 | 30 | REQ-029 |
| `TELEMETRY_BUFFER_MAX` | `src/telemetry.ts` | count | 20 – 500 | 100 | REQ-024 |
| `WCAG_CONTRAST_NORMAL_MIN` | `src/accessibility.ts` | ratio | 4.5 – 7.0 | 4.5 | REQ-018 |
| `WCAG_CONTRAST_LARGE_MIN` | `src/accessibility.ts` | ratio | 3.0 – 4.5 | 3.0 | REQ-018 |

### Diagnostics / Error Codes
| ID | Mnemonic | Activation | Deactivation | Severity | REQ |
| -- | -------- | ---------- | ------------ | -------- | --- |
| `ERR_AUD_BLEED` | AudioPreemptionCollision | Audio stream requested while previous stream unload fails | On successful cleanup | High | REQ-008, REQ-027 |
| `ERR_DB_MIGRATE` | SQLiteMigrationFailed | Schema migration script fails execution | On successful retry/rollback | Critical | REQ-023 |
| `ERR_GATE_LOCKOUT` | ParentGateExceededAttempts | 3 consecutive failed arithmetic challenges | 5-minute lockout expiry | Medium | REQ-029 |
| `ERR_FSRS_NAN` | FSRSMathOverflow | Mathematical computation yields NaN or infinite interval | Default fallback interval | High | REQ-013 |
| `ERR_SEC_DATA_LEAK` | TelemetryPiiDetected | Telemetry payload contains email or identifier pattern | Immediate sanitization filter | Critical | REQ-021, REQ-024 |

### Persistent Relational Schema (SQLite - `src/db.ts`)

| Table Name | Primary Key | Columns & Data Types | Indexes & Constraints | REQ |
| ---------- | ----------- | -------------------- | --------------------- | --- |
| `profiles` | `id` (TEXT) | `id`, `name`, `avatar`, `age_band`, `target_lang`, `daily_goal_min`, `created_at` | `CHECK (age_band IN ('little', 'kids', 'teens', 'adults'))` | REQ-002 |
| `progress_store` | `profile_id, item_id` | `profile_id`, `item_id`, `mastery_score`, `review_count`, `last_reviewed_at` | Foreign Key (`profile_id` → `profiles.id`) | REQ-001, REQ-023 |
| `fsrs_cards` | `profile_id, card_id` | `profile_id`, `card_id`, `state`, `difficulty`, `stability`, `due_date`, `reps`, `lapses` | Index on (`profile_id, due_date`) | REQ-013 |
| `attempts` | `id` (INTEGER AUTO) | `id`, `profile_id`, `exercise_id`, `item_id`, `score`, `is_correct`, `time_taken_ms`, `timestamp` | Index on (`profile_id, timestamp`) | REQ-011, REQ-023 |
| `learning_events` | `id` (INTEGER AUTO) | `id`, `profile_id`, `event_type`, `payload_json`, `created_at` | Index on (`event_type, created_at`) | REQ-024 |
| `parent_settings` | `id` (INTEGER) | `id`, `quiet_hours_enabled`, `quiet_start`, `quiet_end`, `max_screen_time_min` | Single-row singleton constraint | REQ-017 |

### Types
| Type | Defined in | Members | REQ |
| ---- | ---------- | ------- | --- |
| `Course` | `src/types.ts` | `id, title, targetLang, flag, lessons: Lesson[]` | REQ-001 |
| `Lesson` | `src/types.ts` | `id, title, cefrLevel, items: Item[], story?: DialogStory` | REQ-001 |
| `Item` | `src/types.ts` | `id, target, en, ar, phonetics, audioUrl, alternatives` | REQ-001, REQ-004 |
| `Exercise` | `src/types.ts` | `id, type, prompt, target, options, explanation` | REQ-011 |
| `Card` | `src/types.ts` | `cardId, difficulty, stability, reps, lapses, state, dueDate` | REQ-013 |
| `ParentProfile` | `src/parentDashboard.ts` | `id, name, ageBand, targetLang, screenTimeMin, isLocked` | REQ-002, REQ-017 |
| `LexicalToken` | `src/anatomy.ts` | `token, lemma, pos, gender, definitionEn, definitionAr, phonetic` | REQ-004, REQ-028 |

### Type Relationships

```mermaid
erDiagram
    PROFILE ||--o{ PROGRESS_RECORD : owns
    PROFILE ||--o{ FSRS_CARD : reviews
    PROFILE ||--o{ ATTEMPT : submits
    PROFILE ||--o{ LEARNING_EVENT : emits
    COURSE ||--|{ LESSON : contains
    LESSON ||--|{ ITEM : contains
    ITEM ||--o{ FSRS_CARD : schedules
    ITEM ||--o{ ATTEMPT : evaluated_in
    PARENT_SETTINGS ||--|| PROFILE : governs

    PROFILE {
        string id PK
        string name
        string ageBand
        string targetLang
        int dailyGoalMin
    }

    COURSE {
        string id PK
        string title
        string targetLang
    }

    LESSON {
        string id PK
        string title
        string cefrLevel
    }

    ITEM {
        string id PK
        string target
        string en
        string ar
    }

    FSRS_CARD {
        string cardId PK
        float difficulty
        float stability
        datetime dueDate
        string state
    }

    ATTEMPT {
        int id PK
        int score
        boolean isCorrect
        int timeTakenMs
        datetime timestamp
    }
```

## Interfaces & APIs (used / updated)

### AudioCoordinator (`src/audio.ts`)

**Exposed symbols / public API**
| Symbol | Kind | Signature | Change | Purpose | REQ |
| ------ | ---- | --------- | ------ | ------- | --- |
| `stopAllAudio` | fn | `(): Promise<void>` | modify | Immediately preempts and unloads all active native audio streams | REQ-008, REQ-027 |
| `playItemAudio` | fn | `(itemId: string, speed?: PlaybackSpeed): Promise<void>` | modify | Resolves and plays studio neural phrase audio with strict mutex | REQ-008 |
| `playAudioSequence` | fn | `(earcon: EarconType, itemAudioUrl: string): Promise<void>` | add | Sequences chime earcon followed seamlessly by target speech audio | REQ-008, REQ-027 |
| `speakWithPreemption` | fn | `(text: string, lang: string, rate?: number): Promise<void>` | modify | Speech synthesis with guaranteed mutual exclusion | REQ-008, REQ-031 |

**Consumed / produced interfaces**
| Interface | Direction | Source / sink | Trigger / condition | REQ |
| --------- | --------- | ------------- | ------------------- | --- |
| `expo-audio` | OUT | AudioCoordinator → Device Speaker | User taps audio or exercise feedback completes | REQ-008 |
| `expo-speech` | OUT | AudioCoordinator → Device TTS | Fallback pronunciation or dynamic explanation | REQ-008, REQ-031 |

### LexiconAnatomyEngine (`src/anatomy.ts`)

**Exposed symbols / public API**
| Symbol | Kind | Signature | Change | Purpose | REQ |
| ------ | ---- | --------- | ------ | ------- | --- |
| `getLexicalAnatomy` | fn | `(phrase: string, lang: string): LexicalTokenBreakdown[]` | modify | Full tokenization, elision resolution, POS and gender breakdown | REQ-004, REQ-028 |
| `lookupWordDetails` | fn | `(word: string, lang: string): LexiconEntry | null` | modify | In-memory trie lookup for definitions and root morphology | REQ-004 |

### FSRSAdaptiveScheduler (`src/fsrs.ts`)

**Exposed symbols / public API**
| Symbol | Kind | Signature | Change | Purpose | REQ |
| ------ | ---- | --------- | ------ | ------- | --- |
| `scheduleNextReview` | fn | `(card: Card, rating: Rating, elapsedDays: number): Card` | modify | Computes next review interval and updated DSR memory state | REQ-013 |
| `calculateRetrievability` | fn | `(card: Card, now: Date): number` | add | Computes current memory retrievability probability | REQ-013 |

### ParentDashboardEngine (`src/parentDashboard.ts`)

**Exposed symbols / public API**
| Symbol | Kind | Signature | Change | Purpose | REQ |
| ------ | ---- | --------- | ------ | ------- | --- |
| `generateParentChallenge` | fn | `(): ParentGateChallenge` | modify | Generates dynamic arithmetic verification challenge | REQ-017, REQ-029 |
| `verifyParentChallenge` | fn | `(token: string, answer: number): boolean` | modify | Validates parent arithmetic response within 30s expiration | REQ-029 |
| `enforceQuietHours` | fn | `(profileId: string, now: Date): boolean` | add | Evaluates active quiet hours and restricts interactive drills | REQ-017 |

### AccessibilityEngine (`src/accessibility.ts`)

**Exposed symbols / public API**
| Symbol | Kind | Signature | Change | Purpose | REQ |
| ------ | ---- | --------- | ------ | ------- | --- |
| `validateWcagContrast` | fn | `(fgHex: string, bgHex: string, isLarge?: boolean): boolean` | modify | Calculates mathematical WCAG 2.2 AA contrast ratios | REQ-018 |
| `buildScreenReaderProps` | fn | `(label: string, role: string, hint?: string): AccessibilityProps` | modify | Generates TalkBack and VoiceOver accessible properties | REQ-018 |
| `getAccessibleStatusIndicator` | fn | `(status: StatusType): StatusBadgeTriple` | add | Returns triple verification: symbol icon + text + color | REQ-018, REQ-030 |

## Component Design

### AudioCoordinator (`src/audio.ts`)
- **Responsibility**: Owns all acoustic playback operations across the application, guaranteeing single-stream mutual exclusion, preemption latency < 100ms, earcon chime sequencing, and dual-speed multiplier application.
- **Algorithm / logic**:
  1. Incoming playback requests call `acquireLock(streamId)`.
  2. If a prior stream is active, `stopAllAudio()` immediately signals `soundObject.stopAsync()` and `soundObject.unloadAsync()`.
  3. Preemption timer guarantees cutoff within 25ms.
  4. Resolves audio asset URI from `audioMap.ts` or TTS voice engine.
  5. Sets native playback rate (1.0x or 0.72x via `audioSpeed.ts`).
  6. Executes playback; on completion or error, releases the lock.
- **Error / failure handling**: Captures native sound load/play exceptions without bubbling to React; logs structured telemetry to `telemetry.ts`; falls back gracefully to `expo-speech` if local MP3 is unavailable.
- **REQs satisfied**: REQ-008, REQ-027.

### LexiconAnatomy & Grammar Engine (`src/anatomy.ts`, `src/tenses.ts`)
- **Responsibility**: Provides instant lexical tokenization, part-of-speech classification, grammatical gender assignment, and 12-tense timeline coordinate mapping.
- **Algorithm / logic**:
  1. Splits target sentences using regex token boundaries while preserving punctuation and contraction apostrophes.
  2. Resolves European Triad contractions (e.g., French "d'or" -> "de" + "or"; German "beim" -> "bei" + "dem").
  3. Queries `lexiconData.ts` trie for lemma, definitions, and grammatical gender.
  4. Maps verb forms to timeline coordinates in `tenses.ts` with color-coded syntax chunks.
- **Error / failure handling**: Unknown words return a safe fallback token containing plain text without crashing.
- **REQs satisfied**: REQ-004, REQ-005, REQ-006, REQ-028.

### RelationalPersistence & SQLite Manager (`src/db.ts`)
- **Responsibility**: Manages all local relational data persistence, schema creation, versioned migrations, and transactional updates.
- **Algorithm / logic**:
  1. Opens database using `expo-sqlite` and sets `PRAGMA journal_mode = WAL`.
  2. Checks `PRAGMA user_version`; executes pending migration steps sequentially within isolated transactions.
  3. Exposes parameterized SQL query helpers avoiding SQL injection.
  4. Syncs modified entities to `AsyncStorage` as a secondary cold backup.
- **Error / failure handling**: Failed transactions trigger automated rollback; corruption recovery falls back to the AsyncStorage snapshot.
- **REQs satisfied**: REQ-023.

### ParentDashboard & Security Perimeter (`src/parentDashboard.ts`)
- **Responsibility**: Governs multi-profile management (up to 6 child profiles), quiet hours curfew enforcement, screen time tracking, and arithmetic gate verification.
- **Algorithm / logic**:
  1. Generates arithmetic equations with two-step operations (a * b - c) using random integers (a in [6, 12], b in [4, 9], c in [5, 20]).
  2. Stores challenge token with 30-second TTL.
  3. Verified responses grant a 15-minute administrative session token.
  4. Evaluates quiet hours against local system clock and freezes child profiles during curfew.
- **Error / failure handling**: 3 consecutive failed verification attempts trigger a 5-minute cooldown timer.
- **REQs satisfied**: REQ-002, REQ-017, REQ-021, REQ-025, REQ-029.

## Component Touch Plan

### AudioCoordinator (`src/audio.ts`)
- **Interface / public API**: Add `playAudioSequence(earcon, audioUrl)` for seamless earcon-to-phrase audio sequencing; refine `stopAllAudio()` to guarantee sub-25ms preemption.
- **Implementation**: Enforce atomic lock mutex in `playItemAudio`, `speakWithPreemption`, and sound playback handlers.
- **Configuration**: `AUDIO_PREEMPT_TIMEOUT_MS = 25`.

### LexiconAnatomy (`src/anatomy.ts`, `src/anatomy/lexiconData.ts`)
- **Interface / public API**: Expose `getLexicalAnatomy(phrase, lang)` with 100% token breakdown coverage.
- **Implementation**: Integrate contraction resolution and gender agreement tags for all French, German, and Spanish curriculum items.

### ParentDashboard (`src/parentDashboard.ts`)
- **Interface / public API**: Add `generateParentChallenge()`, `verifyParentChallenge()`, and `enforceQuietHours()`.
- **Implementation**: Implement multi-profile registry (up to 6 profiles) and COPPA/GDPR zero-tracking compliance filters.

### AccessibilityEngine (`src/accessibility.ts`)
- **Interface / public API**: Expose `validateWcagContrast()` and `getAccessibleStatusIndicator()`.
- **Implementation**: Calculate mathematical relative luminance and verify color-blindness triple indicators (symbol + text + color).

### RelationalPersistence (`src/db.ts`)
- **Interface / public API**: Expose `initDatabase()`, `runMigrations()`, and `executeTransaction()`.
- **Implementation**: Enable SQLite WAL mode, create tables for `profiles`, `fsrs_cards`, `attempts`, and `learning_events`.

## Memory / Resource Impact

*Non-AUTOSAR mobile educational application.*

- **RAM delta**: Sustained client JavaScript heap < 120MB on iOS and Android devices.
- **ROM / Flash delta**: SQLite database footprint < 50MB after 10,000 learning interactions; static audio assets remain compressed neural MP3s (< 25MB total).
- **CPU & Battery Impact**: Single-stream audio coordination prevents CPU audio mixer contention; haptic triggers and animations teardown cleanly on modal dismissal.
- **Verification**: Evaluated via React Native memory performance monitors and automated stress tests (`src/__tests__/adversarial-audit.test.ts`).

## REQ → Implementation Mapping

*Every REQ from requirements.md mapped to touched components, files, and test artifacts.*

| REQ-NNN | Components touched | Files modified | Test artefact |
| ------- | ------------------ | -------------- | ------------- |
| REQ-001 | Curriculum | `src/content/index.ts`, `src/types.ts` | `src/__tests__/curriculum-expansion.test.ts` |
| REQ-002 | ParentDashboard | `src/parentDashboard.ts`, `src/types.ts` | `src/__tests__/onboarding-flow.test.ts` |
| REQ-003 | AlphabetPhonics | `src/alphabet.ts` | `src/__tests__/alphabet-literacy.test.ts` |
| REQ-004 | LexiconAnatomy | `src/anatomy.ts`, `src/anatomy/lexiconData.ts` | `src/__tests__/anatomy.test.ts` |
| REQ-005 | GrammarTenses | `src/tenses.ts`, `src/verbs.ts` | `src/__tests__/tenses-timeline-engine.test.ts` |
| REQ-006 | GrammarTenses | `src/tenses.ts` | `src/__tests__/tenses-timeline-engine.test.ts` |
| REQ-007 | SpeechRecognition | `src/speakNaturally.ts`, `src/shadowStudio.ts` | `src/__tests__/real-speech.test.ts` |
| REQ-008 | AudioCoordinator | `src/audio.ts`, `src/audioSpeed.ts`, `src/audioMap.ts` | `src/__tests__/audio-isolation-coordinator.test.ts` |
| REQ-009 | ReadingLab | `src/cafeLibrary.ts` | `src/__tests__/cafe-library.test.ts` |
| REQ-010 | WritingLab | `src/writing/engine.ts`, `src/writing/catalog.ts` | `src/__tests__/writing-lab.test.ts` |
| REQ-011 | ExerciseEngine | `src/exercises.ts`, `src/textMatch.ts` | `src/__tests__/pedagogical-distractors.test.ts` |
| REQ-012 | AssessmentMastery | `src/placement.ts`, `src/milestones.ts` | `src/__tests__/placement.test.ts` |
| REQ-013 | FSRSAdaptiveScheduler | `src/fsrs.ts`, `src/learnerModel.ts` | `src/__tests__/fsrs.test.ts` |
| REQ-014 | DesignSystemUIX | `src/theme.ts`, `src/screens/` | `src/__tests__/design-system.test.ts` |
| REQ-015 | MascotCompanion | `src/personas/`, `src/companion/` | `src/__tests__/dynamic-feedback.test.ts` |
| REQ-016 | GamificationLeagues | `src/leagues.ts`, `src/quests.ts`, `src/badges.ts`, `src/streak.ts` | `src/__tests__/leagues.test.ts` |
| REQ-017 | ParentDashboard | `src/parentDashboard.ts` | `src/__tests__/parent-teacher-dashboard.test.ts` |
| REQ-018 | AccessibilityEngine | `src/accessibility.ts` | `src/__tests__/accessibility-engine.test.ts` |
| REQ-019 | LocalizationEngine | `src/i18n.ts` | `src/__tests__/localization-and-i18n.test.ts` |
| REQ-020 | ContentQualityPipeline | `src/cqa.ts`, `scripts/audit_content.ts` | `src/__tests__/content-quality-pipeline.test.ts` |
| REQ-021 | SecurityChildProtection | `src/parentDashboard.ts`, `src/events.ts` | `src/__tests__/parent-teacher-dashboard.test.ts` |
| REQ-022 | PlatformPerformance | `src/audio.ts`, `src/theme.ts` | `src/__tests__/production-gold-verification.test.ts` |
| REQ-023 | RelationalPersistence | `src/db.ts`, `src/store.ts`, `src/cloudSync.ts` | `src/__tests__/sqlite-persistence.test.ts` |
| REQ-024 | AnalyticsTelemetry | `src/events.ts`, `src/telemetry.ts` | `src/__tests__/telemetry.test.ts` |
| REQ-025 | EthicalMonetization | `src/parentDashboard.ts` | `src/__tests__/parent-teacher-dashboard.test.ts` |
| REQ-026 | ReleaseVerification | `src/cqa.ts`, `src/__tests__/` | `src/__tests__/adversarial-audit.test.ts` |
| REQ-027 | AudioCoordinator | `src/audio.ts`, `src/earcons.ts` | `src/__tests__/audio-isolation-coordinator.test.ts` |
| REQ-028 | LexiconAnatomy | `src/anatomy.ts`, `src/anatomy/lexiconData.ts` | `src/__tests__/anatomy.test.ts` |
| REQ-029 | ParentDashboard | `src/parentDashboard.ts` | `src/__tests__/parent-teacher-dashboard.test.ts` |
| REQ-030 | AccessibilityEngine | `src/accessibility.ts`, `src/sensory.ts` | `src/__tests__/accessibility-engine.test.ts` |
| REQ-031 | SpeechRecognition | `src/speakNaturally.ts`, `src/alphabet.ts` | `src/__tests__/real-speech.test.ts` |

## Test Strategy

*Testing is executed via the Node native test runner using TypeScript compilation (`tsx`).*

- **Unit Testing**: 86 automated test suites covering all 31 requirements across curriculum progression, FSRS mathematical scheduling, single-stream audio preemption, lexical anatomy parsing, parent arithmetic challenges, and WCAG 2.2 AA contrast calculations.
- **Adversarial Bug-Hunter Stress Testing**: Three comprehensive rounds of adversarial testing (`adversarial-audit.test.ts`, `round1-adversarial-audit.test.ts`, `round2-adversarial-audit.test.ts`, `round3-adversarial-audit.test.ts`) validating distractor uniqueness, zero audio stream bleed, extreme input strings, inverted Spanish punctuation, and rapid navigation teardown.
- **Automated QA Bot Simulation**: Content quality assurance bot (`src/cqa.ts` via `simulateQaBotPlaythrough`) exercising full end-to-end curriculum playthroughs to detect untranslated tokens, missing MP3 audio files, or broken exercise distractors.
- **Type Checking**: Full repository static analysis via TypeScript compiler (`npm run typecheck`).

## Phases (consumed by /lite.tasks)

*Dependency-ordered phase grouping for task breakdown and atomic commit orchestration.*

- **Phase 1: Setup & Environment Validation** — Validate TypeScript environment, `package.json` dependencies, and test runner configurations.
- **Phase 2: Foundational Architecture & Shared Type Contracts** — Establish core type definitions in `src/types.ts` (`Course`, `Lesson`, `Item`, `Exercise`, `Card`, `Profile`, `Event`).
- **Phase 3: Core Curriculum, Phonics & Literacy Foundation** — Implement and verify zero-to-mastery progression and phonics alphabet foundation (REQ-001, REQ-003, REQ-031).
- **Phase 4: Lexicon, Vocabulary & Tap-to-Inspect Anatomy** — Synchronize master bilingual dictionaries and 100% sentence anatomy breakdown (REQ-004, REQ-028).
- **Phase 5: Grammar, Verbs & 12-Tense Dynamic Timelines** — Establish tense registry, conjugation tables, and morphological error tagging (REQ-005, REQ-006).
- **Phase 6: Audio Coordination, Single-Stream Preemption & Speech** — Implement centralized `AudioCoordinator`, sub-25ms preemption, and pronunciation evaluation (REQ-007, REQ-008, REQ-027).
- **Phase 7: Reading Comprehension & Writing Composition Labs** — Graded bilingual readers, read-aloud highlighting, and 8-point composition feedback (REQ-009, REQ-010).
- **Phase 8: Multi-Modal Exercise Engine & Distractor Integrity** — 25 exercise activity types, distractor integrity checks, and fuzzy normalization (REQ-011).
- **Phase 9: Adaptive Placement & FSRS Spaced Repetition** — CEFR adaptive placement testing and continuous FSRS DSR memory scheduling (REQ-012, REQ-013).
- **Phase 10: Visual Design System, Mascots & Gamification Leagues** — 8pt grid tokens, vector companion feedback, and 5-tier cultural leagues (REQ-014, REQ-015, REQ-016).
- **Phase 11: Parent Oversight, Arithmetic Gate & Child Privacy** — Multi-profile management, quiet hours, arithmetic parent challenge, and COPPA compliance (REQ-002, REQ-017, REQ-021, REQ-025, REQ-029).
- **Phase 12: Accessibility WCAG 2.2 AA & Multi-Sensory Support** — 4.5:1 contrast verification, TalkBack/VoiceOver props, and dyslexia typography (REQ-018, REQ-030).
- **Phase 13: Localization, RTL Arabic Mirroring & CQA Pipeline** — Bilingual string catalogs, Arabic RTL mirroring directives, and 5-stage CQA pipeline (REQ-019, REQ-020).
- **Phase 14: Relational Persistence, Offline Sync, Telemetry & Performance** — SQLite WAL transactions, idempotent migrations, zero-PII event logging, and performance budgets (REQ-022, REQ-023, REQ-024).
- **Phase 15: Release Governance & Multi-Device Verification** — Execute multi-device acceptance rubric, adversarial stress tests, and automated QA bot playthrough (REQ-026).

## Baseline impact

<!--
  MANDATORY — the sync contract /lite.consolidate executes after implementation
  merges. State exactly what the living baseline must look like afterwards.
-->

- **Spec**: ADD REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-009, REQ-010, REQ-011, REQ-012, REQ-013, REQ-014, REQ-015, REQ-016, REQ-017, REQ-018, REQ-019, REQ-020, REQ-021, REQ-022, REQ-023, REQ-024, REQ-025, REQ-026, REQ-027, REQ-028, REQ-029, REQ-030, REQ-031
- **Architecture**: ADD §curriculum, §audio-coordinator, §lexicon-anatomy, §alphabet-phonics, §grammar-tenses, §speech-recognition, §reading-writing-labs, §exercise-engine, §assessment-fsrs, §design-mascots, §gamification-leagues, §parent-oversight, §accessibility-wcag, §localization-i18n, §cqa-pipeline, §security-privacy, §persistence-offline, §telemetry-performance

## Risks & Open Questions

- **Risk**: Rapid consecutive user taps on audio-heavy screens (e.g., speed recall or rapid retort) could theoretically cause race conditions in native audio player allocation.  
  *Mitigation*: The `AudioCoordinator` (`src/audio.ts`) implements an atomic mutex with synchronous stream teardown and a 25ms preemption timeout, preventing multiple native player instances from running concurrently.
- **Risk**: Device memory pressure on low-tier Android hardware during long learning sessions with extensive mascot animations and audio buffers.  
  *Mitigation*: Modal screens unload unmounted audio objects, diagnostic telemetry is strictly capped at a 100-event ring buffer, and mascot SVGs utilize optimized path geometry without heavy bitmap textures.
- **Risk**: Single test failure in `engagement-habit-loop.test.ts` related to streak freeze date calculation.  
  *Mitigation*: Flagged for implementation phase resolution in `src/streak.ts` to ensure calendar day normalization matches local timezone boundaries.
- **Open question**: None blocking design. All requirements in `requirements.md` are complete, solution-free, and fully mapped to concrete technical components.

## Approval record

<!-- Written by approval-record.mjs at each approval — one row per approval; do not edit by hand. -->

| Approved by | Date and time | Content fingerprint |
| ----------- | ------------- | ------------------- |
| Ahmed RAFIQUE <ahmed.rafique@valeo.com> | 2026-12-19 00:23 (UTC+02:00) | 10fa592b |
