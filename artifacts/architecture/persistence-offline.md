# Relational Persistence & Offline Synchronization

**Trace**: code `src/cloudSync.ts`, `src/db.ts`, `src/store.ts` · REQ-023

The Persistence & Synchronization subsystem provides 100% offline educational execution, ACID-compliant SQLite storage operating in Write-Ahead Logging (`WAL`) mode, automated versioned schema migrations, optimistic concurrency versioning, and monotonic cloud progress merging.

## Relational Entity-Relationship (ER) Schema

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

## Relational Storage Architecture (`src/db.ts`)

- **WAL Mode Execution**: Configures `PRAGMA journal_mode = WAL` and `PRAGMA synchronous = NORMAL` for crash resilience and sub-10ms query latency.
- **Idempotent Migration Pipeline**: Tracks schema versions via `PRAGMA user_version`. Upgrades execute sequentially inside atomic transactions:
  - `profiles`: Multi-profile registry and target language configurations.
  - `progress_store`: Relational mastery scores and review timestamps.
  - `fsrs_cards`: Cognitive DSR memory state and scheduling intervals.
  - `attempts`: Detailed exercise trial records and response latencies.
  - `learning_events`: Bounded event telemetry log.
  - `parent_settings`: Quiet hours and screen time boundaries.
- **Monotonic Cloud Progress Merging**: Cloud synchronization merges progress monotonically: XP, streak days, and unlocked milestones only increase and never regress during sync conflict resolution.

## Interface Contract

### Exposed APIs (`src/db.ts`, `src/store.ts`)
- `initDatabase(): Promise<SQLiteDatabase>`: Initializes SQLite database connection and sets WAL journal mode.
- `runMigrations(db: SQLiteDatabase): Promise<void>`: Executes versioned schema upgrade scripts idempotently.
- `executeTransaction<T>(sqlStatements: TransactionStatement[]): Promise<T>`: Wraps multiple queries inside an atomic transaction with automatic rollback on error.
- `syncProgressMonotonically(local: Progress, remote: Progress): Progress`: Resolves cross-device progress conflicts using monotonic maximums.
