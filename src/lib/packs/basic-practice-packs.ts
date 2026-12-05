import { z } from 'zod';
import type { ProblemPack, VerifyResult } from './types';

function sameNumbers(actual: number[] | undefined, expected: number[]): boolean {
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((v, i) => v === expected[i])
  );
}

function buildResult(
  covered: string[],
  missing: string[],
  essentialMissing: boolean
): VerifyResult {
  return {
    correct: missing.length === 0,
    covered,
    missing,
    essentialMissing,
  };
}

// 16. Sum of Array Elements
const SumArrayExtraction = z.object({
  runningSums: z.array(z.number()).optional(),
  totalSum: z.number().nullable().optional(),
  initializedZero: z.boolean().optional(),
});

export const sumOfArrayPack: ProblemPack = {
  id: 'sum-of-array',
  title: 'Sum of Array',
  conceptCard: {
    objective: 'Compute the total sum of an array using an accumulator initialized to 0.',
    notes: [
      'Initialize accumulator sum = 0 before the loop.',
      'For each index i from 0 to n - 1: sum = sum + arr[i].',
      'Return sum after visiting every element.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Never reset sum = 0 inside the loop, or only the last element remains.',
      'Include every index from 0 through n - 1.',
    ],
  },
  problem: {
    input: { array: [3, 5, 2, 8, 2] },
    display: 'Array [3, 5, 2, 8, 2].',
    task: 'Trace the running sum step by step and give the final total.',
    requiredElements: [
      'Initial accumulator value (sum = 0)',
      'Running sum after each element',
      'Final total sum',
    ],
  },
  reference: {
    steps: [
      { index: 0, value: 3, runningSum: 3 },
      { index: 1, value: 5, runningSum: 8 },
      { index: 2, value: 2, runningSum: 10 },
      { index: 3, value: 8, runningSum: 18 },
      { index: 4, value: 2, runningSum: 20 },
    ],
    finalResult: { totalSum: 20, additions: 5 },
    explanation:
      'Start sum=0. 0+3=3, 3+5=8, 8+2=10, 10+8=18, 18+2=20. Final sum: 20 (5 additions).',
  },
  checkpoints: [
    'Initialize sum = 0 before looping',
    'Add every element from index 0 to 4',
    'Reach final total 20',
  ],
  extractionSchema: SumArrayExtraction,
  extractionSpec:
    '{ "runningSums": [number], "totalSum": number | null, "initializedZero": boolean }',
  verify(extracted) {
    const parsed = SumArrayExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid running sum trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.totalSum === 20) covered.push('final sum 20');
    else missing.push('final sum (20)');
    if (sameNumbers(d.runningSums, [3, 8, 10, 18, 20])) covered.push('running sum trace');
    else missing.push('running sum at each step');
    if (d.initializedZero === true) covered.push('accumulator initialized to 0');
    else missing.push('initial accumulator sum = 0');
    return buildResult(covered, missing, d.totalSum == null || !d.runningSums);
  },
  hintLadder: [
    'Start with sum = 0 before the loop. Add the first two elements (index 0 and index 1): what is your running sum so far?',
    'Continue adding indices 2, 3, and 4 one by one and list each running sum up to the final total.',
  ],
  keywords: ['sum', 'total', 'add', 'running', 'accumulator', '3', '5', '2', '8', 'array'],
  misconceptions: [
    {
      id: 'resets_or_misses_element',
      description: 'Misses an element or forgets to initialize the accumulator to 0.',
      hintFocus: 'Start sum = 0 once before the loop and make sure all 5 indices (0..4) are added.',
    },
  ],
  forbiddenBeforeReveal: [/Final sum:\s*20/i, /18\+2=20/i],
  extensions: ['How would you compute the average of [3, 5, 2, 8, 2] once you have the sum?'],
  visualizer: 'none',
};

// 17. Count Even Numbers
const CountEvenExtraction = z.object({
  evenValues: z.array(z.number().int()).optional(),
  evenCount: z.number().int().nullable().optional(),
  checkedIndicesInsteadOfValues: z.boolean().optional(),
});

