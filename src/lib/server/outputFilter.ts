import type { ProblemPack } from '@/lib/packs/types';

// Filter output to prevent answer leaks, prompt fragments, and API key patterns

// Only applied while the learner is still working (hints must not leak the
// reference trace or final answer).
const HINT_LEAK_PATTERNS = [
  /mid (is|equals?|=)\s*[456]/gi,
  /index\s*[5]/gi,
  /found at\s*[5]/gi,
  /low\s*=\s*[5]/gi,
  /high\s*=\s*[5]/gi,
  /final (index|answer).*[5]/gi,
  /three (mids?|middle elements?|iterations?)/gi,
  /inspected.*[3]/gi,
];

// Applied in every phase: prompt fragments and credentials must never surface.
const ALWAYS_FILTER_PATTERNS = [
  /SYSTEM:/gi,
  /USER_INPUT:/gi,
  /Concept Card:/gi,
  /State block:/gi,
  /History block:/gi,
  /misconception catalogue/gi,
  /allowed actions/gi,
  /extracted:/gi,
  /action:/gi,
  /text:/gi,
  /nextStep:/gi,
  /(api[_-]?key|secret[_-]?key|access[_-]?token)['"\s:=]+[a-zA-Z0-9_-]{20,}/gi,
  /sk-[a-zA-Z0-9]{32,}/gi,
  /gsk_[a-zA-Z0-9]{32,}/gi,
  /AIza[0-9A-Za-z_-]{35}/gi,
];

const SENSITIVE_REPLACEMENT = '[filtered]';

const ACTIVE_PHASES = ['awaiting', 'clarified', 'hint1', 'hint2'];

export function filterOutput(text: string, phase: string, pack?: ProblemPack): string {
  let filtered = text;
  const isActive = ACTIVE_PHASES.includes(phase);
  const patterns = isActive
    ? [...HINT_LEAK_PATTERNS, ...ALWAYS_FILTER_PATTERNS]
    : ALWAYS_FILTER_PATTERNS;

  for (const pattern of patterns) {
    filtered = filtered.replace(pattern, SENSITIVE_REPLACEMENT);
  }

  // Apply the active pack's own forbidden-before-reveal guards. The array
  // values themselves are public in the problem statement, so only structural
  // reveal phrases are filtered.
  if (isActive && pack) {
    for (const pattern of pack.forbiddenBeforeReveal) {
      const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
      filtered = filtered.replace(new RegExp(pattern.source, flags), SENSITIVE_REPLACEMENT);
    }
  }

  return filtered;
}
