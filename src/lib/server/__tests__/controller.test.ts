import { runController } from '../controller';
import { binarySearchPack } from '@/lib/packs/binary-search';
import type { SessionState } from '@/lib/schema';
import type { TurnAnalysis } from '../analysis';

function state(overrides: Partial<SessionState> = {}): SessionState {
  return {
    sid: 'test-session',
    phase: 'awaiting',
    turn: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    pointers: { low: null, mid: null, high: null },
    foundIndex: null,
    label: null,
    exp: Math.floor(Date.now() / 1000) + 3600,
    history: [],
    ...overrides,
  };
}

function analysis(overrides: Partial<TurnAnalysis> = {}): TurnAnalysis {
  return {
    extracted: {},
    intent: 'help',
    misconception: 'none',
    clarifyingQuestion: null,
    hintText: 'A hint.',
    evidence: '',
    nextStep: '',
    ...overrides,
  };
}

const correctAnalysis: TurnAnalysis = analysis({
  intent: 'answer',
  hintText: 'Correct trace.',
  evidence: 'Correct trace.',
  extracted: {
    initialLow: 0,
    initialHigh: 8,
    mids: [4, 6, 5],
    finalIndex: 5,
    inspectedCount: 3,
    updatesCorrect: true,
  },
});

describe('runController', () => {
  it('completes with Demonstrated Understanding on a first-turn correct trace', () => {
    const result = runController(state(), correctAnalysis, null, binarySearchPack);

    expect(result.nextState.phase).toBe('complete');
    expect(result.label).toBe('Demonstrated Understanding');
    expect(result.isComplete).toBe(true);
  });

  it('allows one neutral clarification on Turn 1 only', () => {
    const first = runController(
      state(),
      analysis({ clarifyingQuestion: 'Can you explain your steps?' }),
      null,
      binarySearchPack
    );

    expect(first.nextState.phase).toBe('clarified');
    expect(first.nextState.clarificationUsed).toBe(true);

    const second = runController(
      state({ phase: 'clarified', turn: 1, clarificationUsed: true }),
      analysis({ clarifyingQuestion: 'Can you explain more?' }),
      null,
      binarySearchPack
    );

    expect(second.nextState.phase).toBe('hint1');
    expect(second.nextState.hintsUsed).toBe(1);
  });

  it('returns Developing when correct only after a hint', () => {
    const result = runController(
      state({ phase: 'hint1', turn: 1, hintsUsed: 1 }),
      correctAnalysis,
      null,
      binarySearchPack
    );

    expect(result.nextState.phase).toBe('complete');
    expect(result.label).toBe('Developing');
  });

  it('reveals on Turn 3 when the trace is still wrong', () => {
    const result = runController(
      state({ phase: 'hint1', turn: 2, hintsUsed: 1 }),
      analysis({ hintText: 'Try again.' }),
      null,
      binarySearchPack
    );

    expect(result.nextState.phase).toBe('revealed');
    expect(result.nextState.foundIndex).toBe(5);
    expect(result.label).toBe('Getting Started');
    expect(result.allowedAction).toBe('answer');
  });

  it('reveals immediately for Show Solution', () => {
    const result = runController(state(), analysis(), 'reveal', binarySearchPack);

    expect(result.nextState.phase).toBe('revealed');
    expect(result.isRevealed).toBe(true);
    expect(result.label).toBe('Getting Started');
  });
});
