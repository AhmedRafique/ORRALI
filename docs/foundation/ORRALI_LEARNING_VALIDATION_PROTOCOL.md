# ORRALI — Educational Effectiveness & Learning Validation Protocol

**Document ID:** ORRALI-LEARNING-VALIDATION-001  
**Baseline Target:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Pedagogical Validation Standard

---

## 1. Educational Integrity Invariants

Automated software tests (e.g. unit tests asserting that TypeScript functions return `true`, component render checks, or audio header verifications) validate **software execution integrity**, but they **must never be presented as proof of educational effectiveness**.

### Core Pedagogical Invariants
1. **Separation of Software Verification from Learning Validation:** Code passing in CI does not prove that a human learner has acquired or retained language ability.
2. **Empirical Learning Evidence:** Educational claims require evidence measured from actual human learner cohorts across baseline pre-testing, immediate post-testing, delayed retrieval, and contextual transfer.
3. **Construct Validity Audit:** Assessment tasks must be reviewed by qualified language educators to guarantee they measure communicative competence rather than test-taking heuristics or UI visual elimination tricks.

---

## 2. Five-Tier Learning Validation Protocol

```
+----------------------------------------------------------------------------------------------------+
|                                 FIVE-TIER VALIDATION PROTOCOL                                      |
+----------------------------------------------------------------------------------------------------+
| Tier 1: Baseline Pre-Test        | Measure learner entry state prior to curriculum exposure.       |
| Tier 2: Post-Lesson Assessment   | Formative evaluation of immediate working memory recall.        |
| Tier 3: Delayed Recall Retest    | Re-test durable retention at +48 hours and +7 days.             |
| Tier 4: Contextual Transfer Task | Apply vocabulary & syntax rules inside completely novel context.|
| Tier 5: Productive Oral & Aural  | Authentic auditory discrimination and spoken pronunciation task.|
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
                               +------------------------------------+
                               | HUMAN PEDAGOGICAL VALIDITY AUDIT   |
                               | (Educational sign-off on construct)|
                               +------------------------------------+
```

---

## 3. Detailed Protocol Specifications

### Tier 1: Diagnostic Baseline Pre-Test
- **Purpose:** Establish learner's prior knowledge before introducing a unit.
- **Protocol:** Learner takes a 10-item diagnostic covering vocabulary and grammatical targets of the upcoming unit.
- **Metric:** Baseline accuracy score ($S_{	ext{pre}} \in [0, 100]$).

### Tier 2: Immediate Post-Lesson Formative Assessment
- **Purpose:** Evaluate whether immediate scaffolding successfully established working memory encoding.
- **Protocol:** Administered at the conclusion of the unit. Evaluates recognition and production across all taught items.
- **Metric:** Immediate post-test score ($S_{	ext{post}} \in [0, 100]$).

### Tier 3: Delayed Retrieval Retention Test
- **Purpose:** Differentiate fleeting short-term cramming from durable long-term synaptic retention.
- **Protocol:**
  - *Checkpoint A:* Spaced recall test administered after **48 hours** without intervening practice.
  - *Checkpoint B:* Spaced recall test administered after **7 days**.
- **Metric:** Retention decay ratio:
  $$R_{7	ext{d}} = \frac{S_{7	ext{d}}}{S_{	ext{post}}}$$
  *Acceptance Threshold:* $R_{7	ext{d}} \ge 0.75$ (at least 75% retention after 7 days).

### Tier 4: Contextual Transfer Tasks (Near & Far Transfer)
- **Purpose:** Verify that the learner has internalized grammatical rules and lexical meanings rather than memorizing fixed phrase strings.
- **Protocol:**
  - *Near Transfer:* The target word is placed into a new sentence frame using other familiar vocabulary.
  - *Far Transfer:* The learner is prompted to produce a spontaneous sentence using the target rule to solve an unscripted communicative task.
- **Metric:** Transfer Competency Index:
  $$T = \frac{S_{	ext{transfer}}}{S_{	ext{post}}}$$
  *Acceptance Threshold:* $T \ge 0.70$.

### Tier 5: Productive Aural & Oral Examination
- **Purpose:** Ensure passive reading/tapping ability translates into real-world auditory decoding and oral intelligibility.
- **Protocol:**
  - Aural discrimination test against native fast speech.
  - Speech recording evaluated for phonemic intelligibility and correct word stress.
- **Metric:** Oral intelligibility pass rate (minimum 80% phonemic accuracy).

---

## 4. Normalized Learning Gain Calculation

Educational efficacy across learner cohorts is evaluated using Hake's normalized learning gain formula:

$$g = \frac{S_{	ext{post}} - S_{	ext{pre}}}{100 - S_{	ext{pre}}}$$

- **High Gain:** $g \ge 0.70$
- **Medium Gain:** $0.30 \le g < 0.70$
- **Low Gain (Unsatisfactory):** $g < 0.30$

*Curriculum Acceptance Standard:* Any unit demonstrating an average normalized gain of $g < 0.40$ across a pilot cohort of 20 learners must be halted and redesigned.

---

## 5. Human Construct Validity Review Gate

Before any automated assessment task is accepted into production:
1. An independent educational reviewer audits the question to confirm:
   - Does the correct answer require linguistic understanding, or can it be guessed via distractor elimination?
   - Is the visual UI giving away gender or grammatical category through unintended color cues?
   - Does the exercise test communicative competence rather than arbitrary grammatical trivia?
2. A formal `pedagogical_validity_receipt.json` must be signed and filed in `evidence/learning-validation/`.
