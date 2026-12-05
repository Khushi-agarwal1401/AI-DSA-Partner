import { SessionState, UnderstandingLabel, ChatResponse } from '@/lib/schema';
import type { ProblemPack } from '@/lib/packs/types';
import type { TurnAnalysis } from './analysis';
import { computeLabel } from './labels';

export type ControllerResult = {
  nextState: Partial<SessionState>;
  allowedAction: ChatResponse['tutor']['action'];
  isComplete: boolean;
  isRevealed: boolean;
  label: UnderstandingLabel | null;
};

function referenceIndex(pack: ProblemPack): number | null {
  const index = pack.reference.finalResult.index;
  return typeof index === 'number' ? index : null;
}

function completeResult(
  pack: ProblemPack,
  turn: number,
  hintsUsed: number,
  clarificationUsed: boolean
): ControllerResult {
  const label = computeLabel({
    correct: true,
    revealed: false,
    hintsUsed,
    clarificationUsed,
  });
  return {
    nextState: { phase: 'complete', turn, foundIndex: referenceIndex(pack), label },
    allowedAction: 'summary',
    isComplete: true,
    isRevealed: false,
    label,
  };
}

function revealResult(pack: ProblemPack, turn: number): ControllerResult {
  return {
    nextState: { phase: 'revealed', turn, foundIndex: referenceIndex(pack), label: 'Getting Started' },
    allowedAction: 'answer',
    isComplete: false,
    isRevealed: true,
    label: 'Getting Started',
  };
}

function hasNeutralClarification(analysis: TurnAnalysis): boolean {
  return (
    typeof analysis.clarifyingQuestion === 'string' &&
    analysis.clarifyingQuestion.trim().length > 0
  );
}

export function runController(
  currentState: SessionState,
  analysis: TurnAnalysis,
  ruleHit: string | null,
  pack: ProblemPack
): ControllerResult {
  const { phase, turn, hintsUsed, clarificationUsed } = currentState;
  const newTurn = turn + 1;

  // Rule hits are deterministic and never call the model.
  if (ruleHit) {
    if (ruleHit === 'reveal') {
      return revealResult(pack, newTurn);
    }

    // Empty, off-topic, injection: consume a turn. On Turn 3 the run ends in
    // the reference reveal, because the final attempt concluded without a
    // correct trace.
    if (newTurn >= 3) {
      return revealResult(pack, newTurn);
    }

    return {
      nextState: { phase, turn: newTurn, foundIndex: null, label: null },
      allowedAction: 'reject',
      isComplete: false,
      isRevealed: false,
      label: null,
    };
  }

  const verification = pack.verify(analysis.extracted);
  const isCorrect = verification.correct;

  // Defensive cap; the FSM should already ensure turn <= 3.
  if (newTurn > 3) {
    return revealResult(pack, 3);
  }

  switch (phase) {
    case 'awaiting': {
      if (isCorrect) {
        return completeResult(pack, newTurn, hintsUsed, clarificationUsed);
      }

      // A neutral clarification is allowed only on Turn 1 and only when the
      // pack says essential information is missing.
      if (hasNeutralClarification(analysis) && !clarificationUsed && verification.essentialMissing) {
        return {
          nextState: { phase: 'clarified', turn: newTurn, clarificationUsed: true },
          allowedAction: 'clarify',
          isComplete: false,
          isRevealed: false,
          label: null,
        };
      }

      return {
        nextState: { phase: 'hint1', turn: newTurn, hintsUsed: 1 },
        allowedAction: 'hint',
        isComplete: false,
        isRevealed: false,
        label: null,
      };
    }

    case 'clarified': {
      if (isCorrect) {
        return completeResult(pack, newTurn, hintsUsed, clarificationUsed);
      }

      // If a clarification was used, only Hint 1 may be given during the run.
      if (newTurn >= 3) {
        return revealResult(pack, newTurn);
      }

      return {
        nextState: { phase: 'hint1', turn: newTurn, hintsUsed: 1 },
        allowedAction: 'hint',
        isComplete: false,
        isRevealed: false,
        label: null,
      };
    }

    case 'hint1': {
      if (isCorrect) {
        return completeResult(pack, newTurn, hintsUsed, clarificationUsed);
      }

      if (newTurn >= 3) {
        return revealResult(pack, newTurn);
      }

      return {
        nextState: { phase: 'hint2', turn: newTurn, hintsUsed: 2 },
        allowedAction: 'hint',
        isComplete: false,
        isRevealed: false,
        label: null,
      };
    }

    case 'hint2': {
      if (isCorrect) {
        return completeResult(pack, newTurn, hintsUsed, clarificationUsed);
      }

      // Turn 3 and still not correct: reveal the worked solution.
      return revealResult(pack, newTurn);
    }

    case 'complete':
    case 'revealed':
      return {
        nextState: {},
        allowedAction: 'reject',
        isComplete: phase === 'complete',
        isRevealed: phase === 'revealed',
        label: currentState.label,
      };

    default:
      return revealResult(pack, 3);
  }
}