export const countEvenNumbersPack: ProblemPack = {
  id: 'count-even-numbers',
  title: 'Count Even Numbers',
  conceptCard: {
    objective: 'Count how many values in an array are divisible by 2 using the modulo operator.',
    notes: [
      'Initialize count = 0.',
      'For each element x in the array, check if x % 2 === 0.',
      'Increment count when true; skip odd numbers (x % 2 !== 0).',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Check the ELEMENT VALUE (arr[i] % 2 === 0), not the index i!',
      '0 remainder from % 2 means even; remainder 1 means odd.',
    ],
  },
  problem: {
    input: { array: [4, 7, 10, 3, 8, 5] },
    display: 'Array [4, 7, 10, 3, 8, 5].',
    task: 'Check each element using modulo (% 2) and count how many are even.',
    requiredElements: [
      'Even/odd check for each element',
      'List of even values found',
      'Total even count',
    ],
  },
  reference: {
    steps: [
      { value: 4, mod: '4 % 2 = 0', count: 1 },
      { value: 7, mod: '7 % 2 = 1', count: 1 },
      { value: 10, mod: '10 % 2 = 0', count: 2 },
      { value: 3, mod: '3 % 2 = 1', count: 2 },
      { value: 8, mod: '8 % 2 = 0', count: 3 },
      { value: 5, mod: '5 % 2 = 1', count: 3 },
    ],
    finalResult: { evenValues: [4, 10, 8], count: 3 },
    explanation:
      '4%2=0 (count=1), 7%2=1, 10%2=0 (count=2), 3%2=1, 8%2=0 (count=3), 5%2=1. Total: 3 even numbers (4, 10, 8).',
  },
  checkpoints: [
    'Test each element value with % 2 == 0',
    'Identify 4, 10, and 8 as even',
    'Report count = 3',
  ],
  extractionSchema: CountEvenExtraction,
  extractionSpec:
    '{ "evenValues": [number], "evenCount": number | null, "checkedIndicesInsteadOfValues": boolean }',
  verify(extracted) {
    const parsed = CountEvenExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid even count trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.evenCount === 3) covered.push('even count 3');
    else missing.push('total even count');
    if (sameNumbers(d.evenValues, [4, 10, 8])) covered.push('even values [4, 10, 8]');
    else missing.push('list of even numbers found');
    if (d.checkedIndicesInsteadOfValues === true) missing.push('checking values instead of indices');
    return buildResult(covered, missing, d.evenCount == null || !d.evenValues);
  },
  hintLadder: [
    'Test the first two values with % 2: 4 % 2 is 0 (even), and 7 % 2 is 1 (odd). Which remaining values give remainder 0?',
    'List all values where value % 2 === 0 and count how many there are.',
  ],
  keywords: ['even', 'odd', 'modulo', '%', 'count', 'divisible', '4', '7', '10', '3', '8', '5'],
  misconceptions: [
    {
      id: 'confuses_even_with_even_index',
      description: 'Checks whether the index i is even instead of whether the value arr[i] is even.',
      hintFocus: 'Check arr[i] % 2 === 0 (the value inside the box), not the index.',
    },
  ],
  forbiddenBeforeReveal: [/Total:\s*3 even numbers/i, /\(4,\s*10,\s*8\)/],
  extensions: ['How would you count numbers divisible by BOTH 2 and 3 in an array?'],
  visualizer: 'none',
};

// 18. Check Palindrome String
const PalindromeExtraction = z.object({
  isPalindrome: z.boolean().nullable().optional(),
  comparisons: z.number().int().nullable().optional(),
  checkedAllPairs: z.boolean().optional(),
  checkedEndsOnly: z.boolean().optional(),
});

