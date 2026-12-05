import { binarySearchPack } from '../binary-search';
import { getEnabledPackIds } from '../index';

describe('binary-search ProblemPack contract', () => {
  it('verifies the reference extraction as correct', () => {
    const result = binarySearchPack.verify({
      initialLow: 0,
      initialHigh: 8,
      mids: [4, 6, 5],
      finalIndex: 5,
      inspectedCount: 3,
      updatesCorrect: true,
    });

    expect(result.correct).toBe(true);
    expect(result.essentialMissing).toBe(false);
    expect(result.missing).toEqual([]);
    expect(result.covered).toEqual(
      expect.arrayContaining([
        'initial low/high bounds',
        'mid sequence',
        'boundary updates',
        'final index',
        'inspected count',
      ])
    );
  });

  it('rejects a linear-scan answer', () => {
    const result = binarySearchPack.verify({
      mids: [],
      finalIndex: 5,
      inspectedCount: 6,
      updatesCorrect: false,
      claimsLinearScan: true,
    });

    expect(result.correct).toBe(false);
    expect(result.essentialMissing).toBe(true);
    expect(result.missing.length).toBeGreaterThan(0);
  });

  it('rejects an otherwise-correct trace that claims a linear scan', () => {
    const result = binarySearchPack.verify({
      initialLow: 0,
      initialHigh: 8,
      mids: [4, 6, 5],
      finalIndex: 5,
      inspectedCount: 3,
      updatesCorrect: true,
      claimsLinearScan: true,
    });

    expect(result.correct).toBe(false);
  });

  it('requires the initial bounds as an essential learner element', () => {
    const result = binarySearchPack.verify({
      mids: [4, 6, 5],
      finalIndex: 5,
      inspectedCount: 3,
      updatesCorrect: true,
    });

    expect(result.correct).toBe(false);
    expect(result.essentialMissing).toBe(true);
    expect(result.missing).toContain('initial low/high bounds');
  });

  it('gives every misconception a non-empty hint focus', () => {
    for (const misconception of binarySearchPack.misconceptions) {
      expect(misconception.id.length).toBeGreaterThan(0);
      expect(misconception.hintFocus.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps both hint-ladder entries free of forbidden reveal content', () => {
    for (const hint of binarySearchPack.hintLadder) {
      for (const pattern of binarySearchPack.forbiddenBeforeReveal) {
        expect(hint).not.toMatch(pattern);
      }
    }
  });

  it('uses binary-search as the judged default pack', () => {
    const previous = process.env.ENABLED_PACKS;
    delete process.env.ENABLED_PACKS;
    expect(getEnabledPackIds()).toEqual(['binary-search']);

    process.env.ENABLED_PACKS = 'binary-search';
    expect(getEnabledPackIds()).toEqual(['binary-search']);

    if (previous === undefined) delete process.env.ENABLED_PACKS;
    else process.env.ENABLED_PACKS = previous;
  });
});
