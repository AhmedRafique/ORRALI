# ORRALI — Mastery Transition Matrix

**Document ID:** ORRALI-MASTERY-TRANSITIONS-001  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Mastery Rules & Skill Evidence Definitions

### 1.1 Non-Negotiable Rules
1. **Decoupled States:** An overdue review card (scheduling state) never automatically demotes pedagogical mastery.
2. **Noise Resistance:** A single ambiguous question, minor typo, or STT engine failure never counts as a learner language failure.
3. **No Single-Guess Mastery:** Recognition alone (e.g. multiple choice) cannot establish mastery.
4. **Delayed Retrieval:** A learner cannot achieve `mastered` status on the same day the item is introduced.

### 1.2 Minimum Skill Evidence Definitions
A single item's mastery state relies on active skill demonstration. Evidence is collected via the following channels:
- **Listening:** Audio prompt -> Meaning identification.
- **Reading:** Text prompt -> Meaning identification or syntactic parsing.
- **Speaking:** Text/Audio prompt -> STT Lexical Intelligibility Transcript Match (>= 80% agreement). Transcript agreement is *never* represented as phonetic pronunciation accuracy.
- **Writing:** Text/Audio prompt -> Orthographic scramble assembly or diacritic typing.

Success in one skill (e.g. reading recognition) does *not* establish mastery in another (e.g. speaking). Mastery progression requires the modalities specified by the item's primary communicative objective.

### 1.3 The Mastery Lifecycle (Promotion, Maintenance, Demotion, Restoration)

To ensure consistency, the lifecycle of the `mastered` state strictly requires the following evidence:
1. **Initial Promotion to Mastered:** From `proficient`, requires a `valid_correct` response on a different calendar day and >= 48 hours after introduction.
2. **Maintenance of Mastered:** From `mastered`, requires a `valid_correct` response on a scheduled review. Interval expands.
3. **Demotion after Confirmed Forgetting:** From `mastered` (flagged via a prior `valid_incorrect` slip), requires a subsequent `valid_incorrect` response in a **separate session**. State demotes to `developing`.
4. **Restoration after Confirmed Forgetting:** From `developing`, requires **two successful recalls across separate sessions**:
   - Recall 1 (`valid_correct`) and Recall 2 (`valid_correct`) must occur in separate sessions, use different modalities, and be at least 48 elapsed hours apart on different calendar days.
   - The original delayed-recall rule remains applicable: a Mastered restoration recall must be at least 48 elapsed hours after first introduction and on a different calendar day.
   - A previously Mastered item is restored to Mastered only when both recalls qualify and the Proficient criteria are satisfied. A previously Proficient item is restored to Proficient, not Mastered.
   - A `valid_incorrect` during restoration resets the success count. It is transient unless confirmed by failure in a separate session; confirmed forgetting applies the normal one-state demotion.

### 1.4 Deterministic Proficient criteria

The existing 80% requirement is the sole accuracy threshold: no additional threshold is introduced. “Two distinct skills” in a transition means two distinct modalities. For Proficient, accuracy must be at least 80% in each of at least two modalities, calculated as `valid_correct / (valid_correct + valid_incorrect)` over the current evidence set. A modality with no valid-attempt denominator is excluded.

The current evidence set is cumulative from the item's most recent confirmed-forgetting reset; a reset starts a new post-lapse evidence epoch. No fixed minimum count is adopted. A positive denominator, including one valid attempt, is sufficient for the calculation; whether to impose a later minimum count is a Phase 1 pilot decision. `valid_intro`, `invalid_exercise`, `sensor_noise`, `suspected_farming`, and duplicate UUID deliveries are excluded. This is identical to `ORRALI_LEARNING_MASTERY_CONTRACT.md`.

---

## 2. Complete Transition Matrix

This table strictly defines the deterministic transitions for the Pedagogical Mastery state machine.

