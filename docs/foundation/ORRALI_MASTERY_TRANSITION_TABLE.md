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

---

## 2. Complete Transition Matrix

This table strictly defines the deterministic transitions for the Pedagogical Mastery state machine.

| Previous State | Event & Validity | Required Evidence (Attempts / Sessions) | New Mastery State | New Scheduling State | XP Awarded? | Retry Required? | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `not_introduced` | Valid Intro | Passive exposure in lesson modeling. | `introduced` | `new` | Yes (Initial) | No | Item is now in the learner's active deck. |
| `introduced` | Valid Correct | 1st active recall (e.g. choice/reading). | `practicing` | `learning` | Yes | No | Learner successfully recognized the item once. |
| `practicing` | Valid Correct | 2nd correct recall in a **separate session** (>= 2h gap). | `developing` | `learning` | Yes | No | Short-term retention verified across sessions. |
| `practicing` | Valid Incorrect | 1st failed recall. | `introduced` | `learning` | No | Yes | Initial recall failed; item requires re-modeling. |
| `developing` | Valid Correct | Correct recall in >= 2 distinct skills (e.g. Reading + Speaking). | `proficient` | `review_ready` | Yes | No | Multi-skill competence demonstrated. |
| `developing` | Valid Incorrect | Failed mid-term recall. | `practicing` | `learning` | No | Yes | Memory degraded; demoted one tier for reinforcement. |
| `proficient` | Valid Correct | 3rd correct recall on a **different calendar day** (>= 48h after intro). | `mastered` | `review_ready` | Yes | No | Durable retention and delayed retrieval verified. |
| `proficient` | Valid Incorrect | Isolated performance slip (1st failure). | `proficient` (flagged) | `relearning` | No | Yes | A single mistake does not void prior multi-skill competence. |
| `proficient` | Valid Incorrect | Confirmed forgetting (failed confirmation review in a separate session). | `developing` | `learning` | No | Yes | Genuine lapse verified. Demoted to `developing`. |
| `mastered` | Valid Correct | Successful spaced retrieval review. | `mastered` | `review_ready` | Yes (Maint.) | No | Mastery maintained. Interval increases. |
| `mastered` | Valid Incorrect | Isolated performance slip (1st failure). | `mastered` (flagged) | `relearning` | No | Yes | A single mistake on a mature item does not void prior competence. |
| `mastered` | Valid Incorrect | Confirmed forgetting (failed confirmation review in a separate session). | `developing` | `learning` | No | Yes | Genuine lapse verified across sessions. Same-session repeats do not confirm forgetting. |
| *Any* | Repeated blind tapping | `suspected_farming_behavior` (Flagged) | *Unchanged* | *Unchanged* | No | Yes | Behavioral flag. Awards 0 XP. Genuine mastery state is never demoted by suspected farming. |
| *Any* | Input Noise | Device STT failure / empty transcript. | *Unchanged* | *Unchanged* | No | Yes | Hardware/sensor failure is not a linguistic deficit. |
| *Any* | Ambiguous | Distractor collision or minor UI typo. | *Unchanged* | *Unchanged* | No | Yes | Exercise invalidity must not punish the learner. |
| *Any* | Overdue | `isDue = true` but no attempt made yet. | *Unchanged* | `review_overdue` | N/A | N/A | Time elapsed does not erase pedagogical competence without a failed attempt. |

---

## 3. Minimum Deterministic Test Cases

Developers must implement these test cases to verify the transition matrix:

1. **Overdue mastered item, no attempt:** Fast-forward time +10 days. `isDue` becomes true. Pedagogical state remains `mastered`.
2. **One wrong answer on a mastered item:** Answer incorrectly once. Pedagogical state remains `mastered` with an internal `lapse_warning` flag. Scheduling moves to `relearning`.
3. **One wrong answer on a proficient item:** Answer incorrectly once. Pedagogical state remains `proficient` with an internal `lapse_warning` flag.
4. **Repeated failures in the same session:** Answer incorrectly twice on a mastered item in one workout. Pedagogical state remains `mastered` (flagged). Same-session repeats are treated as transient frustration, not confirmed forgetting.
5. **Confirmed forgetting across distinct sessions:** Answer incorrectly on Monday, then incorrectly on Tuesday's confirmation review. Pedagogical state demotes to `developing`.
6. **STT returns empty transcript:** `speechConfidence == 0` and `userResponse == ""`. State remains unchanged. Prompt retry with `sensor_input_noise` flag.
7. **Ambiguous multiple-choice item:** Evaluated as noise. State unchanged.
8. **Delayed correct recall after 48 hours:** Item `proficient` since Monday. Correctly answered on Thursday. State promotes to `mastered`.
9. **Correct recognition but failed productive recall:** Item in `developing`. Answers Choice correctly, fails Scramble/Speaking. Remains `developing`.
10. **Successful remediation after confirmed forgetting:** Lapsed `mastered` item (now `developing`) is answered correctly twice across two separate calendar days. Restored to `mastered`.
