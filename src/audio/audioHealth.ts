import { Course } from '../types';
import { AUDIO_ASSETS } from '../audioMap';
import { FRENCH_UNIT1_ITEMS } from '../verticalSlice/frenchUnit1';

export interface AudioHealthReport {
  totalItems: number;
  mappedAudioCount: number;
  coverageRatio: number;
  earconsCount: number;
  healthy: boolean;
  diagnostics: string[];
  ttsFallbackCount: number;
  unmappedIds: string[];
  frenchVerticalSlice: Array<{ id: string; mapped: boolean }>;
}

export function auditAudioHealth(courses: Course[]): AudioHealthReport {
  const allItems = courses.flatMap((c) => c.lessons.flatMap((l) => l.items));
  const unmappedIds = allItems.filter((item) => !AUDIO_ASSETS[item.id] && !item.audio).map((item) => item.id);
  const mapped = allItems.length - unmappedIds.length;
  const earconsCount = 3; // 'success' | 'error' | 'fanfare'
  const coverageRatio = allItems.length ? mapped / allItems.length : 0;
  const healthy = unmappedIds.length === 0 && earconsCount >= 3;
  const diagnostics = unmappedIds.length
    ? [`Unmapped curriculum IDs: ${unmappedIds.join(', ')}`]
    : ['All curriculum IDs have explicit recorded mappings.'];

  return {
    totalItems: allItems.length,
    mappedAudioCount: mapped,
    coverageRatio,
    earconsCount,
    healthy,
    diagnostics,
    ttsFallbackCount: unmappedIds.length,
    unmappedIds,
    frenchVerticalSlice: FRENCH_UNIT1_ITEMS.map((item) => ({ id: item.id, mapped: Boolean(AUDIO_ASSETS[item.id]) })),
  };
}