| Previous State | Event & Validity | Required Evidence (Attempts / Sessions) | New Mastery State | New Scheduling State | XP Awarded? | Retry Required? | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `not_introduced` | `valid_intro` | Passive exposure in lesson modeling. | `introduced` | `new` | Yes (Initial) | No | Item is now in the learner's active deck. |
| `introduced` | `valid_correct` | 1st active recall (e.g. choice/reading). | `practicing` | `learning` | Yes | No | Learner successfully recognized the item once. |
| `practicing` | `valid_correct` | 2nd correct recall in a **separate session** (>= 2h gap). | `developing` | `learning` | Yes | No | Short-term retention verified across sessions. |
| `practicing` | `valid_incorrect` | Isolated performance slip (1st failure or same session). | `practicing` (flagged) | `learning` | No | Yes | Early encoding is fragile. Flagged for reinforcement without immediate demotion. |
| `practicing` | `valid_incorrect` | Confirmed forgetting (failed confirmation review in a separate session). | `introduced` | `learning` | No | Yes | Genuine forgetting confirmed. Demoted to require re-modeling. |
| `developing` | `valid_correct` | Correct recall evidence in >= 2 distinct modalities, with >= 80% accuracy in each modality over the current evidence set. | `proficient` | `review_ready` | Yes | No | Multi-modal competence demonstrated at the canonical 80% threshold. |
| `developing` | `valid_incorrect` | Isolated performance slip (1st failure or same session). | `developing` (flagged) | `learning` | No | Yes | **No instant demotion on single slip.** Scheduled for confirmation review. |
| `developing` | `valid_incorrect` | Confirmed forgetting (failed confirmation review in a separate session). | `practicing` | `learning` | No | Yes | Confirmed retention loss. Demoted to `practicing`. |
| `proficient` | `valid_correct` | 3rd correct recall on a **different calendar day** (>= 48h after intro). | `mastered` | `review_ready` | Yes | No | Durable retention and delayed retrieval verified. |
| `proficient` | `valid_incorrect` | Isolated performance slip (1st failure or same session). | `proficient` (flagged) | `relearning` | No | Yes | A single mistake does not void prior multi-skill competence. |
| `proficient` | `valid_incorrect` | Confirmed forgetting (failed confirmation review in a separate session). | `developing` | `learning` | No | Yes | Genuine lapse verified. Demoted to `developing`. |
| `mastered` | `valid_correct` | Successful spaced retrieval review. | `mastered` | `review_ready` | Yes (Maint.) | No | Mastery maintained. Interval increases. |
| `mastered` | `valid_incorrect` | Isolated performance slip (1st failure or same session). | `mastered` (flagged) | `relearning` | No | Yes | A single mistake on a mature item does not void prior competence. |
| `mastered` | `valid_incorrect` | Confirmed forgetting (failed confirmation review in a separate session). | `developing` | `learning` | No | Yes | Genuine lapse verified across sessions. Same-session repeats do not confirm forgetting. |
| `developing` (restoration eligible; previous peak recorded) | `valid_correct` | Restoration success 1: valid first recall in a separate session from lapse confirmation. | `developing` (restoration stage 1) | `relearning` | Yes | No | First restoration success is recorded; peak remains pending. |
| `developing` (restoration stage 1) | `valid_correct` | Restoration success 2: separate session, different modality, >=48 elapsed hours after success 1 and on a different calendar day; original >=48h-after-introduction and Proficient evidence rules satisfied. | Previous peak (`mastered` or `proficient`) | `review_ready` | Yes | No | Second qualifying success restores the recorded previous peak. |
| `developing` (restoration eligible or stage 1) | `valid_correct` | A recall that does not satisfy the stage 2 spacing/modality/delayed-recall rules. | `developing` (restoration stage 1 if success 1, otherwise unchanged) | `relearning` | Yes | No | Non-qualifying success cannot advance restoration or Mastered. |
| `developing` (restoration eligible or stage 1) | `valid_incorrect` | Transient slip / first failure or same session. | `developing` (restoration stage reset 0) | `relearning` | No | Yes | Restoration success count resets to zero; lapse remains unconfirmed. |
| `developing` (restoration eligible or stage 1) | `valid_incorrect` | Failure confirmed in a separate session. | `practicing` | `learning` | No | Yes | Confirmed restoration failure applies normal one-state demotion; restoration restarts only when eligible. |
| `developing` (restoration stage 2; previous peak Mastered) | Complete post-lapse evidence check | >=3 post-lapse successes, >=2 calendar days, >=48h-after-introduction/different-day success, canonical two-modality >=80% evidence, zero unverified lapse flags. | `mastered` | `review_ready` | Yes | No | Restoration cannot bypass complete Mastered evidence. |
| `developing` (restoration stage 2; previous peak Mastered) | Complete post-lapse evidence check fails | Missing any complete-Mastered condition. | `developing` or `proficient` as evidence supports | `relearning` | Yes | No | Two restoration successes do not imply Mastered. |
| *Any* | `suspected_farming` | Repeated blind tapping. | *Unchanged* | *Unchanged* | No | Yes | Behavioral flag. Awards 0 XP. Genuine mastery state is never demoted by suspected farming. |
| *Any* | `duplicate_event` | Accidental double submission or offline sync replay. | *Unchanged* | *Unchanged* | No | No | Idempotent deduplication by UUID. Ignored safely. |
| *Any* | `sensor_noise` | Device STT failure / empty transcript. | *Unchanged* | *Unchanged* | No | Yes | Hardware/sensor failure is not a linguistic deficit. |
| *Any* | `invalid_exercise` | Distractor collision or minor UI typo. | *Unchanged* | *Unchanged* | No | Yes | Exercise invalidity must not punish the learner. |
| *Any* | Overdue | `isDue = true` but no attempt made yet. | *Unchanged* | `review_overdue` | N/A | N/A | Time elapsed does not erase pedagogical competence without a failed attempt. |

