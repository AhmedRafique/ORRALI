# Multi-Modal Exercise Engine

**Trace**: code `src/exercises.ts`, `src/textMatch.ts` · REQ-011

The Multi-Modal Exercise Engine generates and evaluates twenty-five distinct interactive activity types, guarantees distractor uniqueness, provides three-step hint ladders, and applies fuzzy punctuation and diacritic normalizations.

## Exercise Execution & Pedagogy Scoring Flow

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

## Distractor Integrity & Fuzzy Normalization

- **Zero-Collision Distractor Invariant**: Every generated multiple-choice option is checked against all accepted answer variants. Identical or synonymously valid options are strictly excluded.
- **Diacritic & Inverted Punctuation Tolerance**: `src/textMatch.ts` normalizes punctuation (e.g., Spanish `¿`, `¡`), whitespace variations, and capitalizations when evaluating open-text input.
- **Three-Step Hint Ladder**:
  1. *Subtle*: Displays word class or grammatical gender hint.
  2. *Partial*: Reveals first and last letters or sentence frame.
  3. *Full*: Displays complete translation and grammatical explanation.

## Interface Contract

### Key Types (`src/types.ts`)
```typescript
export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  target: string;
  options?: string[];
  explanation: string;
  hints: [string, string, string];
  skillTags: string[];
}

export interface AnswerEvaluation {
  isCorrect: boolean;
  score: number; // 0 - 100
  earnedXp: number;
  explanation?: string;
  errorType?: string;
}
```

### Exposed APIs (`src/exercises.ts`)
- `generateExerciseSet(lesson: Lesson, ageBand: string): Exercise[]`: Constructs randomized exercise sequence for the active lesson.
- `evaluateAnswer(exercise: Exercise, submission: string, timeTakenMs: number): AnswerEvaluation`: Evaluates correctness, computes XP, and produces diagnostic feedback within 300ms.
