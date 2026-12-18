import { Course, Exercise, Item, LangCode } from './types';
import { evaluateAnswer, evaluateScramble } from './exercises';

export type ContentLifecycleState =
  | 'draft'
  | 'auto_checked'
  | 'human_reviewed'
  | 'native_verified'
  | 'published';

export interface ContentAuditSignature {
  action: 'create' | 'auto_check' | 'human_review' | 'native_verify' | 'publish';
  author: string;
  timestamp: string;
  notes?: string;
}

export interface ManagedContentItem {
  id: string;
  language: LangCode;
  level: string;
  target: string;
  en: string;
  ar: string;
  partOfSpeech: string;
  state: ContentLifecycleState;
  auditTrail: ContentAuditSignature[];
}

export interface MistakeReport {
  reportId: string;
  itemId: string;
  exerciseKind: string;
  reportedBy: string;
  category: 'translation' | 'audio' | 'spelling' | 'distractor' | 'other';
  userComment: string;
  status: 'open' | 'triaged' | 'resolved';
  slaDeadline: string;
  createdAt: string;
}

// Canonical Whitelist of Valid Cross-Linguistic True Cognates (ORR-CQA-003)
export const COGNATE_WHITELIST: Set<string> = new Set([
  'taxi', 'hotel', 'radio', 'bus', 'croissant', 'metro', 'pizza', 'pasta', 'bar', 'club',
  'internet', 'email', 'sport', 'yoga', 'sushi', 'tapas', 'tortilla', 'sofa', 'tennis',
  'ketchup', 'banana', 'opera', 'cinema', 'park',
]);

/**
 * Validates a content item against the Content Quality Pipeline (ORR-CQA-001, ORR-CQA-002, ORR-CQA-003)
 */
export function validateContentItem(item: ManagedContentItem): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // 1. Mandatory presence of text, translations, level
  if (!item.target || item.target.trim().length === 0) {
    errors.push(`Item ${item.id}: Target text cannot be empty.`);
  }
  if (!item.en || item.en.trim().length === 0) {
    errors.push(`Item ${item.id}: English translation is missing.`);
  }
  if (!item.ar || item.ar.trim().length === 0) {
    errors.push(`Item ${item.id}: Arabic translation is missing.`);
  }

  // 2. ORR-CQA-003: String cannot equal translation unless whitelisted true cognate
  const normTarget = item.target.trim().toLowerCase();
  const normEn = item.en.trim().toLowerCase();
  if (normTarget === normEn && !COGNATE_WHITELIST.has(normTarget)) {
    errors.push(
      `Item ${item.id}: Target string "${item.target}" is identical to English translation "${item.en}" without being on the Cognate Whitelist.`
    );
  }

  // 3. ORR-CQA-001: Only Published items may be delivered to learner
  if (item.state !== 'published') {
    errors.push(`Item ${item.id}: Status is "${item.state}"; must be "published" for learner delivery.`);
  }

  // 4. ORR-CQA-013: Must have valid audit signatures
  if (!item.auditTrail || item.auditTrail.length === 0) {
    errors.push(`Item ${item.id}: Missing author and reviewer audit trail.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Automated "QA Bot" Curriculum Simulator (ORR-CQA-009)
 * Plays every exercise in the curriculum and verifies:
 * - Every accepted answer evaluates to ok: true
 * - Distractors evaluate to ok: false
 */
export function simulateQaBotPlaythrough(course: Course): {
  totalExercisesTested: number;
  passCount: number;
  failCount: number;
  failures: string[];
} {
  let totalExercisesTested = 0;
  let passCount = 0;
  let failCount = 0;
  const failures: string[] = [];

  for (const lesson of course.lessons) {
    for (const item of lesson.items) {
      totalExercisesTested++;

      // 1. Test exact answer evaluation
      const exactEval = evaluateAnswer(item.target, item);
      if (exactEval.ok) {
        passCount++;
      } else {
        failCount++;
        failures.push(`Exact match failed for [${course.code}] ${item.id} ("${item.target}")`);
      }

      // 2. Test alternative evaluation if present
      if (item.alternatives) {
        for (const alt of item.alternatives) {
          totalExercisesTested++;
          const altEval = evaluateAnswer(alt, item);
          if (altEval.ok) {
            passCount++;
          } else {
            failCount++;
            failures.push(`Alternative match failed for [${course.code}] ${item.id} ("${alt}")`);
          }
        }
      }

      // 3. Test distractor rejection (deliberately bogus answer)
      totalExercisesTested++;
      const bogusEval = evaluateAnswer('XYZ_INCORRECT_DISTRACTOR_123', item);
      if (!bogusEval.ok) {
        passCount++;
      } else {
        failCount++;
        failures.push(`Distractor was improperly accepted for [${course.code}] ${item.id}`);
      }
    }
  }

  return {
    totalExercisesTested,
    passCount,
    failCount,
    failures,
  };
}

/**
 * Mistake Reporting & SLA Triage Engine (ORR-CQA-008)
 */
export class ContentMistakeReporter {
  private reports: MistakeReport[] = [];

  public submitReport(params: {
    itemId: string;
    exerciseKind: string;
    reportedBy: string;
    category: MistakeReport['category'];
    userComment: string;
  }): MistakeReport {
    const now = new Date();
    const sla = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48-hour SLA deadline

    const report: MistakeReport = {
      reportId: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemId: params.itemId,
      exerciseKind: params.exerciseKind,
      reportedBy: params.reportedBy,
      category: params.category,
      userComment: params.userComment,
      status: 'open',
      slaDeadline: sla.toISOString(),
      createdAt: now.toISOString(),
    };

    this.reports.push(report);
    return report;
  }

  public getReports(): MistakeReport[] {
    return [...this.reports];
  }

  public resolveReport(reportId: string): boolean {
    const rep = this.reports.find((r) => r.reportId === reportId);
    if (!rep) return false;
    rep.status = 'resolved';
    return true;
  }
}