export const checkPalindromePack: ProblemPack = {
  id: 'check-palindrome',
  title: 'Check Palindrome',
  conceptCard: {
    objective: 'Verify whether a string reads the same forwards and backwards using two pointers.',
    notes: [
      'Initialize left = 0 and right = length - 1.',
      'While left < right: compare s[left] and s[right].',
      'If s[left] !== s[right], return false immediately.',
      'Otherwise move left++ and right--; if loop finishes, return true.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Checking only the first and last character is not enough—every mirror pair must match.',
      'When left == right on an odd-length string, the center character matches itself.',
    ],
  },
  problem: {
    input: { expression: 'racecar' },
    display: 'String: "racecar" (length 7, indices 0 to 6).',
    task: 'Use two pointers from both ends to check whether "racecar" is a palindrome.',
    requiredElements: [
      'Each pair of indices and characters compared',
      'Where pointers stop',
      'Final palindrome verdict and number of comparisons',
    ],
  },
  reference: {
    steps: [
      { pair: '(0,6)', chars: 'r == r', next: 'left=1, right=5' },
      { pair: '(1,5)', chars: 'a == a', next: 'left=2, right=4' },
      { pair: '(2,4)', chars: 'c == c', next: 'left=3, right=3 (stop)' },
    ],
    finalResult: { isPalindrome: true, comparisons: 3 },
    explanation:
      'Compare (0,6) r==r, (1,5) a==a, (2,4) c==c, stop at middle index 3 (e). 3 comparisons, palindrome: true.',
  },
  checkpoints: [
    'Start left = 0, right = 6',
    'Compare all 3 mirror pairs inward',
    'Stop at index 3 when left == right',
  ],
  extractionSchema: PalindromeExtraction,
  extractionSpec:
    '{ "isPalindrome": boolean | null, "comparisons": number | null, "checkedAllPairs": boolean, "checkedEndsOnly": boolean }',
  verify(extracted) {
    const parsed = PalindromeExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid palindrome trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.isPalindrome === true) covered.push('verdict true');
    else missing.push('palindrome verdict');
    if (d.comparisons === 3) covered.push('3 comparisons');
    else missing.push('comparison count (3)');
    if (d.checkedAllPairs === true && d.checkedEndsOnly !== true) {
      covered.push('all mirror pairs checked');
    } else {
      missing.push('trace of every mirror pair');
    }
    return buildResult(covered, missing, d.isPalindrome == null || d.comparisons == null);
  },
  hintLadder: [
    'Place left = 0 (r) and right = 6 (r). After confirming they match, what are the next two index pairs moving inward?',
    'Continue until left >= right: how many character pairs did you compare before stopping at the middle?',
  ],
  keywords: ['palindrome', 'racecar', 'left', 'right', 'pointer', 'compare', 'mirror', 'middle', 'r', 'a', 'c', 'e'],
  misconceptions: [
    {
      id: 'checks_ends_only',
      description: 'Only compares index 0 and index 6 without verifying the inner pairs.',
      hintFocus: 'Matching the outer letters is not enough—trace every inner pair until left >= right.',
    },
  ],
  forbiddenBeforeReveal: [/3 comparisons,\s*palindrome:\s*true/i, /\(2,\s*4\)\s*c==c/i],
  extensions: ['Trace "racxcar" with two pointers—at which comparison does it stop and return false?'],
  visualizer: 'array-pointers',
};

// 19. Find Second Largest
const SecondLargestExtraction = z.object({
  largest: z.number().int().nullable().optional(),
  secondLargest: z.number().int().nullable().optional(),
  shiftedOldMax: z.boolean().optional(),
});

export const findSecondLargestPack: ProblemPack = {
  id: 'find-second-largest',
  title: 'Second Largest',
  conceptCard: {
    objective: 'Find the second largest element in a single O(n) pass using two tracking variables.',
    notes: [
      'Track two variables: largest and secondLargest.',
      'When arr[i] > largest: first set secondLargest = largest, then largest = arr[i].',
      'Else if arr[i] > secondLargest and arr[i] < largest: set secondLargest = arr[i].',
      'Complexity: O(n) time and O(1) space (no sorting needed).',
    ],
    importantPoints: [
      'When a new largest is found, the previous largest becomes the new secondLargest!',
      'Do not overwrite largest without saving its old value first.',
    ],
  },
  problem: {
    input: { array: [12, 35, 1, 10, 34] },
    display: 'Unsorted array [12, 35, 1, 10, 34].',
    task: 'Track largest and secondLargest in one pass and give the second largest value.',
    requiredElements: [
      'How largest and secondLargest update at 35',
      'Final check at 34',
      'Final secondLargest value',
    ],
  },
  reference: {
    steps: [
      { value: 12, largest: 12, secondLargest: null },
      { value: 35, largest: 35, secondLargest: 12 },
      { value: 1, largest: 35, secondLargest: 12 },
      { value: 10, largest: 35, secondLargest: 12 },
      { value: 34, largest: 35, secondLargest: 34 },
    ],
    finalResult: { largest: 35, secondLargest: 34 },
    explanation:
      'Start largest=12, second=-inf. See 35 -> second=12, largest=35. 1 and 10 ignored. See 34 -> second=34. Result: 34.',
  },
  checkpoints: [
    'Shift old largest (12) into secondLargest when seeing 35',
    'Skip values smaller than secondLargest (1, 10)',
    'Update secondLargest to 34 when seeing 34',
  ],
  extractionSchema: SecondLargestExtraction,
  extractionSpec:
    '{ "largest": number | null, "secondLargest": number | null, "shiftedOldMax": boolean }',
  verify(extracted) {
    const parsed = SecondLargestExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid two-variable trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.secondLargest === 34) covered.push('secondLargest = 34');
    else missing.push('secondLargest value (34)');
    if (d.largest === 35) covered.push('largest = 35');
    else missing.push('largest value (35)');
    if (d.shiftedOldMax === true) covered.push('shifted old max into secondLargest');
    else missing.push('how secondLargest updates when 35 appears');
    return buildResult(covered, missing, d.secondLargest == null);
  },
  hintLadder: [
    'Start with largest = 12. When you reach 35, 35 beats 12—what should happen to the old largest (12)?',
    'After 35, trace 1, 10, and finally 34 against (largest, secondLargest). Which variable updates at 34?',
  ],
  keywords: ['second', 'largest', 'max', '12', '35', '1', '10', '34', 'pass', 'track'],
  misconceptions: [
    {
      id: 'forgets_to_shift_old_max',
      description: 'Overwrites largest with 35 without shifting 12 into secondLargest.',
      hintFocus: 'Before setting largest = 35, save the previous largest (12) into secondLargest.',
    },
  ],
  forbiddenBeforeReveal: [/Result:\s*34/i, /See 34 -> second=34/i],
  extensions: ['What if the array contains duplicate maximums, like [10, 10, 5]? Why check arr[i] < largest?'],
  visualizer: 'none',
};

