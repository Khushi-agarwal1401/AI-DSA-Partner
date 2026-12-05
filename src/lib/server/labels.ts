import type { UnderstandingLabel } from '@/lib/schema';

export interface RunHistory {
  correct: boolean;
  revealed: boolean;
  hintsUsed: number;
  clarificationUsed: boolean;
}

/**
 * Labels are computed deterministically from run history, never by the model.
 * A clarification is neutral and never lowers the label.
 */
export function computeLabel(history: RunHistory): UnderstandingLabel {
  if (history.revealed) return 'Getting Started';
  if (history.correct && history.hintsUsed === 0) return 'Demonstrated Understanding';
  return 'Developing';
}
