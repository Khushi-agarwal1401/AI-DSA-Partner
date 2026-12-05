import type { UnderstandingLabel } from '@/lib/schema';

const STORAGE_KEY = 'ai-dsa-tutor:progress:v1';

const RANK: Record<UnderstandingLabel, number> = {
  'Getting Started': 1,
  Developing: 2,
  'Demonstrated Understanding': 3,
};

export type ProgressMap = Record<string, UnderstandingLabel>;

export function getPackProgressMap(): ProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as ProgressMap;
  } catch {
    return {};
  }
}

export function recordPackProgress(
  packId: string | null | undefined,
  level: UnderstandingLabel | null | undefined
): ProgressMap {
  if (!packId || !level || typeof window === 'undefined') {
    return getPackProgressMap();
  }

  const current = getPackProgressMap();
  const prev = current[packId];
  if (!prev || RANK[level] > RANK[prev]) {
    const updated: ProgressMap = { ...current, [packId]: level };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    return updated;
  }
  return current;
}
