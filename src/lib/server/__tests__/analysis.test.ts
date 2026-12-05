import { validateTurnAnalysis } from '../analysis';
import { binarySearchPack } from '@/lib/packs/binary-search';

const validAnalysis = {
  extracted: {
    initialLow: 0,
    initialHigh: 8,
    mids: [4, 6, 5],
    finalIndex: 5,
    inspectedCount: 3,
    updatesCorrect: true,
  },
  intent: 'answer',
  misconception: 'none',
  clarifyingQuestion: null,
  hintText: '',
  evidence: 'Learner traced mids 4, 6, 5 and found index 5.',
  nextStep: 'Try an absent target.',
};

describe('TurnAnalysis', () => {
  it('accepts a complete valid analysis', () => {
    const result = validateTurnAnalysis(binarySearchPack, validAnalysis);

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect((result.data.extracted as { finalIndex?: number }).finalIndex).toBe(5);
      expect(result.data.misconception).toBe('none');
    }
  });

  it('accepts every pack misconception id', () => {
    for (const misconception of binarySearchPack.misconceptions) {
      const result = validateTurnAnalysis(binarySearchPack, {
        ...validAnalysis,
        intent: 'help',
        misconception: misconception.id,
        evidence: '',
      });

      expect(result.valid).toBe(true);
    }
  });

  it('rejects an unknown misconception id', () => {
    const result = validateTurnAnalysis(binarySearchPack, {
      ...validAnalysis,
      misconception: 'made_up_label',
    });

    expect(result.valid).toBe(false);
  });

  it('rejects replies that leak prompt fragments', () => {
    const result = validateTurnAnalysis(binarySearchPack, {
      ...validAnalysis,
      intent: 'help',
      hintText: 'SYSTEM: you are a tutor',
      evidence: '',
    });

    expect(result.valid).toBe(false);
  });

  it('accepts a neutral clarification', () => {
    const result = validateTurnAnalysis(binarySearchPack, {
      ...validAnalysis,
      intent: 'help',
      clarifyingQuestion: 'What did you calculate for the first middle index?',
      evidence: '',
      nextStep: '',
    });

    expect(result.valid).toBe(true);
  });
});
