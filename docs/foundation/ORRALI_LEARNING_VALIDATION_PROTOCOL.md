# ORRALI — Educational Effectiveness & Learning Validation Protocol

**Document ID:** ORRALI-LEARNING-VALIDATION-002 (Revises ORRALI-LEARNING-VALIDATION-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Educational Integrity Invariants

Automated software tests (unit tests asserting that TypeScript functions return `true`, component render tests, or audio decodability checks) validate **software execution integrity**, but they **must never be presented as proof of educational effectiveness**.

### Core Pedagogical Invariants
1. **Software Verification != Learning Validation:** Passing tests in CI prove only that code executes without runtime exceptions; they do not prove that a human learner has acquired or retained language competence.
2. **Empirical Learning Evidence:** Educational claims require evidence measured from actual human learner cohorts across baseline pre-testing, immediate post-testing, delayed retrieval, and contextual transfer.
3. **Speaking Assessment Honesty:** Speech recognition transcript comparisons evaluate **Lexical Intelligibility / Transcript Agreement**, not phonemic articulatory precision or native accent quality.
4. **Construct Validity Audit:** Assessment tasks must be reviewed by qualified language educators to guarantee they measure communicative competence rather than test-taking heuristics or UI elimination cues.

---

## 2. Five-Tier Learning Validation Protocol

```
+----------------------------------------------------------------------------------------------------+
|                                 FIVE-TIER VALIDATION PROTOCOL                                      |
+----------------------------------------------------------------------------------------------------+
| Tier 1: Baseline Pre-Test        | Measure learner entry state prior to curriculum exposure.       |
| Tier 2: Post-Lesson Assessment   | Formative evaluation of immediate working memory recall.        |
| Tier 3: Delayed Recall Retest    | Re-test durable retention at 72 hours.                          |
| Tier 4: Contextual Transfer Task | Apply vocabulary & syntax rules inside completely novel context.|
| Tier 5: Productive Oral & Aural  | Auditory discrimination and spoken lexical intelligibility.     |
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
- **Metric:** Baseline accuracy score ($S_{\text{pre}} \in [0, 100]$).

### Tier 2: Immediate Post-Lesson Formative Assessment
- **Purpose:** Evaluate whether immediate scaffolding successfully established working memory encoding.
- **Protocol:** Administered at the conclusion of the unit. Evaluates recognition and production across all taught items.
- **Metric:** Immediate post-test score ($S_{\text{post}} \in [0, 100]$).

### Tier 3: Delayed Retrieval Retention Test
- **Purpose:** Differentiate fleeting short-term cramming from durable long-term synaptic retention.
- **Protocol:**
  - Spaced recall test administered after **72 hours** without intervening practice.
- **Metric:** Retention decay ratio:
  $$R_{72\text{h}} = \frac{S_{72\text{h}}}{S_{\text{post}}}$$
  *Acceptance Threshold:* Explicit cutoff thresholds will be derived statistically from the Phase 1 pilot data.

### Tier 4: Contextual Transfer Tasks (Near & Far Transfer)
- **Purpose:** Verify that the learner has internalized grammatical rules and lexical meanings rather than memorizing fixed phrase strings.
- **Protocol:**
  - *Near Transfer:* The target word is placed into a new sentence frame using other familiar vocabulary.
  - *Far Transfer:* The learner is prompted to produce a spontaneous sentence using the target rule to solve an unscripted communicative task.
- **Metric:** Transfer Competency Index:
  $$T = \frac{S_{\text{transfer}}}{S_{\text{post}}}$$
  *Acceptance Threshold:* Explicit cutoff thresholds will be derived statistically from the Phase 1 pilot data.

### Tier 5: Productive Oral & Aural Examination
- **Purpose:** Ensure passive reading/tapping ability translates into real-world auditory decoding and spoken intelligibility.
- **Protocol:**
  - Aural discrimination test against native fast speech.
  - Speech recording evaluated for spoken lexical intelligibility (target words correctly recognized by STT without error substitution).
- **Metric:** Spoken lexical intelligibility rate >= 80% with positive recognizer confidence.  
  *Note:* True phonemic articulatory precision and native accent evaluation require human phonetic review or acoustic forced-alignment models (deferred to Phase 4).

---

## 4. Phase 1 Pilot Methodology & Educational Reporting

To prevent arbitrary performance thresholds from dictating educational success without statistical justification, Phase 1 requires a formal pilot study before defining a permanent acceptance baseline.

### 4.1 Exploratory Pilot vs. Confirmatory Claims
- **Exploratory Pilot (Phase 1):** The initial pilot is an *exploratory* study. It does not establish statistically supported educational efficacy claims. Its purpose is to estimate effect sizes, variance, and baseline feasibility to inform future thresholds.
- **Confirmatory Study (Post-Phase 2):** Any public claim of educational efficacy must be backed by a confirmatory study. The sample size for a confirmatory study must be justified via a formal power analysis ($1-\beta \ge 0.80$, $\alpha = 0.05$) derived from the Phase 1 pilot variance.

### 4.2 Pilot Sample Requirements
- **Cohort Size:** A minimum target of $N=30$ learners per target language for the exploratory pilot.
- **Demographics:** Learners must self-report as absolute beginners (Pre-A1) in the target language.
- **Control Variables:** Device type, native language, and prior language learning experience must be recorded.

### 4.3 Required Assessment Instruments
For the 100-item Phase 1 beginner slice, the pilot must administer:
1. **Baseline Pre-Test:** A 20-item diagnostic administered before any lesson exposure.
2. **Immediate Post-Test:** A 20-item diagnostic administered within 10 minutes of lesson completion.
3. **Delayed Recall:** A 20-item spaced diagnostic administered 72 hours post-lesson.
4. **Transfer Assessment:** A 10-item diagnostic applying the vocabulary in novel syntactic frames.

These are the canonical exploratory-pilot counts. There is no separate baseline or assessment count in the protocol/checklist; the pilot report must name all four instruments with these counts.

### 4.4 Statistical Reporting Criteria
The pilot study must generate an `educational_pilot_report.json` containing:
- **Normalized Learning Gain ($g$):** Calculated via Hake's formula: $g = \frac{S_{\text{post}} - S_{\text{pre}}}{100 - S_{\text{pre}}}$. The report must publish the mean, median, and standard deviation of $g$ across the cohort.
- **Retention Drop-Off:** Mean difference between $S_{\text{post}}$ and $S_{\text{delayed}}$ (72h).
- **Transfer Efficacy:** Mean difference between $S_{\text{post}}$ and $S_{\text{transfer}}$.

*Curriculum Acceptance Standard:* Phase 1 establishes the baseline distributions for $g$, retention, and transfer. Explicit pass/fail cutoff thresholds will be statistically derived from this pilot data and codified in Phase 2.

---

## 5. Human Construct Validity Review Gate

Before any automated assessment task is accepted into production:
1. An independent educational reviewer audits the question to confirm:
   - Does the correct answer require linguistic understanding, or can it be guessed via distractor elimination?
   - Is the visual UI giving away gender or grammatical category through unintended color cues?
   - Does the exercise test communicative competence rather than arbitrary grammatical trivia?
2. A formal `pedagogical_validity_receipt.json` must be signed and filed in `evidence/learning-validation/`.
