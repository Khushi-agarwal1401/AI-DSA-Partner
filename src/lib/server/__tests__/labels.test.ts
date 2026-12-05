import { computeLabel } from '../labels';

describe('computeLabel', () => {
  it('returns Demonstrated Understanding when correct with no hints', () => {
    expect(
      computeLabel({ correct: true, revealed: false, hintsUsed: 0, clarificationUsed: false })
    ).toBe('Demonstrated Understanding');
  });

  it('keeps Demonstrated Understanding when only a clarification was used', () => {
    expect(
      computeLabel({ correct: true, revealed: false, hintsUsed: 0, clarificationUsed: true })
    ).toBe('Demonstrated Understanding');
  });

  it('returns Developing when correct after a hint', () => {
    expect(
      computeLabel({ correct: true, revealed: false, hintsUsed: 1, clarificationUsed: false })
    ).toBe('Developing');
  });

  it('returns Getting Started whenever the solution was revealed', () => {
    expect(
      computeLabel({ correct: false, revealed: true, hintsUsed: 2, clarificationUsed: false })
    ).toBe('Getting Started');
    expect(
      computeLabel({ correct: true, revealed: true, hintsUsed: 0, clarificationUsed: false })
    ).toBe('Getting Started');
  });
});
