# ORRALI — Learning Event & Mastery Data Contract

**Document ID:** ORRALI-MASTERY-CONTRACT-001  
**Baseline Target:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Data Contract

---

## 1. Core Pedagogical Contract & Principles

ORRALI enforces that **completing a screen or collecting XP is not evidence of learning**. A learner must demonstrate active retrieval, contextual application, and durable retention over time.

### Non-Negotiable Contract Invariants
1. **No Single-Guess Mastery:** A single correct multiple-choice or recognition answer must **never** mark an item as mastered.
2. **Multi-Skill Demonstration:** Genuine mastery requires demonstrating competence across distinct modalities (e.g. passive recognition + active oral or written production).
3. **Delayed Spaced Retrieval Requirement:** Items cannot achieve `Mastered` status on the same calendar day they were introduced. Mastery requires a successful delayed recall after at least 48 hours.
4. **Idempotent XP & Anti-Farming:** Replaying previously completed lessons or drilling identical items in one sitting yields diminishing or zero XP.

---

## 2. Learning Event Data Contract

Every interactive question, pronunciation attempt, or review card interaction emits an immutable `LearningEvent`:

```typescript
export type ExerciseKind =
  | 'intro'
  | 'choice'
  | 'listening'
  | 'scramble'
  | 'speaking'
  | 'writing'
  | 'speed_recall';

export type ErrorCategory =
  | 'none'
  | 'phonetic_pronunciation'
  | 'grammatical_gender'
  | 'verb_conjugation'
  | 'word_order_syntax'
  | 'vocabulary_lexical'
  | 'spelling_orthography'
  | 'distractor_confusion';

export interface LearningEvent {
  /** Unique UUID v4 for the event */
  id: string;
  /** Epoch timestamp in milliseconds */
  timestamp: number;
  /** Calendar day key in YYYY-MM-DD format */
  dayKey: string;
  /** ISO 639-1 language code of target course */
  languageId: 'fr' | 'de' | 'es' | 'en';
  /** Curricular item identifier */
  itemId: string;
  /** Associated unit identifier */
  unitId: string;
  /** Modality of practice */
  exerciseKind: ExerciseKind;
  /** Binary outcome */
  isCorrect: boolean;
  /** Response latency in milliseconds (time from prompt display to submission) */
  latencyMs: number;
  /** Cleaned user input or selected option ID */
  userResponse: string;
  /** Corrective error category for targeted remediation */
  errorCategory: ErrorCategory;
  /** Speech recognition confidence (0.0 to 1.0) when exerciseKind === 'speaking' */
  speechConfidence?: number;
}
```

---

## 3. Seven-Tier Item Mastery State Machine

Every learning item transitions through an explicit seven-tier state machine:

```
[ Not Introduced ]
       |
       | (First exposure in lesson)
       v
  [ Introduced ] <-----------------------------+
       |                                       |
       | (1st correct recall)                  |
       v                                       |
  [ Practicing ]                               |
       |                                       |
       | (>= 2 correct recalls)                |
       v                                       | (Lapse / Failed recall)
  [ Developing ]                               |
       |                                       |
       | (Recall in >= 2 distinct skills)     |
       v                                       |
  [ Proficient ]                               |
       |                                       |
       | (>= 3 recalls across >= 2 days + 48h) |
       v                                       |
   [ Mastered ] -------------------------------+
       |
       | (Interval expired without review)
       v
 [ Needs Review ] ---> (Successful review) ---> [ Mastered ]
```

### State Definitions & Transition Criteria

1. **`not_introduced`:** Learner has not yet encountered the item in any lesson or practice drill.
2. **`introduced`:** Item presented in an introductory or modeled lesson card. No independent retrieval demonstrated yet.
3. **`practicing`:** Learner has completed 1 successful recall attempt. Spaced interval = 1 day.
4. **`developing`:** Learner has completed >= 2 successful recall attempts across separate sessions. Spaced interval >= 3 days.
5. **`proficient`:** Demonstrated competence across at least **two distinct exercise modalities** (e.g. choice + speaking, or listening + scramble).
6. **`mastered`:**
   - At least 3 successful recalls.
   - Recalls span across at least **2 distinct calendar days**.
   - Includes at least one delayed retrieval performed >= **48 hours** after initial introduction.
   - Spaced interval >= 7 days.
7. **`needs_review`:** Scheduled spaced retrieval interval has elapsed (`card.due <= Date.now()`). If the review attempt fails, the item lapses back to `introduced` or `practicing`.

---

## 4. Spaced Retrieval Loop & Schedule Formulas

Phase 1 operates on a verified, hardened SM-2 spaced retrieval algorithm (`src/srs.ts`):

```typescript
export interface SpacedCard {
  due: number;          // Epoch timestamp when review is due
  interval: number;     // Days until next scheduled review
  ease: number;         // Difficulty factor (1.30 to 3.20, default 2.50)
  reps: number;         // Consecutive successful reviews
  lapses: number;       // Number of times card was forgotten
  lastReviewed: number; // Epoch timestamp of last attempt
}

export function reviewCard(card: SpacedCard | undefined, isCorrect: boolean): SpacedCard {
  const now = Date.now();
  const c = card ?? {
    due: now,
    interval: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    lastReviewed: now,
  };

  if (!isCorrect) {
    return {
      ...c,
      reps: 0,
      interval: 1,
      lapses: c.lapses + 1,
      ease: Math.max(1.3, Number((c.ease - 0.2).toFixed(2))),
      due: now + 1 * 24 * 60 * 60 * 1000,
      lastReviewed: now,
    };
  }

  const nextReps = c.reps + 1;
  let nextInterval: number;
  if (nextReps === 1) nextInterval = 1;
  else if (nextReps === 2) nextInterval = 3;
  else nextInterval = Math.round(c.interval * c.ease);

  return {
    ...c,
    reps: nextReps,
    interval: nextInterval,
    ease: Math.min(3.2, Number((c.ease + 0.05).toFixed(2))),
    due: now + nextInterval * 24 * 60 * 60 * 1000,
    lastReviewed: now,
  };
}
```

---

## 5. XP Economy & Anti-Farming Safeguards

To prevent XP farming and ensure gamification aligns with genuine learning:
1. **Idempotent Lesson XP:**
   - First-time lesson completion awards full XP (`correctAnswers * 5 XP`).
   - Replaying an already-completed lesson on the same calendar day awards **0 XP**.
   - Replaying for maintenance review on subsequent days awards a flat **5 XP maintenance bonus**, regardless of question count.
2. **Speed Exploit Penalty:**
   - Any response submitted with `latencyMs < 600` ms is flagged as an automated or blind tap; awards **0 XP** and does not advance the item towards mastery.
3. **Daily Cap:**
   - Maximum daily XP earnable from any single mini-game arcade (e.g. Speed Recall) is capped at **100 XP per day**.
