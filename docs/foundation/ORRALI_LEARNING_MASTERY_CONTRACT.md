# ORRALI — Learning Event & Mastery Data Contract

**Document ID:** ORRALI-MASTERY-CONTRACT-002 (Revises ORRALI-MASTERY-CONTRACT-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Core Pedagogical Principles & Invariants

ORRALI enforces that **completing a screen, collecting XP, or tapping buttons is not evidence of language acquisition**. A learner must demonstrate active retrieval, contextual application, and durable retention over time.

### Non-Negotiable Invariants
1. **Decoupling Mastery from Retrieval Scheduling:** Pedagogical competence (the learner's demonstrated mastery level) is strictly separated from the temporal scheduling state of a spaced-retrieval card. An overdue review card does **not** cause an immediate loss of pedagogical mastery.
2. **Separation of Input Noise, Learner Slips, and True Forgetting:** Overly aggressive mastery demotion on a single ambiguous prompt, minor typo, or STT audio drop is prohibited. True forgetting requires confirmed failure across distinct sessions.
3. **No Single-Guess Mastery:** A single correct multiple-choice or recognition answer must **never** mark an item as mastered.
4. **Multi-Skill Demonstration:** Mastery requires demonstrating competence across distinct modalities (e.g. passive recognition + active oral or written production).
5. **Delayed Spaced Retrieval Requirement:** Items cannot achieve `Mastered` status on the same calendar day they were introduced. Mastery requires a successful delayed recall after at least 48 hours.
6. **Anti-Farming & Configurable XP Safeguards:** Replaying completed lessons yields diminishing or zero XP. Speed heuristics use multi-signal verification rather than arbitrary latency cutoffs.
7. **Honest Speech Assessment:** Automated speech recognition string matching evaluates **Lexical Intelligibility / Transcript Agreement**, not native articulatory phonemic precision.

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

export type EventValidity =
  | 'valid_correct'
  | 'valid_incorrect'
  | 'invalid_exercise'
  | 'sensor_noise'
  | 'suspected_farming'
  | 'duplicate_event';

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
  /** Pedagogical and behavioral validity classification */
  eventValidity: EventValidity;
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

## 3. Separation: Pedagogical Mastery vs. Spaced-Retrieval Scheduling

```
+-------------------------------------------------------+      +-------------------------------------------------------+
|              PEDAGOGICAL MASTERY STATE                |      |           SPACED-RETRIEVAL SCHEDULING STATE           |
|            (What the learner knows & can do)          |      |             (When the item is due for recall)         |
+-------------------------------------------------------+      +-------------------------------------------------------+
| - not_introduced : Never encountered                  |      | - new             : Never queued                      |
| - introduced     : Modeled / exposed in lesson        |      | - learning        : Step intervals (1d, 3d)           |
| - practicing     : Initial recall demonstrated        |      | - review_ready    : Matured card, not yet due         |
| - developing     : Multi-session recall demonstrated  |      | - review_due      : Due date reached (isDue = true)   |
| - proficient     : Multi-skill competence demonstrated|      | - review_overdue  : > 48h past due (retention decays) |
| - mastered       : Delayed retrieval verified (>=48h) |      | - relearning      : Lapsed card after confirmed fail  |
+-------------------------------------------------------+      +-------------------------------------------------------+
```

### 3.1 The Overdue Invariant
When a spaced card becomes `review_due` or `review_overdue`:
- The card's scheduling property `isDue` becomes `true`.
- The learner's pedagogical mastery state **remains unchanged** (e.g. `mastered`).
- The item is flagged as `retrievalPending: true`.
- **An overdue review never demotes pedagogical mastery automatically.** Demotion occurs **only** when the learner actually attempts the item and demonstrates true forgetting.

### 3.2 Quad-Partite Failure Classification

To prevent aggressive, unfair demotions, errors are classified into four distinct categories:

1. **Category A: Input Noise / Exercise Validity Defect (`sensor_noise` / `invalid_exercise`)**
   - *Scenarios:* Device STT dropped microphone stream (zero words recognized), minor accent typo in free text, or ambiguous distractor.
   - *Mastery Impact:* **Zero demotion.** Prompts immediate retry or alternative modality. Does not count as a linguistic failure.
2. **Category B: Suspected Farming Behavior (`suspected_farming`)**
   - *Scenarios:* Repeated blind tapping with implausible speed.
   - *Mastery Impact:* **Zero demotion.** Does not count as a linguistic failure. Awards 0 XP. Item requires a valid retry.
3. **Category C: Isolated Performance Slip (Transient Error) (`valid_incorrect`)**
   - *Scenarios:* Learner in `proficient` or `mastered` state makes an isolated mistake on a mature card with high historical ease, or repeats a mistake in the *same session*.
   - *Mastery Impact:* Pedagogical state remains unchanged (flagged `lapse_warning: 1`). Card scheduling enters `relearning` (`interval: 1d`, ease adjusted by `-0.10`). Same-session repeated failures are treated as transient frustration and do not confirm genuine forgetting.
4. **Category D: Confirmed Forgetting (Genuine Lapse) (`valid_incorrect`)**
   - *Scenarios:* Repeated failure across distinct sessions, or failure confirmed during a follow-up Mistake Clinic workout.
   - *Mastery Impact:* Pedagogical state demotes gracefully (e.g. `mastered` -> `developing`). Requires two consecutive successful recalls across separate sessions to restore `mastered`.

### 3.3 Calibrated State Transition & Demotion Rules

| Current Pedagogical State | Attempt Outcome | Quad-Partite Classification | New Pedagogical State | New Scheduling State | Pedagogical Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `practicing` | `valid_incorrect` | Transient slip | `introduced` | `learning` (`interval: 1d`, `reps: 0`) | Initial recall failed; item requires re-modeling. |
| `developing` | `valid_incorrect` | Transient slip | `practicing` | `learning` (`interval: 1d`, `reps: 0`) | Demoted one level; enqueued in Mistake Clinic for reinforcement. |
| `proficient` | `valid_incorrect` (1st fail or same session) | Transient slip | `proficient` *(flagged)* | `relearning` (`interval: 1d`, `ease -= 0.10`) | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `proficient` | `valid_incorrect` (separate session) | Confirmed forgetting | `developing` | `learning` (`interval: 1d`, `ease -= 0.25`) | Confirmed retention loss. Demoted to `developing`. |
| `mastered` | `valid_incorrect` (1st fail or same session) | Transient slip | `mastered` *(flagged)* | `relearning` (`interval: 1d`, `ease -= 0.10`) | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `mastered` | `valid_incorrect` (separate session) | Confirmed forgetting | `developing` | `learning` (`interval: 1d`, `ease -= 0.25`) | Confirmed retention loss across sessions. Same-session repeats do not confirm forgetting. |
| *Any* | `suspected_farming` | Suspected farming behavior | *Unchanged* | *Unchanged* | Behavioral flag. Awards 0 XP. Item mastery remains unchanged. |
| *Any* | `sensor_noise` / `invalid_exercise` | Input Noise | *Unchanged* | *Unchanged* | Hardware/sensor failure or UI defect is not a linguistic deficit. |

---

## 4. Objective Evidence Thresholds for Mastery Transitions

```
+------------------+---------------------------------------------------------------------------------+
| Pedagogical State| Minimum Verified Evidence Threshold                                             |
+------------------+---------------------------------------------------------------------------------+
| not_introduced   | Default entry state; 0 attempts recorded.                                       |
| introduced       | Modeled in lesson intro card; passive exposure logged in telemetry.             |
| practicing       | >= 1 correct active retrieval attempt (choice, listening, or scramble).         |
| developing       | >= 2 correct retrieval attempts across at least 2 distinct lesson/workout       |
|                  | sessions (with at least 2 hours between sessions).                              |
| proficient       | Demonstrated accuracy >= 80% across at least TWO distinct exercise modalities    |
|                  | (e.g., Receptive Reading/Listening + Productive Writing/Speaking).              |
| mastered         | 1. At least 3 successful retrieval attempts.                                    |
|                  | 2. Attempts span across at least 2 distinct calendar days.                       |
|                  | 3. Includes at least one delayed retrieval >= 48 hours after introduction.      |
|                  | 4. Zero unverified lapse flags.                                                 |
+------------------+---------------------------------------------------------------------------------+
```

---

## 5. Spaced Retrieval Scheduling Formulas (SM-2 Hardened)

Phase 1 uses a verified, hardened SM-2 spaced retrieval scheduler (`src/srs.ts`):

```typescript
export interface SpacedCard {
  due: number;          // Epoch timestamp when review is due
  interval: number;     // Days until next scheduled review
  ease: number;         // Difficulty factor (1.30 to 3.20, default 2.50)
  reps: number;         // Consecutive successful reviews
  lapses: number;       // Total failure count over item lifetime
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
      ease: Math.max(1.3, Number((c.ease - 0.15).toFixed(2))),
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

## 6. Speaking Assessment Validity: Intelligibility vs. Phonemic Accuracy

### Crucial Pedagogical Disentanglement
Levenshtein distance between an automatic speech recognition (STT) transcript and a target string **must never be reported as a pronunciation score**.

STT engines employ acoustic models paired with probabilistic language models. When a learner mispronounces a sound, the recognizer's language model often autocorrects the phonetic slip into the expected dictionary word. Conversely, dialectal variations or microphone clipping can yield recognition failures even when speech is intelligible.

### The Four Tiers of Speaking Assessment

| Assessment Dimension | Measurement Method | Capability in Phase 1 | Capability in Phase 4+ | Honest UI Label |
| :--- | :--- | :---: | :---: | :--- |
| **1. Lexical Intelligibility** | Levenshtein distance on STT transcript words | **Supported** | Supported | *"Spoken Word Recognition"* |
| **2. Recognizer Confidence** | Acoustic posterior probability from STT engine | **Supported** | Supported | *"Acoustic Clarity"* |
| **3. Phoneme Articulatory Precision** | Acoustic forced alignment against phone models (formants) | **Not Supported** (Deferred) | Planned (Vosk/Kaldi forced aligner) | *"Phonemic Precision" (Phase 4)* |
| **4. Native Perceptual Quality** | Human rating on cadence, stress, and accent | **Not Supported** (Automated) | Human educator cohort audit | *"Native Accent Review"* |

### Phase 1 Implementation Rule
In Phase 1, spoken exercises:
1. Compare normalized transcripts using Levenshtein distance to verify that the learner produced the **correct vocabulary**.
2. Display clear UI text:  
   `"Evaluates spoken word recognition. Automated checks cannot evaluate native accent nuances."`
3. Advance the item's speaking skill tag **only** if the transcript matches >= 80% of target words with positive recognizer confidence.

---

## 7. XP Economy & Anti-Farming Multi-Signal Safeguards

To prevent XP farming without penalizing fast, confident learners:

1. **Idempotent Lesson XP:**
   - First-time lesson completion awards full XP (`correctAnswers * 5 XP`).
   - Replaying an already-completed lesson on the same calendar day awards **0 XP**.
   - Replaying for maintenance review on subsequent days awards a flat **5 XP maintenance bonus**, regardless of question count.
2. **Multi-Signal Blind Tapping Detection:**
   - Single-metric latency cutoffs (e.g. 600ms) are eliminated because fluent learners and simple binary recognition tasks can validly execute in under 500ms.
   - An interaction is flagged as "blind tapping" **only when multiple signals coincide**:
     - *Signal 1:* Response latency is extremely low (`< 350ms` for multiple-choice; `< 200ms` for true/false).
     - *Signal 2:* Followed by an incorrect answer or part of a streak of >= 2 consecutive rapid errors.
   - When multi-signal blind tapping is detected: awards **0 XP** and does not advance item mastery.  
   *`[Configurable Provisional Hypothesis — Default: 350ms multi-signal threshold; subject to empirical touchscreen calibration across Android hardware profiles.]`*
3. **Daily Arcade Cap:**
   - Maximum daily XP earnable from any single mini-game arcade (e.g. Speed Recall) is capped at **100 XP per day**.  
   *`[Configurable Provisional Hypothesis — Designed to prevent gamification loops from displacing core curriculum progression.]`*
