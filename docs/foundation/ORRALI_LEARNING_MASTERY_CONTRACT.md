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
  | 'valid_intro'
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
  /** Stable identity for one deterministic learning session */
  sessionId: string;
  /** Pedagogical/behavioral validity classification */
  eventValidity: EventValidity;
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

### 2.1 Session identity and lifecycle

- A session is an explicit learner journey/workout opened by a session-start action and identified by `sessionId`; elapsed time and calendar-day changes alone do not split or merge sessions.
- The canonical session ID is `scope:startTimestamp:nonce` (for example `fr-beginner-unit1:1735689600000:a1b2`). The scope identifies the journey/workout, timestamp identifies the start, and nonce prevents concurrent/restarted journeys in the same millisecond from collapsing.
- A running session remains the same across app suspend/resume and app restart if and only if the saved in-progress journey is resumed explicitly. Reopening or starting the journey after explicit exit/complete creates a new session ID.
- Two sessions are distinct for forgetting confirmation and spacing if their `sessionId` values differ. Same-session repeats never confirm forgetting, even across clock/calendar boundaries if the session remains explicitly active.
- Events created before `sessionId` was introduced are compatibility events: they persist with `sessionId: legacy-unidentified` and are excluded from cross-session confirmation/restoration until migrated with a trustworthy session identity.

Unfinished sessions are restored with their saved `sessionId` after process/app restart. A completed/explicitly exited session is terminal; reopening Unit 1 creates a new `sessionId` and starts a new journey while preserving evidence history. Learning-event UUIDs are idempotent; replay of the same UUID is ignored and does not duplicate session/evidence history.

The vertical slice persists `phase`, `exerciseIndex`, and terminal `sessionStatus` atomically with progress saves. Process termination restores unfinished active state at the exact saved exercise (or feedback state, when feedback is the saved phase). Explicit Exit and unit Completion persist `terminated` or `completed`; reopening creates a new session ID. Moving to the next exercise persists the next index in the same progress save as the phase transition.

### 2.2 Immutable per-item introduction timestamps

The vertical slice persists `introducedAt[itemId]` at actual first presentation in the Model phase, not when the Unit screen or Intro phase opens. Ordinary saves, app restarts, and session recreation do not overwrite it. Existing records with no reliable timestamp migrate as `null`; `null` is not an invented introduction and cannot create delayed-recall credit. Only a reliable timestamp can satisfy the >=48 elapsed-hour/different-calendar-day Mastered requirement.

Calendar-day boundaries use the learner device's local calendar timezone. The implementation does not silently substitute UTC date keys. The 48-hour rule is elapsed timestamp duration independently of calendar-day boundaries.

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

### 3.2 Quint-Partite Failure & Noise Classification

To prevent aggressive, unfair demotions, non-success events are classified into five distinct categories:

1. **Category A: Input Noise / Exercise Validity Defect (`sensor_noise` / `invalid_exercise`)**
   - *Scenarios:* Device STT dropped microphone stream (zero words recognized), minor accent typo in free text, or ambiguous distractor.
   - *Mastery Impact:* **Zero demotion.** Prompts immediate retry or alternative modality. Does not count as a linguistic failure.
2. **Category B: Suspected Farming Behavior (`suspected_farming`)**
   - *Scenarios:* Repeated blind tapping with implausible speed.
   - *Mastery Impact:* **Zero demotion.** Does not count as a linguistic failure. Awards 0 XP. Item requires a valid retry.
3. **Category C: Duplicate Event Delivery (`duplicate_event`)**
   - *Scenarios:* Double tap submission or offline queue syncing.
   - *Mastery Impact:* **Zero demotion.** Safely ignored via UUID deduplication. Awards 0 XP. No retry required.
4. **Category D: Isolated Performance Slip (Transient Error) (`valid_incorrect`)**
   - *Scenarios:* Learner makes an isolated mistake (1st failure), or repeats a mistake within the *same session*. This applies to both early learning (`practicing`, `developing`) and mature states (`proficient`, `mastered`).
   - *Mastery Impact:* Pedagogical state remains unchanged (flagged `lapse_warning: 1`). Card scheduling enters `relearning` or `learning`. Same-session repeated failures are treated as transient frustration and do not confirm genuine forgetting.
5. **Category E: Confirmed Forgetting (Genuine Lapse) (`valid_incorrect`)**
   - *Scenarios:* Repeated failure across distinct sessions (a failed confirmation review).
   - *Mastery Impact:* Pedagogical state demotes gracefully. Requires two consecutive successful recalls across separate sessions to restore the previous peak mastery state.

### 3.3 Calibrated State Transition & Demotion Rules

