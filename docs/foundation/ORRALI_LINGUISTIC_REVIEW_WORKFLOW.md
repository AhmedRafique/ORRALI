# ORRALI — Linguistic Review & Content Approval Workflow

**Document ID:** ORRALI-LING-REVIEW-002 (Revises ORRALI-LING-REVIEW-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Quality Governance Invariants

This workflow governs how educational content is authored, translated, reviewed, and signed off before entering ORRALI's production releases.

### Strict Non-Negotiable Invariants
1. **No Bulk Auto-Translation Approval:** LLM-generated or machine-translated strings must **never** be checked into production as "verified" without qualified native human review.
2. **Dual-Review Requirement:** Every learning item requires independent review by both a **Target Language Native Reviewer** and an **Instruction Language (Arabic/English) Pedagogical Reviewer**.
3. **Traceable Review Receipts:** Every reviewed unit must have a verifiable JSON sign-off receipt checked into the repository under `evidence/linguistic-reviews/`.

---

## 2. Four-Stage Content Approval Pipeline

```
+----------------------------------------------------------------------------------------------------+
|                                  FOUR-STAGE APPROVAL PIPELINE                                      |
+----------------------------------------------------------------------------------------------------+
| Stage 1: Curricular Authoring   | Draft phrase, learning objective, grammar note, distractors.     |
| Stage 2: Target Language Review | Native educator verifies naturalness, idiom, and dialect.        |
| Stage 3: Bilingual Translation  | Qualified linguist crafts Modern Standard Arabic & English gloss.|
| Stage 4: Acoustic & Phonetics   | Verify IPA transcription, liaison markers, and audio fidelity.   |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
                               +------------------------------------+
                               | FORMAL REVIEW SIGN-OFF RECEIPT     |
                               | (evidence/linguistic-reviews/*.json)|
                               +------------------------------------+
```

---

## 3. Evaluation Rubric & Scoring Gates

Every item is evaluated across four dimensions on a 1–5 Likert scale. **An item requires a score of >= 4 on all dimensions to pass:**

### Dimension 1: Grammatical & Orthographic Precision
- *Score 5:* Flawless native spelling, accurate diacritics/accents/umlauts, strict case capitalization, standard punctuation.
- *Score < 4:* Minor punctuation errors, missing diacritics, or non-standard syntax -> **REJECTED FOR REVISION**.

### Dimension 2: Pragmatic Naturalness & Dialect Consistency
- *Score 5:* Expressed exactly as an authentic native speaker would say it in the selected dialect (e.g. Standard High German, Castilian Spanish, Metropolitan French).
- *Score < 4:* Stilted, overly literal, or blending conflicting regional dialects -> **REJECTED FOR REVISION**.

### Dimension 3: Translation Fidelity & Cultural Equivalence
- *Score 5:* Modern Standard Arabic translation conveys exact pragmatic meaning and register without unnatural word-for-word calques. Difficult Arabic vowels are marked with tashkeel (تَشْكِيل) where ambiguous.
- *Score < 4:* Contains English text, generic placeholders (`المعنى: ...`), or unidiomatic calques -> **BLOCKER / REJECTED**.

### Dimension 4: Distractor & Pedagogical Scaffolding Quality
- *Score 5:* Distractor tokens are grammatically parallel, plausible, and instructive. Root popovers explain grammatical gender and conjugations clearly.
- *Score < 4:* Absurdly obvious distractors, part-of-speech mismatches, or unhelpful hints -> **REJECTED FOR REVISION**.

---

## 4. Formal Review Sign-Off Schema

Approved content units must be accompanied by a signed JSON manifest in `evidence/linguistic-reviews/<language>/<unit_id>.json`:

```json
{
  "unitId": "fr-b1-u01",
  "language": "fr",
  "reviewDate": "2026-12-20T14:30:00Z",
  "status": "APPROVED",
  "reviewers": [
    {
      "name": "Dr. Marie Laurent",
      "role": "Target Native Reviewer (French)",
      "qualification": "Certified FLE (Français Langue Étrangère) Educator",
      "score": {
        "grammar": 5,
        "naturalness": 5,
        "distractors": 4
      }
    },
    {
      "name": "Prof. Tarek El-Mansoury",
      "role": "Instruction Language Reviewer (Arabic)",
      "qualification": "Professor of Applied Linguistics & Arabic Lexicography",
      "score": {
        "translationFidelity": 5,
        "tashkeelAccuracy": 5
      }
    }
  ],
  "itemsReviewed": 10,
  "notes": "Verified all 10 greeting items; validated liaison tags and Modern Standard Arabic glosses with appropriate politeness markers."
}
```

---

## 5. Automated CI Quality Gate

The CI pipeline (`.github/workflows/build-android.yml`) executes `scripts/audit_content.ts`, which enforces:
1. `audit:content` scans for non-empty Arabic strings **and** strictly asserts that zero items contain `NEEDS_NATIVE_REVIEW`, `TODO`, `FIXME`, or `[ARABIC PENDING]`.
2. Asserts that every active unit in `src/content/beginner/` has a corresponding valid approval receipt in `evidence/linguistic-reviews/`.
3. If any item fails validation, CI halts and blocks artifact publishing.
