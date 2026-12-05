import { binarySearchPack } from './binary-search';
import { PRACTICE_PACKS } from './practice-packs';
import { MORE_PRACTICE_PACKS } from './more-practice-packs';
import { BASIC_PRACTICE_PACKS } from './basic-practice-packs';
import type { ProblemPack } from './types';

const ALL_PACKS: Record<string, ProblemPack> = {
  'binary-search': binarySearchPack,
  ...Object.fromEntries(BASIC_PRACTICE_PACKS.map((pack) => [pack.id, pack])),
  ...Object.fromEntries(PRACTICE_PACKS.map((pack) => [pack.id, pack])),
  ...Object.fromEntries(MORE_PRACTICE_PACKS.map((pack) => [pack.id, pack])),
};

const DEFAULT_PACK_ID = 'binary-search';

/**
 * Reads ENABLED_PACKS at call time so tests and deployments can override it.
 * The judged deployment sets ENABLED_PACKS=binary-search.
 */
export function getEnabledPackIds(): string[] {
  const raw = process.env.ENABLED_PACKS?.trim();
  if (!raw) return [DEFAULT_PACK_ID];

  if (raw.toLowerCase() === 'all') {
    return Object.keys(ALL_PACKS);
  }

  const ids = raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  const known = ids.filter((id) => Boolean(ALL_PACKS[id]));
  return known.length > 0 ? known : [DEFAULT_PACK_ID];
}

export function getEnabledPacks(): ProblemPack[] {
  return getEnabledPackIds().map((id) => ALL_PACKS[id]);
}

export function getAllPacks(): ProblemPack[] {
  return Object.values(ALL_PACKS);
}

export function getPackById(id: string): ProblemPack | undefined {
  return ALL_PACKS[id];
}

export function getActivePack(): ProblemPack {
  return getEnabledPacks()[0];
}
