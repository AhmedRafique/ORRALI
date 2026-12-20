# ORRALI — Documentation Source of Truth & Hierarchy

**Document ID:** ORRALI-DOC-TRUTH-001  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Documentation Hierarchy

To eliminate contradictions and ensure a single source of truth, ORRALI documentation strictly follows this hierarchy (1 = highest authority):

1. **Product Vision and Master Plan** (`ORRALI_PRODUCT_VISION_AND_MASTER_PLAN.md`)
2. **Current Phase Roadmap** (`docs/foundation/ORRALI_PHASE_ROADMAP.md`)
3. **Phase 1 Specification** (`docs/foundation/ORRALI_PHASE_1_SPECIFICATION.md`)
4. **Supporting Technical Contracts** (e.g., Mastery Transition Table, Curriculum Spec)
5. **Audit and Evidence Records** (e.g., Final Documentation Audit, Evidence Index)
6. **Historical Release Documentation** (Root `README.md`, Root `ROADMAP.md`, `RELEASE_NOTES.md` — these are preserved for historical context but are superseded by the Phase 0 foundation documents).

---

## 2. Version Truth Matrix

This matrix establishes the definitive version state of the repository. Never modify active version configuration until Phase 1 implementation is explicitly approved.

| Item | Required Truth |
| :--- | :--- |
| **Current Package Version** | `10.1.6` (Active in `package.json`) |
| **Current Expo Version** | `10.1.6` (Active in `app.json`) |
| **Current Android versionCode** | `33` (Active in `app.json`) |
| **Proposed Clean Baseline** | `0.0.1` |
| **Proposed Next Android versionCode**| `34` (Subject to Google Play Console track verification) |
| **Approval Status** | Awaiting explicit Product Owner approval |

---

## 3. Status Terminology

All ORRALI foundation documents adhere to the following strict status vocabulary:

- **Implemented:** Verified as functioning in the active application code or test suite.
- **Partial:** Some functionality exists, but acceptance criteria are incomplete or disconnected from the UI.
- **Broken:** A verified defect or misleading implementation.
- **Missing:** No implementation exists in the codebase.
- **Unverified:** Insufficient empirical evidence exists to verify the claim.
- **Proposed:** Documented and specified, but not yet approved for implementation.
- **Approved:** Explicitly approved by the Product Owner for immediate execution.
- **Rejected:** Explicitly rejected by the Product Owner or architecture review.

*Note: The existence of a document does not prove implementation. A passing CI run does not prove educational effectiveness or real-device usability.*