| Current Pedagogical State | Attempt Outcome | Quint-Partite Classification | New Pedagogical State | New Scheduling State | Pedagogical Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `practicing` | `valid_incorrect` (1st fail or same session) | Transient slip | `practicing` *(flagged)* | `learning` (`interval: 1d`, `reps: 0`) | Early encoding is fragile. Flagged for reinforcement without immediate demotion. |
| `practicing` | `valid_incorrect` (separate session) | Confirmed forgetting | `introduced` | `learning` (`interval: 1d`, `reps: 0`) | Genuine forgetting confirmed. Demoted to require re-modeling. |
| `developing` | `valid_incorrect` (1st fail or same session) | Transient slip | `developing` *(flagged)* | `learning` (`interval: 1d`, `reps: 0`) | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `developing` | `valid_incorrect` (separate session) | Confirmed forgetting | `practicing` | `learning` (`interval: 1d`, `reps: 0`) | Confirmed retention loss. Demoted to `practicing`. |
| `proficient` | `valid_incorrect` (1st fail or same session) | Transient slip | `proficient` *(flagged)* | `relearning` (`interval: 1d`, `ease -= 0.10`) | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `proficient` | `valid_incorrect` (separate session) | Confirmed forgetting | `developing` | `learning` (`interval: 1d`, `ease -= 0.25`) | Confirmed retention loss. Demoted to `developing`. |
| `mastered` | `valid_incorrect` (1st fail or same session) | Transient slip | `mastered` *(flagged)* | `relearning` (`interval: 1d`, `ease -= 0.10`) | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `mastered` | `valid_incorrect` (separate session) | Confirmed forgetting | `developing` | `learning` (`interval: 1d`, `ease -= 0.25`) | Confirmed retention loss across sessions. Same-session repeats do not confirm forgetting. |
| *Any* | `suspected_farming` | Suspected farming behavior | *Unchanged* | *Unchanged* | Behavioral flag. Awards 0 XP. Item mastery remains unchanged. |
| *Any* | `duplicate_event` | Duplicate Delivery | *Unchanged* | *Unchanged* | Idempotent deduplication by UUID. Ignored safely. |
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

### 4.1 Deterministic Proficient and Mastered criteria

The existing 80% accuracy requirement is preserved; this pass introduces no new educational threshold.

- **Proficient:** At least two distinct modalities have valid-correct/valid-incorrect evidence, and accuracy is at least 80% in **each** of those modalities. Accuracy for a modality is `valid_correct / (valid_correct + valid_incorrect)` over the current evidence set. A modality with no valid-attempt denominator is excluded.
- **Mastered:** In addition to the Proficient criteria, at least one successful delayed recall must occur on a calendar day different from introduction and at least 48 elapsed hours after first introduction. The item must also have at least three successful retrieval attempts spanning at least two calendar days and zero unverified lapse flags. “At least 48 elapsed hours” is timestamp-based; “different calendar day” is calendar-day-key-based.

The transition table's “two distinct skills” wording is shorthand for “two distinct modalities” and uses this same Proficient rule.

#### Proficient evidence-window policy

- **Current evidence set:** all valid active-recall attempts for the item since the most recent confirmed-forgetting reset. It is cumulative within that evidence epoch; this specification does not use a rolling window or silently discard older attempts.
- **Reset boundary:** a confirmed lapse resets the evidence set for the item to the post-lapse evidence epoch. A transient slip or unverified lapse flag does not reset it.
- **Minimum evidence count:** no empirical minimum count is specified. The 80% calculation is executable with any positive denominator, including a single valid attempt; any fixed minimum count is a **Phase 1 pilot decision**, not an adopted threshold.
- **Excluded events:** `valid_intro` is not active recall evidence. `invalid_exercise`, `sensor_noise`, `suspected_farming`, and duplicate UUID deliveries are excluded before denominator/numerator calculation.
- **Recalculation:** accuracy is recalculated from the evidence epoch after every included `valid_correct` or `valid_incorrect` event. After confirmed forgetting, the reset evidence epoch replaces the prior evidence set; no pre-lapse accuracy is carried forward.

### 4.2 The Mastery Lifecycle (Promotion, Maintenance, Demotion, Restoration)

To ensure consistency across the pedagogical state machine, the lifecycle of the `mastered` state is strictly governed by the following evidence requirements:

1. **Initial Promotion to Mastered:**
   - *From State:* `proficient`
   - *Requirement:* A `valid_correct` response during a spaced retrieval review occurring on a **different calendar day** and **>= 48 hours** after the item was first introduced.
2. **Maintenance of Mastered:**
   - *From State:* `mastered`
   - *Requirement:* A `valid_correct` response on a scheduled review (`isDue = true`). The state remains `mastered`, and the SM-2 interval expands.
3. **Demotion after Confirmed Forgetting:**
   - *From State:* `mastered` (flagged via a prior `valid_incorrect` slip)
   - *Requirement:* A subsequent `valid_incorrect` response in a **separate session** (e.g., on a different day or during a distinct Mistake Clinic workout). Same-session repeated failures do not confirm forgetting.
   - *Result:* State demotes to `developing`.
4. **Canonical restoration after Confirmed Forgetting:**
   - **Required successful recalls:** two `valid_correct` recalls.
   - **Sessions and spacing:** the recalls must occur in separate sessions; the second recall must begin at least 48 elapsed hours after the first restoration recall and on a different calendar day.
   - **Modalities:** the two recalls must use different modalities.
   - **Original delayed-recall rule:** Mastered restoration still requires a successful recall on a different calendar day and at least 48 elapsed hours after the item’s first introduction. An item introduced less than 48 hours before restoration cannot be restored to Mastered until that rule is satisfied.
   - **Previous peak:** restore a previously Mastered item to Mastered only after both restoration recalls and the Proficient criteria are satisfied. A previously Proficient item is restored to Proficient, not Mastered. Other states follow their normal state-machine transitions.
   - **New failure:** a `valid_incorrect` during restoration resets restoration-success count to zero and is transient unless confirmed by a failure in a separate session. Once confirmed, apply the normal one-state demotion for the current state (for example, Developing -> Practicing), and restart restoration only after the learner returns to an eligible state.

   **Complete Mastered restoration invariant:** returning a previously Mastered item to Mastered requires a complete post-lapse Mastered evidence epoch, not merely the two restoration recalls. In that epoch it must have at least three successful retrievals spanning at least two calendar days, at least one success at least 48 elapsed hours after introduction and on a different calendar day, the canonical Proficient two-modality/80% evidence, and zero unverified lapse flags. The two restoration successes may contribute to but cannot replace these requirements. The evidence epoch resets at confirmed forgetting.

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
