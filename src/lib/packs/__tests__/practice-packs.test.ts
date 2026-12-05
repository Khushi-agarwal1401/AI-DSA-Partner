import { PRACTICE_PACKS } from '../practice-packs';
import { getAllPacks, getEnabledPackIds, getPackById } from '../index';

describe('Practice ProblemPacks contract', () => {
  it('registers binary-search plus all 9 practice problem packs', () => {
    expect(getAllPacks()).toHaveLength(10);
    for (const pack of PRACTICE_PACKS) {
      expect(getPackById(pack.id)).toBe(pack);
    }
  });

  it('keeps binary-search as the default enabled pack when ENABLED_PACKS is unset', () => {
    const prev = process.env.ENABLED_PACKS;
    delete process.env.ENABLED_PACKS;
    expect(getEnabledPackIds()).toEqual(['binary-search']);
    process.env.ENABLED_PACKS = 'all';
    expect(getEnabledPackIds()).toHaveLength(10);
    if (prev === undefined) delete process.env.ENABLED_PACKS;
    else process.env.ENABLED_PACKS = prev;
  });

  it('gives every pack non-empty misconceptions and hint-ladder entries free of forbidden reveal regexes', () => {
    for (const pack of PRACTICE_PACKS) {
      expect(pack.misconceptions.length).toBeGreaterThan(0);
      for (const m of pack.misconceptions) {
        expect(m.id.length).toBeGreaterThan(0);
        expect(m.hintFocus.trim().length).toBeGreaterThan(0);
      }
      for (const hint of pack.hintLadder) {
        for (const forbidden of pack.forbiddenBeforeReveal) {
          expect(hint).not.toMatch(forbidden);
        }
      }
    }
  });

  it('verifies reference extractions and rejects typical misconceptions for all 9 packs', () => {
    const cases: Array<{
      id: string;
      valid: Record<string, unknown>;
      wrong: Record<string, unknown>;
    }> = [
      {
        id: 'find-maximum',
        valid: { maxValue: 9, finalIndex: 1, comparisons: 4, initializedFirst: true, assumesSorted: false },
        wrong: { maxValue: 5, finalIndex: 4, comparisons: 0, assumesSorted: true },
      },
      {
        id: 'linear-search',
        valid: { finalIndex: 3, checkedCount: 4, usedBinarySearch: false },
        wrong: { finalIndex: 4, checkedCount: 1, usedBinarySearch: true },
      },
      {
        id: 'two-pointers',
        valid: { indices: [2, 3], sumsChecked: 5, stepsTraceCorrect: true, movedWrongPointer: false },
        wrong: { indices: [2, 3], sumsChecked: 2, stepsTraceCorrect: false, movedWrongPointer: true },
      },
      {
        id: 'stack-balanced-brackets',
        valid: { firstBalanced: true, secondBalanced: false, stackTraceCorrect: true, countOnlyMisconception: false },
        wrong: { firstBalanced: true, secondBalanced: true, stackTraceCorrect: false, countOnlyMisconception: true },
      },
      {
        id: 'reverse-array',
        valid: { finalArray: [5, 4, 3, 2, 1], swaps: 2, stopsAtMiddle: true, swapsPastMiddle: false },
        wrong: { finalArray: [1, 2, 3, 4, 5], swaps: 4, stopsAtMiddle: false, swapsPastMiddle: true },
      },
      {
        id: 'sliding-window',
        valid: { windowSums: [8, 7, 9, 6], maxSum: 9, indices: [2, 4], windowCount: 4, recomputesFromScratch: false, nonConsecutive: false },
        wrong: { windowSums: [10], maxSum: 10, recomputesFromScratch: true, nonConsecutive: true },
      },
      {
        id: 'bfs',
        valid: { visitOrder: ['A', 'B', 'C', 'D', 'E'], shortestPath: ['A', 'B', 'D', 'E'], pathLength: 3, queueTraceCorrect: true, usedDfsOrder: false },
        wrong: { visitOrder: ['A', 'B', 'D', 'E', 'C'], shortestPath: ['A', 'B', 'D', 'E'], pathLength: 3, usedDfsOrder: true },
      },
      {
        id: 'bubble-sort',
        valid: { arrayAfterPass1: [1, 4, 2, 5, 8], comparisons: 4, swaps: 3, claimsFullySorted: false },
        wrong: { arrayAfterPass1: [1, 2, 4, 5, 8], comparisons: 4, swaps: 5, claimsFullySorted: true },
      },
      {
        id: 'linked-list-reversal',
        valid: { reversedOrder: ['3', '2', '1'], savedNextBeforeRewire: true, overwroteNextTooEarly: false, returnedHead: '3' },
        wrong: { reversedOrder: ['1'], savedNextBeforeRewire: false, overwroteNextTooEarly: true, returnedHead: '1' },
      },
    ];

    for (const c of cases) {
      const pack = getPackById(c.id)!;
      const ok = pack.verify(c.valid);
      expect(ok.correct).toBe(true);
      expect(ok.missing).toEqual([]);

      const bad = pack.verify(c.wrong);
      expect(bad.correct).toBe(false);
    }
  });
});
