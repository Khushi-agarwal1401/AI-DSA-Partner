import { z } from 'zod';
import type { ProblemPack, VerifyResult } from './types';

const ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;
const TARGET = 31;
const REFERENCE_MIDS = [4, 6, 5];
const REFERENCE_FINAL_INDEX = 5;
const REFERENCE_INSPECTED_COUNT = 3;

export const BinarySearchExtraction = z.object({
  initialLow: z.number().int().nullable().optional(),
  initialHigh: z.number().int().nullable().optional(),
  mids: z.array(z.number().int()).optional(),
  steps: z
    .array(
      z.object({
        mid: z.number().int(),
        value: z.number().int().nullable().optional(),
        decision: z.string().optional(),
        update: z.string().optional(),
      })
    )
    .optional(),
  finalIndex: z.number().int().nullable().optional(),
  inspectedCount: z.number().int().nullable().optional(),
  updatesCorrect: z.boolean().optional(),
  claimsLinearScan: z.boolean().optional(),
});

export type BinarySearchExtraction = z.infer<typeof BinarySearchExtraction>;

function sameSequence(actual: number[], expected: number[]): boolean {
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
}

function verify(extracted: unknown): VerifyResult {
  const parsed = BinarySearchExtraction.safeParse(extracted ?? {});
  if (!parsed.success) {
    return {
      correct: false,
      covered: [],
      missing: ['valid extraction fields'],
      essentialMissing: true,
    };
  }

  const data = parsed.data;
  const mids = data.mids ?? data.steps?.map((step) => step.mid) ?? [];
  const covered: string[] = [];
  const missing: string[] = [];

  if (data.initialLow === 0 && data.initialHigh === 8) {
    covered.push('initial low/high bounds');
  } else {
    missing.push('initial low/high bounds');
  }

  if (sameSequence(mids, REFERENCE_MIDS)) {
    covered.push('mid sequence');
  } else {
    missing.push('full mid sequence 4, 6, 5');
  }

  if (data.updatesCorrect === true) {
    covered.push('boundary updates');
  } else {
    missing.push('correct low/high updates');
  }

  if (data.finalIndex === REFERENCE_FINAL_INDEX) {
    covered.push('final index');
  } else {
    missing.push('final index 5');
  }

  if (data.inspectedCount === REFERENCE_INSPECTED_COUNT) {
    covered.push('inspected count');
  } else {
    missing.push('inspected count 3');
  }

  const boundsCorrect = data.initialLow === 0 && data.initialHigh === 8;
  const criticalCorrect =
    boundsCorrect &&
    sameSequence(mids, REFERENCE_MIDS) &&
    data.updatesCorrect === true &&
    data.finalIndex === REFERENCE_FINAL_INDEX &&
    data.inspectedCount === REFERENCE_INSPECTED_COUNT &&
    data.claimsLinearScan !== true;

  return {
    correct: criticalCorrect,
    covered,
    missing,
    essentialMissing:
      data.initialLow == null ||
      data.initialHigh == null ||
      mids.length === 0 ||
      data.finalIndex == null ||
      data.inspectedCount == null,
  };
}

