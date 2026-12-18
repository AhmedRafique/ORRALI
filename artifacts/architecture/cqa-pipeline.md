# Content Quality Assurance Pipeline & Playthrough Bot

**Trace**: code `scripts/audit_content.ts`, `src/cqa.ts` · REQ-020, REQ-026

The Content Quality Assurance (CQA) Pipeline and automated Playthrough Bot govern curriculum asset integrity through a five-stage verification lifecycle, true-cognate whitelists, simulated robot playthroughs, and an authoritative ten-category release acceptance rubric.

## 5-Stage Content Verification Lifecycle

Every curriculum asset advances through sequential gates:
```
[Draft] ➔ [Auto-checked] ➔ [Human-reviewed] ➔ [Native-verified] ➔ [Published]
```
- **Draft**: Initial lesson content authoring.
- **Auto-checked**: Automated syntax, translation presence, audio asset binding, and duplicate ID validation (`scripts/audit_content.ts`).
- **Human-reviewed**: Pedagogical suitability and age-band cognitive load review.
- **Native-verified**: Linguistic fluency validation by native speakers.
- **Published**: Production deployment eligibility. Only items in `Published` state are bundled into runtime releases.

## True-Cognate Whitelist & Automated QA Bot

- **Identical Translation Filter**: Rejects target phrases identical to English translations unless explicitly whitelisted as true cognates (e.g., "taxi", "hotel").
- **Playthrough Robot Simulator (`simulateQaBotPlaythrough`)**: Automatically plays 100% of curriculum exercises, validating that every accepted answer evaluates to true and all distractors evaluate to false with zero failures.

## 10-Category Release Acceptance Rubric

Production builds require an overall score >= 9.0/10.0 with no category < 8.0/10.0 across 10 dimensions:
1. User Interface & Layout Polish
2. Content & Linguistic Correctness
3. Audio Engineering & Preemption
4. Character Animation & Viseme Sync
5. Habit Loop Engagement & Streaks
6. Pedagogical Progression
7. Mobile Performance & Frame Rates
8. Accessibility WCAG 2.2 AA
9. Onboarding Clarity
10. Child Safety & Privacy Isolation

## Interface Contract

### Key Types (`src/cqa.ts`)
```typescript
export type ContentLifecycleState =
  | 'draft' | 'auto_checked' | 'human_reviewed' | 'native_verified' | 'published';

export interface CqaAuditReport {
  totalItems: number;
  validItems: number;
  missingTranslations: string[];
  missingAudio: string[];
  cognateViolations: string[];
  isEligibleForRelease: boolean;
}
```

### Exposed APIs
- `simulateQaBotPlaythrough(courseId: string): Promise<boolean>`: Executes headless exercise simulation across all course units.
- `auditContentIntegrity(): CqaAuditReport`: Audits full item catalog for translation, audio, and cognate anomalies.
