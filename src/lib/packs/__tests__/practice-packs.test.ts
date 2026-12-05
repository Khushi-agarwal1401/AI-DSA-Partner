import { PRACTICE_PACKS } from '../practice-packs';
import { MORE_PRACTICE_PACKS } from '../more-practice-packs';
import { BASIC_PRACTICE_PACKS } from '../basic-practice-packs';
import { getAllPacks, getEnabledPackIds, getPackById } from '../index';

const ALL_EXTRA_PACKS = [
  ...BASIC_PRACTICE_PACKS,
  ...PRACTICE_PACKS,
  ...MORE_PRACTICE_PACKS,
];

describe('Practice ProblemPacks contract', () => {
  it('registers binary-search plus all 21 additional practice problem packs (22 total)', () => {
    expect(getAllPacks()).toHaveLength(22);
    for (const pack of ALL_EXTRA_PACKS) {
      expect(getPackById(pack.id)).toBe(pack);
    }
  });

  it('keeps binary-search as the default enabled pack when ENABLED_PACKS is unset', () => {
    const prev = process.env.ENABLED_PACKS;
    delete process.env.ENABLED_PACKS;
    expect(getEnabledPackIds()).toEqual(['binary-search']);
    process.env.ENABLED_PACKS = 'all';
    expect(getEnabledPackIds()).toHaveLength(22);
    if (prev === undefined) delete process.env.ENABLED_PACKS;
    else process.env.ENABLED_PACKS = prev;
  });

  it('gives every pack non-empty misconceptions and hint-ladder entries free of forbidden reveal regexes', () => {
    for (const pack of ALL_EXTRA_PACKS) {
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

  it('verifies reference extractions and rejects typical misconceptions for all 15 extra packs', () => {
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
      {
        id: 'two-sum-hashmap',
        valid: { indices: [0, 1], complementChecked: true, usedNestedLoops: false, mapStatesCorrect: true },
        wrong: { indices: [0, 1], complementChecked: false, usedNestedLoops: true, mapStatesCorrect: false },
      },
      {
        id: 'dfs-graph',
        valid: { visitOrder: ['A', 'B', 'D', 'C', 'E'], backtrackedToA: true, usedBfsOrder: false },
        wrong: { visitOrder: ['A', 'B', 'C', 'D', 'E'], backtrackedToA: false, usedBfsOrder: true },
      },
      {
        id: 'queue-fifo',
        valid: { dequeuedValue: 4, frontValue: 7, finalQueue: [7, 9], confusedWithStack: false },
        wrong: { dequeuedValue: 7, frontValue: 4, finalQueue: [4, 9], confusedWithStack: true },
      },
      {
        id: 'insertion-sort',
        valid: { finalArray: [2, 3, 5, 8], totalShifts: 5, stepTraceCorrect: true },
        wrong: { finalArray: [2, 3, 5, 8], totalShifts: 2, stepTraceCorrect: false },
      },
      {
        id: 'factorial-recursion',
        valid: { result: 24, callCount: 5, baseCaseIdentified: true, missingBaseCase: false },
        wrong: { result: 0, callCount: 4, baseCaseIdentified: false, missingBaseCase: true },
      },
      {
        id: 'fibonacci-dp',
        valid: { table: [0, 1, 1, 2, 3, 5], result: 5, usedBottomUp: true },
        wrong: { table: [1, 1, 2, 3, 5, 8], result: 8, usedBottomUp: false },
      },
      {
        id: 'sum-of-array',
        valid: { runningSums: [3, 8, 10, 18, 20], totalSum: 20, initializedZero: true },
        wrong: { runningSums: [3, 8, 10, 18], totalSum: 18, initializedZero: false },
      },
      {
        id: 'count-even-numbers',
        valid: { evenValues: [4, 10, 8], evenCount: 3, checkedIndicesInsteadOfValues: false },
        wrong: { evenValues: [4, 10, 8], evenCount: 2, checkedIndicesInsteadOfValues: true },
      },
      {
        id: 'check-palindrome',
        valid: { isPalindrome: true, comparisons: 3, checkedAllPairs: true, checkedEndsOnly: false },
        wrong: { isPalindrome: true, comparisons: 1, checkedAllPairs: false, checkedEndsOnly: true },
      },
      {
        id: 'find-second-largest',
        valid: { largest: 35, secondLargest: 34, shiftedOldMax: true },
        wrong: { largest: 35, secondLargest: 10, shiftedOldMax: false },
      },
      {
        id: 'check-sorted',
        valid: { isSorted: false, inversionPair: [2, 3], checkedAdjacentPairs: true },
        wrong: { isSorted: true, inversionPair: [], checkedAdjacentPairs: false },
      },
      {
        id: 'count-frequency',
        valid: { count: 3, indices: [0, 2, 4], scannedFullArray: true },
        wrong: { count: 1, indices: [0], scannedFullArray: false },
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