export const binarySearchPack: ProblemPack = {
  id: 'binary-search',
  title: 'Binary Search',
  conceptCard: {
    objective: 'Understand and trace binary search on a sorted array.',
    notes: [
      'Array: [3, 8, 12, 17, 23, 31, 38, 42, 56] (sorted, distinct values, zero-based indexing).',
      'Target: 31.',
      'Formula: mid = floor((low + high) / 2).',
      'If Array[mid] < target, set low = mid + 1. If Array[mid] > target, set high = mid - 1. Repeat while low <= high.',
      'Stop when Array[mid] == target, or when low > high (target absent).',
      'Complexity: O(log n) time and O(1) space.',
    ],
    importantPoints: [
      'Sorted order is a prerequisite: it lets us discard half the range.',
      'Each comparison removes the half that cannot contain the target.',
      'The middle index is recalculated from the current low and high every iteration.',
      'Do not confuse the target value (31) with its index (5).',
    ],
  },
  problem: {
    input: { array: [...ARRAY], target: TARGET },
    display: 'Sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56], target 31.',
    task: 'Explain the complete binary-search trace in your own words.',
    requiredElements: [
      'Initial low and high bounds',
      'Each mid index, its array value, and the comparison',
      'How low or high changes after each comparison',
      'Final index where the target is found',
      'Number of middle elements inspected',
    ],
  },
  reference: {
    steps: [
      { iteration: 1, low: 0, high: 8, mid: 4, value: 23, decision: '31 > 23, so low = 5' },
      { iteration: 2, low: 5, high: 8, mid: 6, value: 38, decision: '31 < 38, so high = 5' },
      { iteration: 3, low: 5, high: 5, mid: 5, value: 31, decision: 'Target found at index 5' },
    ],
    finalResult: {
      index: REFERENCE_FINAL_INDEX,
      mids: REFERENCE_MIDS,
      inspectedCount: REFERENCE_INSPECTED_COUNT,
      updates: { low: 5, high: 5 },
    },
    explanation:
      'Iteration 1: low=0, high=8, mid=4, value=23 → low=5. Iteration 2: low=5, high=8, mid=6, value=38 → high=5. Iteration 3: low=5, high=5, mid=5, value=31 → found at index 5. Three middle elements inspected.',
  },
  checkpoints: [
    'Why the input must be sorted',
    'How the middle index is calculated',
    'Why half the range can be discarded',
    'How low and high are updated',
    'Why the algorithm stops when the target is found or the range becomes invalid',
  ],
  extractionSchema: BinarySearchExtraction,
  verify,
  hintLadder: [
    'With low = 0 and high = 8, calculate mid = floor((low + high) / 2). What value is at that index, and how does it compare with 31?',
    'After the first comparison, which half can be discarded? Update low or high, then calculate the next mid from the new bounds.',
  ],
  keywords: [
    'binary search',
    'mid',
    'low',
    'high',
    'index',
    'array',
    'target',
    'search',
    'sorted',
    'iteration',
    'element',
    'compare',
    'update',
    'floor',
    'divide',
    'half',
    'range',
    'found',
    'not found',
    'trace',
    'low=',
    'high=',
    'mid=',
    'low =',
    'high =',
    'mid =',
  ],
  misconceptions: [
    {
      id: 'linear_scan',
      description: 'Checks elements one by one instead of halving the range.',
      hintFocus: 'Compute the first mid and compare its value with the target instead of scanning.',
    },
    {
      id: 'mid_calc',
      description: 'Calculates the middle index incorrectly.',
      hintFocus: 'Recompute mid with low = 0 and high = 8 using floor((low + high) / 2).',
    },
    {
      id: 'comparison',
      description: 'Moves in the wrong direction after comparing the middle value.',
      hintFocus: 'Compare the middle value with 31 before deciding which half to discard.',
    },
    {
      id: 'boundary_update',
      description: 'Updates low or high incorrectly.',
      hintFocus: 'Which index is already ruled out, and should low become mid + 1 or high become mid - 1?',
    },
    {
      id: 'incomplete_trace',
      description: 'Stops after the first mid or skips iterations.',
      hintFocus: 'What are low and high now, and what is the next mid?',
    },
    {
      id: 'output_id',
      description: 'Reports the target value instead of its index.',
      hintFocus: 'What does the question ask for: the value 31 or its index?',
    },
  ],
  forbiddenBeforeReveal: [
    /index\s*5/i,
    /mid\s*=\s*5/i,
    /found at\s*(index\s*)?5/i,
    /\[?\s*4\s*,\s*6\s*,\s*5\s*\]?/i,
    /three (mids?|middle elements?|iterations?)/i,
  ],
  extensions: [
    'Try tracing target 25 (absent) in the same array and explain where the search stops.',
    'Explain why binary search requires a sorted array.',
  ],
  visualizer: 'none',
};
