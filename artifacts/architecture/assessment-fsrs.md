# Adaptive Placement & FSRS Spaced Repetition

**Trace**: code `src/fsrs.ts`, `src/learnerModel.ts`, `src/milestones.ts`, `src/placement.ts` · REQ-012, REQ-013

The Assessment & Adaptive Scheduling subsystem governs CEFR placement diagnostics, multi-skill unit checkpoints, and cognitive memory modeling using the Free Spaced Repetition Scheduler (FSRS) DSR (Difficulty, Stability, Retrievability) architecture.

## Interactive Exercise & FSRS State Progression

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

## FSRS Card Retention Cognitive State Machine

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

## FSRS Mathematical Model & Interval Curves

- **DSR Triad**: Difficulty ($D \in [1, 10]$), Stability ($S$, interval in days where retrievability is 90%), and Retrievability ($R = (1 + factor \cdot t / S)^{-w}$).
- **Target Retention**: `FSRS_REQUEST_RETENTION = 0.90`.
- **Max Interval**: `FSRS_MAX_INTERVAL_DAYS = 36500` (~100 years).
- **Session Review Quota**: Due and weak reviews are strictly capped at <= 30% of daily session time.

## Interface Contract

### Key Types (`src/types.ts`, `src/fsrs.ts`)
```typescript
export interface Card {
  cardId: string;
  difficulty: number;
  stability: number;
  reps: number;
  lapses: number;
  state: 'new' | 'learning' | 'review' | 'relearning';
  dueDate: string;
}

export enum FSRSRating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4
}
```

### Exposed APIs
- `scheduleNextReview(card: Card, rating: FSRSRating, elapsedDays: number): Card`: Computes updated stability, difficulty, and next due date.
- `calculateRetrievability(card: Card, now: Date): number`: Returns memory recall probability (0.0 to 1.0).
- `runPlacementTest(responses: PlacementResponse[]): PlacementResult`: Computes recommended starting CEFR level.
