import { Phase } from '@/lib/schema';
import type { ProblemPack } from '@/lib/packs/types';
import type { TurnAnalysis } from './analysis';

/**
 * Clearly labelled rule-based fallback used only when both providers fail or
 * their output cannot be validated. It still consumes the turn.
 */
export function getFallback(
  phase: Phase,
  isProviderError: boolean,
  pack: ProblemPack
): TurnAnalysis {
  const prefix = isProviderError ? '[Provider Error] [Fallback] ' : '[Fallback] ';
  const nextStep = pack.extensions[0] ?? 'Review the Concept Card and try a new trace.';
  const base = {
    extracted: {},
    misconception: 'none',
    clarifyingQuestion: null,
    evidence: '',
    nextStep,
  };

  switch (phase) {
    case 'awaiting':
      return {
        ...base,
        intent: 'help',
        hintText: `${prefix}Let's start with the first step. ${pack.hintLadder[0]}`,
      };
    case 'clarified':
      return {
        ...base,
        intent: 'help',
        hintText: `${prefix}Let's focus on the missing reasoning. ${pack.hintLadder[0]}`,
      };
    case 'hint1':
      return {
        ...base,
        intent: 'help',
        hintText: `${prefix}${pack.hintLadder[1]}`,
      };
    case 'hint2':
      return {
        ...base,
        intent: 'answer',
        hintText: `${prefix}${pack.reference.explanation}`,
        evidence: pack.reference.explanation,
      };
    case 'complete':
      return {
        ...base,
        intent: 'answer',
        hintText: `${prefix}Correct! Your mid sequence, boundary updates, final index, and inspected count match the reference.`,
        evidence: `${prefix}Your trace matches the reference solution.`,
      };
    case 'revealed':
      return {
        ...base,
        intent: 'answer',
        hintText: `${prefix}${pack.reference.explanation}`,
        evidence: pack.reference.explanation,
      };
  }
}
