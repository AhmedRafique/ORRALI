# Architecture Overview

**Trace**: code `App.tsx`, `index.ts`, `src/types.ts` · REQ-001, REQ-011, REQ-014, REQ-023

The ORRALI language learning platform is architected as an offline-first, multi-tier React Native and Expo application targeting iOS and Android. The architecture is structured into five distinct domain layers: Presentation & Screen Layer, Pedagogical & Domain Engines, System Coordinators & Services, Persistence & Platform Layer, and the Verification & Quality Pipeline.

## System Subsystem Topology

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

## Architectural Layer Responsibilities

1. **Presentation & Screen Layer (`App.tsx`, `src/screens/`, `src/companion/`)**:
   - Manages four-tab primary navigation (`Learn`, `Practice`, `Journey`, `You`) and modal practice hubs.
   - Enforces minimum touch targets (>= 48x48dp adult, >= 64x64dp kids), 8pt grid spacing tokens, and responsive layout scaling.
   - Houses global React `ErrorBoundary` preventing fatal application crashes.

2. **Pedagogical & Domain Engines (`src/content/`, `src/anatomy.ts`, `src/exercises.ts`, etc.)**:
   - Implements CEFR Level 0 through Level 6 zero-to-mastery curriculum progression.
   - Provides multi-modal exercise evaluation across 25 activity types with distractor integrity and fuzzy normalizers.
   - Delivers 100% tap-to-inspect bilingual lexical anatomy breakdown with zero server dependencies.

3. **System Coordinators & Services (`src/audio.ts`, `src/fsrs.ts`, `src/parentDashboard.ts`, etc.)**:
   - `AudioCoordinator`: Atomic lock mutex enforcing strict single-stream playback, < 25ms acoustic preemption, and earcon sequencing.
   - `FSRSAdaptiveScheduler`: Continuous DSR (Difficulty, Stability, Retrievability) memory decay modeling.
   - `ParentDashboard`: Adult arithmetic parent security perimeter (`a * b - c`, 30s TTL, 3-attempt cooldown) and COPPA child protection.
   - `AccessibilityEngine`: Mathematical WCAG 2.2 Level AA contrast ratio checks (>= 4.5:1) and triple status indicators.
   - `LocalizationEngine`: Right-to-Left (RTL) Arabic layout mirroring and ICU formatting.

4. **Persistence & Platform Layer (`src/db.ts`, `src/store.ts`, `src/cloudSync.ts`, `src/telemetry.ts`)**:
   - SQLite relational database operating in Write-Ahead Logging (`WAL`) mode with idempotent migrations.
   - Secondary cold backup to `AsyncStorage` with optimistic concurrency versioning.
   - Bounded diagnostic telemetry ring buffer capped strictly at 100 events with zero PII logging.

5. **Verification & Quality Pipeline (`src/cqa.ts`, `scripts/audit_content.ts`, `src/__tests__/`)**:
   - 5-stage content lifecycle gate (Draft, Auto-checked, Human-reviewed, Native-verified, Published).
   - Automated curriculum QA bot simulator verifying 100% answer validity across all lesson items.
   - 10-category multi-device release acceptance rubric (>= 9.0/10.0 required).