// 20. Check If Array Is Sorted
const CheckSortedExtraction = z.object({
  isSorted: z.boolean().nullable().optional(),
  inversionPair: z.array(z.number().int()).optional(),
  checkedAdjacentPairs: z.boolean().optional(),
});

export const checkSortedPack: ProblemPack = {
  id: 'check-sorted',
  title: 'Check If Sorted',
  conceptCard: {
    objective: 'Check if an array is sorted in ascending order by inspecting adjacent pairs.',
    notes: [
      'Loop i from 0 to n - 2.',
      'Compare adjacent pair arr[i] and arr[i + 1].',
      'If arr[i] > arr[i + 1], an inversion exists -> return false immediately.',
      'If all adjacent pairs satisfy arr[i] <= arr[i + 1], return true.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Comparing only first and last elements (arr[0] < arr[n-1]) can miss unsorted elements in the middle.',
      'You can stop early on the very first adjacent inversion.',
    ],
  },
  problem: {
    input: { array: [2, 4, 7, 6, 9] },
    display: 'Array [2, 4, 7, 6, 9].',
    task: 'Compare adjacent pairs left to right to decide if the array is sorted in ascending order.',
    requiredElements: [
      'Adjacent comparisons from index 0 onward',
      'Exact indices where sorting fails',
      'Final boolean verdict',
    ],
  },
  reference: {
    steps: [
      { pair: '(0,1)', compare: '2 <= 4', ok: true },
      { pair: '(1,2)', compare: '4 <= 7', ok: true },
      { pair: '(2,3)', compare: '7 > 6', ok: false, action: 'stop -> return false' },
    ],
    finalResult: { isSorted: false, inversionIndices: [2, 3] },
    explanation:
      '2<=4 (ok), 4<=7 (ok), 7>6 (inversion at indices 2 and 3 -> stop, return false). Not sorted.',
  },
  checkpoints: [
    'Compare adjacent pairs left to right',
    'Detect inversion 7 > 6 at indices (2, 3)',
    'Stop early and return false',
  ],
  extractionSchema: CheckSortedExtraction,
  extractionSpec:
    '{ "isSorted": boolean | null, "inversionPair": [index1, index2], "checkedAdjacentPairs": boolean }',
  verify(extracted) {
    const parsed = CheckSortedExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid sorted check'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.isSorted === false) covered.push('verdict false');
    else missing.push('sorted verdict (false)');
    if (sameNumbers(d.inversionPair, [2, 3])) covered.push('inversion at indices (2, 3)');
    else missing.push('indices where order breaks');
    if (d.checkedAdjacentPairs === true) covered.push('adjacent pair trace');
    else missing.push('adjacent comparisons from index 0');
    return buildResult(covered, missing, d.isSorted == null);
  },
  hintLadder: [
    'Check adjacent pairs starting at index 0: 2 <= 4, then 4 <= 7. What happens at the next adjacent pair?',
    'Report the exact two indices where arr[i] > arr[i + 1] and your final true/false verdict.',
  ],
  keywords: ['sorted', 'ascending', 'adjacent', 'pair', 'inversion', '2', '4', '7', '6', '9', 'order'],
  misconceptions: [
    {
      id: 'checks_first_and_last_only',
      description: 'Compares only 2 < 9 and concludes the array is sorted.',
      hintFocus: '2 is smaller than 9, yet elements in the middle can still be out of order—check every adjacent pair.',
    },
  ],
  forbiddenBeforeReveal: [/indices 2 and 3/i, /7\s*>\s*6.*false/i],
  extensions: ['In [2, 4, 7, 6, 9], why can the loop stop at index 2 without checking (3, 4)?'],
  visualizer: 'none',
};

