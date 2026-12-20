# ORRALI — XP & Engagement Rules

**Document ID:** ORRALI-XP-RULES-001  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Engagement Philosophy

ORRALI's gamification system (XP, streaks, leagues) exists to encourage consistent daily practice, not to reward fast tapping or brute-force trial and error. The system must reward learning, not speed.

---

## 2. XP Reward Rules

To ensure XP aligns with genuine learning efforts, the following idempotent rules apply:

### 2.1 First Valid Completion
- **Condition:** The learner successfully completes a lesson or workout block for the first time on a given calendar day.
- **Reward:** Full XP awarded (e.g. `correctAnswers * 5 XP`).
- **Mastery Impact:** Items progress along the pedagogical mastery track based on evidence.

### 2.2 Replaying a Completed Lesson
- **Condition:** The learner replays a lesson they have already completed on the **same calendar day**.
- **Reward:** `0 XP`.
- **Mastery Impact:** Items do not advance in mastery.
- **Rationale:** Prevents infinite XP farming by looping introductory content.

### 2.3 Repeated Review (Maintenance)
- **Condition:** The learner reviews mature content on a **subsequent calendar day**.
- **Reward:** A flat `5 XP` maintenance bonus for the session, regardless of length.
- **Mastery Impact:** Fulfills spaced-retrieval requirements; prevents skill decay.

### 2.4 Invalid Exercise / Duplicate Event / Offline Sync
- **Condition:** UI defect (`invalid_exercise`), accidental double-submission, or batch offline synchronization (`duplicate_event`).
- **Reward:** XP idempotency for offline synchronization: Learning events are deduplicated by their immutable `id` (UUID). Re-transmitting duplicate events awards `0 XP`.
- **Mastery Impact:** A `duplicate_event` is ignored. It is not treated as a new pedagogical event and does not alter the spaced-retrieval schedule or mastery state.

### 2.6 EventValidity handling

The canonical values and effects are:

- `valid_intro`: passive introduction/exposure may transition `not_introduced` to `introduced` and may receive the initial intro XP specified by the transition matrix. It never counts as active recall or mastery advancement.
- `valid_correct` / `valid_incorrect`: eligible learning evidence subject to session, modality, and forgetting rules.
- `invalid_exercise` / `sensor_noise` / `suspected_farming`: no mastery or scheduling change and no XP as specified by the applicable rule.
- `duplicate_event`: duplicate UUID delivery is idempotently ignored. The original event is the only event considered; duplicates cannot alter mastery, scheduling, or XP.

Duplicate delivery is determined by immutable event UUID before all downstream processing. If the UUID is already recorded, replay is ignored rather than reclassified or retried.

### 2.5 Daily Arcade Cap
- **Condition:** Learner plays the Speed Recall mini-game.
- **Reward:** XP awarded based on score, up to a strict cap.
- **Cap:** `100 XP` maximum per day from mini-games `[Provisional Hypothesis]`.

---

## 3. Multi-Signal Anti-Farming Detection

Relying on a fixed response-time threshold (like the legacy 600ms cutoff) is ableist and penalizes fluent reading. True blind-tapping is detected via a multi-signal heuristic.

### 3.1 The Heuristic
An interaction is flagged as **Blind Tapping** only when **multiple signals coincide**:

1. **Signal 1 (Implausible Speed):** Response latency is extremely low relative to the exercise type.
   - *Choice / Scramble:* `< 350ms` `[Provisional Hypothesis]`
   - *True/False / Tap:* `< 200ms` `[Provisional Hypothesis]`
2. **Signal 2 (Lack of Accuracy):** The rapid response is incorrect, or part of a streak of >= 2 consecutive rapid errors.
3. **Signal 3 (Repeated Pattern):** The learner repeatedly inputs the same sequence regardless of the prompt.

*Note: All latency thresholds are Configurable Hypotheses requiring calibration against Android device touch-sampling rates and accessibility needs.*

### 3.2 Consequence of Detection
When the multi-signal heuristic detects blind tapping:
- **XP Eligibility:** The specific question awards `0 XP`.
- **Learning Mastery:** The item is flagged as `suspected_farming_behavior`. It does **not** advance mastery, but it also **never demotes** pedagogical mastery. It is explicitly distinguished from `sensor_input_noise` (hardware failure) and valid learner slips.
- **Review Scheduling:** The item is pushed to the end of the current queue for a valid retry.
- **Daily Streak:** Streak progression is preserved (we do not break a streak for bad behavior, only for absence).

---

## 4. Accessibility and Slow Responses

A slow response must never be penalized.
- Learners who take 10 seconds or 60 seconds to answer a question due to cognitive processing, screen reader usage, or motor impairments receive full XP and full pedagogical credit for a correct answer.
- Timed challenges (e.g. Speed Recall) must offer an untimed "Practice Mode" toggle.