---

## 3. Minimum Deterministic Test Cases

Developers must implement these test cases to verify the transition matrix:

1. **Overdue mastered item, no attempt:** Fast-forward time +10 days. `isDue` becomes true. Pedagogical state remains `mastered`.
2. **One wrong answer on a mastered item:** Answer incorrectly once (`valid_incorrect`). Pedagogical state remains `mastered` with an internal `lapse_warning` flag. Scheduling moves to `relearning`.
3. **One wrong answer on early learning (practicing/developing):** Answer incorrectly once (`valid_incorrect`). Pedagogical state remains unchanged (`practicing` or `developing`) with an internal `lapse_warning` flag.
4. **Repeated failures in the same session:** Answer incorrectly twice on a `mastered` item in one workout. Pedagogical state remains `mastered` (flagged). Same-session repeats are treated as transient frustration, not confirmed forgetting.
5. **Confirmed forgetting across distinct sessions:** Answer incorrectly on Monday (`valid_incorrect`, becomes flagged), then incorrectly on Tuesday's confirmation review. Pedagogical state demotes gracefully (`mastered` -> `developing`, or `developing` -> `practicing`).
6. **STT returns empty transcript:** `speechConfidence == 0` and `userResponse == ""`. Yields `sensor_noise`. State remains unchanged. Prompt retry without penalty.
7. **Ambiguous multiple-choice item:** Yields `invalid_exercise`. State unchanged.
8. **Delayed correct recall after 48 hours:** Item `proficient` since Monday. Correctly answered on Thursday (`valid_correct`). State promotes to `mastered`.
9. **Correct recognition but failed productive recall:** Item in `developing`. Answers Choice correctly, fails Scramble/Speaking (`valid_incorrect`). Remains `developing` (flagged).
10. **Successful restoration after confirmed forgetting:** Lapsed `mastered` item (now `developing`) is answered correctly (`valid_correct`) twice across two separate sessions and calendar days, at least 48 elapsed hours apart, in different modalities. The second recall satisfies the original >=48h-after-introduction rule and both modalities meet >=80% accuracy. Restored to `mastered`.
11. **Restoration failure reset:** A `valid_incorrect` during restoration resets the two-success restoration count. It remains transient on first/same-session failure; a failure in a separate session confirms forgetting and applies normal one-state demotion.