// 21. Count Element Frequency
const FrequencyExtraction = z.object({
  count: z.number().int().nullable().optional(),
  indices: z.array(z.number().int()).optional(),
  scannedFullArray: z.boolean().optional(),
});

export const countFrequencyPack: ProblemPack = {
  id: 'count-frequency',
  title: 'Count Frequency',
  conceptCard: {
    objective: 'Count all occurrences of a target value in an array by scanning every element.',
    notes: [
      'Initialize count = 0.',
      'Scan every index i from 0 to n - 1.',
      'Whenever arr[i] === target, increment count (and record index i if requested).',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Unlike linear search, you CANNOT stop at the first match—keep scanning until the end.',
      'Indices are 0-based.',
    ],
  },
  problem: {
    input: { array: [2, 5, 2, 8, 2, 5], target: 2 },
    display: 'Array [2, 5, 2, 8, 2, 5], target 2.',
    task: 'Scan the array and count how many times target 2 appears, listing its indices.',
    requiredElements: [
      'Every 0-based index where 2 appears',
      'Why the scan continues past index 0',
      'Final frequency count',
    ],
  },
  reference: {
    steps: [
      { index: 0, value: 2, match: true, count: 1 },
      { index: 1, value: 5, match: false, count: 1 },
      { index: 2, value: 2, match: true, count: 2 },
      { index: 3, value: 8, match: false, count: 2 },
      { index: 4, value: 2, match: true, count: 3 },
      { index: 5, value: 5, match: false, count: 3 },
    ],
    finalResult: { indices: [0, 2, 4], count: 3 },
    explanation: 'Found 2 at indices 0, 2, 4. Frequency count: 3.',
  },
  checkpoints: [
    'Continue scanning past the first match at index 0',
    'Record all matching 0-based indices (0, 2, 4)',
    'Report total frequency 3',
  ],
  extractionSchema: FrequencyExtraction,
  extractionSpec:
    '{ "count": number | null, "indices": [number], "scannedFullArray": boolean }',
  verify(extracted) {
    const parsed = FrequencyExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid frequency trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.count === 3) covered.push('frequency count 3');
    else missing.push('total frequency count (3)');
    if (sameNumbers(d.indices, [0, 2, 4])) covered.push('matching indices [0, 2, 4]');
    else missing.push('all matching 0-based indices');
    if (d.scannedFullArray === true) covered.push('full array scan');
    else missing.push('scanning all elements through index 5');
    return buildResult(covered, missing, d.count == null || !d.indices);
  },
  hintLadder: [
    'Target 2 appears right away at index 0, so count becomes 1. Why must you keep scanning instead of stopping there?',
    'Check indices 1 through 5 and list every 0-based index holding 2 along with the total count.',
  ],
  keywords: ['frequency', 'count', 'occurrences', 'target', 'index', 'indices', '2', '5', '8', 'scan'],
  misconceptions: [
    {
      id: 'stops_at_first_match',
      description: 'Stops after finding the first 2 at index 0 (confuses counting frequency with linear search).',
      hintFocus: 'To count ALL occurrences, keep scanning after index 0 until the end of the array.',
    },
  ],
  forbiddenBeforeReveal: [/indices 0,\s*2,\s*4/i, /Frequency count:\s*3/i],
  extensions: ['How could you count frequencies of ALL distinct numbers in [2, 5, 2, 8, 2, 5] in one pass?'],
  visualizer: 'none',
};

export const BASIC_PRACTICE_PACKS: ProblemPack[] = [
  sumOfArrayPack,
  countEvenNumbersPack,
  checkPalindromePack,
  findSecondLargestPack,
  checkSortedPack,
  countFrequencyPack,
];
