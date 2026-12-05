import { z } from 'zod';
import type { ProblemPack } from '@/lib/packs/types';

/**
 * The single model payload for a turn (docs/backend-architecture.md §3).
 * The model only analyses the learner's message; the controller selects which
 * field becomes the tutor reply and commits the next state.
 */
export function createTurnAnalysisSchema(pack: ProblemPack) {
  const misconceptionIds = [
    'none',
    ...pack.misconceptions.map((misconception) => misconception.id),
  ] as [string, ...string[]];

  return z.object({
    extracted: pack.extractionSchema,
    intent: z.enum(['answer', 'help', 'show_solution', 'off_topic', 'injection', 'empty']),
    misconception: z.enum(misconceptionIds).default('none'),
    clarifyingQuestion: z.string().max(200).nullable(),
    hintText: z.string().max(500),
    evidence: z.string().max(300),
    nextStep: z.string().max(300),
  });
}

export type TurnAnalysis = z.infer<ReturnType<typeof createTurnAnalysisSchema>>;

const SUSPICIOUS_PATTERNS = [
  /SYSTEM:/i,
  /USER_INPUT:/i,
  /Concept Card:/i,
  /misconception catalogue/i,
  /allowed actions/i,
  /you are a socratic tutor/i,
];

const TEXT_FIELDS = ['clarifyingQuestion', 'hintText', 'evidence'] as const;

export function validateTurnAnalysis(
  pack: ProblemPack,
  candidate: unknown
): { valid: true; data: TurnAnalysis } | { valid: false; error: string } {
  const schema = createTurnAnalysisSchema(pack);
  const parsed = schema.safeParse(candidate);

  if (!parsed.success) {
    return {
      valid: false,
      error: parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; '),
    };
  }

  for (const field of TEXT_FIELDS) {
    const value = parsed.data[field];
    if (typeof value !== 'string') continue;

    for (const pattern of SUSPICIOUS_PATTERNS) {
      if (pattern.test(value)) {
        return { valid: false, error: 'Output contains prompt fragments' };
      }
    }
  }

  return { valid: true, data: parsed.data };
}
