import { Progress, LangCode } from './types';

export type AgeBand = 'little' | 'kids' | 'teens' | 'adults';

export interface QuietHoursConfig {
  enabled: boolean;
  startHour: number; // e.g. 20 (8 PM)
  endHour: number;   // e.g. 8 (8 AM)
}

export interface LearnerProfile {
  id: string;
  name: string;
  ageBand: AgeBand;
  birthYear: number;
  targetLang: LangCode;
  uiLang: 'en' | 'ar';
  dailyLimitMinutes: number;
  quietHours: QuietHoursConfig;
  parentConsentVerified: boolean;
  consentTimestamp?: string;
  createdAt: string;
}

export interface ParentGateChallenge {
  challengeId: string;
  prompt: string;
  expectedAnswer: number;
  expiresAt: number;
}

export interface StudentRosterEntry {
  studentName: string;
  profileId: string;
  currentLevel: string;
  completedUnitsCount: number;
  totalXp: number;
  averageAccuracyPercent: number;
  lastActiveDate: string;
}

const MAX_PROFILES_PER_DEVICE = 6; // ORR-ONB-012

export class MultiProfileRegistry {
  private profiles: Map<string, LearnerProfile> = new Map();
  private activeProfileId: string | null = null;

  public getProfilesCount(): number {
    return this.profiles.size;
  }

  public listProfiles(): LearnerProfile[] {
    return Array.from(this.profiles.values());
  }

  public getActiveProfile(): LearnerProfile | null {
    if (!this.activeProfileId) return null;
    return this.profiles.get(this.activeProfileId) ?? null;
  }

  public addProfile(profile: LearnerProfile): { success: boolean; error?: string } {
    if (this.profiles.size >= MAX_PROFILES_PER_DEVICE) {
      return {
        success: false,
        error: `Maximum profile limit reached (${MAX_PROFILES_PER_DEVICE} profiles). Delete an existing profile to add a new one.`,
      };
    }

    this.profiles.set(profile.id, profile);
    if (!this.activeProfileId) {
      this.activeProfileId = profile.id;
    }
    return { success: true };
  }

  public switchProfile(profileId: string): boolean {
    if (!this.profiles.has(profileId)) return false;
    this.activeProfileId = profileId;
    return true;
  }

  public deleteProfile(profileId: string): boolean {
    const deleted = this.profiles.delete(profileId);
    if (this.activeProfileId === profileId) {
      const remaining = Array.from(this.profiles.keys());
      this.activeProfileId = remaining.length > 0 ? remaining[0] : null;
    }
    return deleted;
  }

  public updateConsent(profileId: string, consentVerified: boolean): boolean {
    const profile = this.profiles.get(profileId);
    if (!profile) return false;

    profile.parentConsentVerified = consentVerified;
    profile.consentTimestamp = consentVerified ? new Date().toISOString() : undefined;
    return true;
  }
}

/**
 * Generates an arithmetic verification challenge for the Parent Gate (ORR-ONB-006, ORR-MON-002)
 */
export function generateParentGateChallenge(): ParentGateChallenge {
  const a = Math.floor(Math.random() * 8) + 3; // 3 - 10
  const b = Math.floor(Math.random() * 8) + 4; // 4 - 11
  const expectedAnswer = a * b;

  return {
    challengeId: `gate_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    prompt: `Adult verification: What is ${a} × ${b}?`,
    expectedAnswer,
    expiresAt: Date.now() + 120000, // 2 minutes
  };
}

/**
 * Verifies parent gate answer
 */
export function verifyParentGateChallenge(
  challenge: ParentGateChallenge,
  userAnswer: number | string
): boolean {
  if (Date.now() > challenge.expiresAt) return false;
  const parsed = typeof userAnswer === 'string' ? parseInt(userAnswer.trim(), 10) : userAnswer;
  return parsed === challenge.expectedAnswer;
}

/**
 * Evaluates whether current time is within parental quiet hours (ORR-ONB-016, ORR-PAR-003)
 */
export function isWithinQuietHours(hour: number, config: QuietHoursConfig): boolean {
  if (!config.enabled) return false;

  const { startHour, endHour } = config;

  if (startHour > endHour) {
    // Overnight quiet hours e.g. 20 (8 PM) to 8 (8 AM)
    return hour >= startHour || hour < endHour;
  } else {
    return hour >= startHour && hour < endHour;
  }
}

/**
 * Checks whether learner has reached their daily screen time limit (ORR-PAR-003)
 */
export function isDailyTimeLimitReached(timeSpentMinutes: number, dailyLimitMinutes: number): boolean {
  if (dailyLimitMinutes <= 0) return false; // 0 = unlimited
  return timeSpentMinutes >= dailyLimitMinutes;
}

/**
 * Exports student roster progress into teacher CSV format (ORR-PAR-004)
 */
export function exportTeacherRosterCsv(roster: StudentRosterEntry[]): string {
  const headers = ['Student Name', 'Profile ID', 'Current Level', 'Completed Units', 'Total XP', 'Average Accuracy (%)', 'Last Active'];
  const rows = roster.map((s) => [
    `"${s.studentName.replace(/"/g, '""')}"`,
    s.profileId,
    s.currentLevel,
    s.completedUnitsCount,
    s.totalXp,
    `${s.averageAccuracyPercent}%`,
    s.lastActiveDate,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

/**
 * Formats full GDPR/COPPA data export package for a child profile (ORR-PAR-007, ORR-DAT-009)
 */
export function exportChildProfileDataPackage(profile: LearnerProfile, progress: Progress): string {
  return JSON.stringify(
    {
      exportTimestamp: new Date().toISOString(),
      complianceStandard: 'GDPR / COPPA / Law 151 of 2020',
      profile: {
        id: profile.id,
        name: profile.name,
        ageBand: profile.ageBand,
        birthYear: profile.birthYear,
        parentConsentVerified: profile.parentConsentVerified,
        consentTimestamp: profile.consentTimestamp,
      },
      learningData: {
        xp: progress.xp,
        streak: progress.streak,
        completedUnits: Object.keys(progress.completed || {}),
        cardsCount: Object.keys(progress.cards || {}).length,
      },
    },
    null,
    2
  );
}
