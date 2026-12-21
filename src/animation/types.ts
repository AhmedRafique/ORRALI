export type MotionPreference = 'standard' | 'reduced';

export interface MotionConfig {
  reducedMotion: boolean;
  preference: MotionPreference;
}

export const ANIMATION_DURATIONS = {
  instant: 0,
  micro: 120,
  fast: 180,
  standard: 250,
  gentle: 360,
  celebration: 600,
} as const;

export const ANIMATION_SPRINGS = {
  snappy: { tension: 120, friction: 8 },
  gentle: { tension: 40, friction: 7 },
  bouncy: { tension: 50, friction: 4 },
} as const;

export interface MotionContextValue {
  reducedMotion: boolean;
  preference: MotionPreference;
  setPreference: (pref: MotionPreference) => Promise<void>;
  getDuration: (standardDurationMs: number) => number;
}

export function resolveAnimationDuration(baseDurationMs: number, reducedMotion = false): number {
  if (reducedMotion) return 0;
  return baseDurationMs;
}

export function resolveSpringConfig(
  type: keyof typeof ANIMATION_SPRINGS = 'snappy',
  reducedMotion = false,
): { tension: number; friction: number } {
  if (reducedMotion) {
    return { tension: 1000, friction: 100 };
  }
  return ANIMATION_SPRINGS[type] ?? ANIMATION_SPRINGS.snappy;
}
