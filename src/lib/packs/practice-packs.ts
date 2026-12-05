import { z } from 'zod';
import type { ProblemPack, VerifyResult } from './types';

function sameNumbers(actual: number[] | undefined, expected: number[]): boolean {
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((v, i) => v === expected[i])
  );
}

function sameStrings(actual: string[] | undefined, expected: string[]): boolean {
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((v, i) => v.trim().toUpperCase() === expected[i].toUpperCase())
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

// 1. Find maximum
const FindMaxExtraction = z.object({
  maxValue: z.number().int().nullable().optional(),
  finalIndex: z.number().int().nullable().optional(),
  comparisons: z.number().int().nullable().optional(),
  initializedFirst: z.boolean().optional(),
  assumesSorted: z.boolean().optional(),
});

export const findMaximumPack: ProblemPack = {
  id: 'find-maximum',
  title: 'Find Maximum',
  conceptCard: {
    objective: 'Find the largest value and its index by scanning an unsorted array once.',
    notes: [
      'Start by taking index 0 as the initial maximum (currentMax = arr[0], maxIndex = 0).',
      'Compare each remaining element from index 1 to n - 1 against currentMax.',
      'Whenever arr[i] > currentMax, update currentMax = arr[i] and maxIndex = i.',
      'Complexity: O(n) time (n - 1 comparisons) and O(1) space.',
    ],
    importantPoints: [
      'The array is NOT sorted, so the last element is not necessarily the maximum.',
      'Initializing with index 0 means n - 1 comparisons are needed for n elements.',
    ],
  },
  problem: {
    input: { array: [4, 9, 2, 7, 5] },
    display: 'Unsorted array [4, 9, 2, 7, 5].',
    task: 'Find the largest value and its index.',
    requiredElements: [
      'Initial max value and index',
      'Total number of comparisons after taking the first element',
      'Final maximum value and its 0-based index',
    ],
  },
  reference: {
    steps: [
      { step: 'init', currentMax: 4, maxIndex: 0 },
      { comparison: 1, index: 1, value: 9, update: '9 > 4 -> currentMax = 9, maxIndex = 1' },
      { comparison: 2, index: 2, value: 2, update: '2 <= 9 -> unchanged' },
      { comparison: 3, index: 3, value: 7, update: '7 <= 9 -> unchanged' },
      { comparison: 4, index: 4, value: 5, update: '5 <= 9 -> unchanged' },
    ],
    finalResult: { maxValue: 9, index: 1, comparisons: 4 },
    explanation:
      '9 at index 1; 4 comparisons after taking the first element (4 at index 0) as the current max.',
  },
  checkpoints: [
    'Initialize currentMax with the first element',
    'Scan every remaining element because the array is unsorted',
    'Update both value and index when a strictly larger value is seen',
    'Count n - 1 comparisons (4 comparisons)',
  ],
  extractionSchema: FindMaxExtraction,
  extractionSpec:
    '{ "maxValue": number | null, "finalIndex": number | null, "comparisons": number | null, "initializedFirst": boolean, "assumesSorted": boolean }',
  verify(extracted) {
    const parsed = FindMaxExtraction.safeParse(extracted ?? {});
    if (!parsed.success) {
      return buildResult([], ['valid explanation'], true);
    }
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.maxValue === 9) covered.push('maximum value 9');
    else missing.push('maximum value 9');
    if (d.finalIndex === 1) covered.push('index 1');
    else missing.push('index 1');
    if (d.comparisons === 4) covered.push('4 comparisons');
    else missing.push('4 comparisons');
    if (d.assumesSorted === true) missing.push('unsorted scan reasoning');
    return buildResult(covered, missing, d.maxValue == null || d.finalIndex == null);
  },
  hintLadder: [
    'Start by setting your initial max to the first element (index 0). As you scan the rest of the array, which element beats it?',
    'Count how many comparisons happen from index 1 to index 4 after choosing the first element, and report both the largest value and its 0-based index.',
  ],
  keywords: ['max', 'maximum', 'largest', 'index', 'compare', 'comparison', '4', '9', '2', '7', '5', 'scan', 'unsorted'],
  misconceptions: [
    {
      id: 'assumes_order',
      description: 'Assumes the last element is the maximum (treats unsorted array as sorted).',
      hintFocus: 'Remember the array is unsorted—check each element against your running maximum from left to right.',
    },
    {
      id: 'comparison_count',
      description: 'Miscounts comparisons after initializing with the first element.',
      hintFocus: 'If you start with index 0 as current max, how many remaining elements do you compare against it?',
    },
    {
      id: 'output_id',
      description: 'Gives only the value or only the index instead of both.',
      hintFocus: 'Make sure to state both the largest value and its 0-based index.',
    },
  ],
  forbiddenBeforeReveal: [/9 at index 1/i, /index\s*1\b.*4 comparisons/i, /4 comparisons.*index\s*1/i],
  extensions: ['Trace finding the minimum in [4, 9, 2, 7, 5] and state how many comparisons it takes.'],
  visualizer: 'none',
};

// 2. Linear search
const LinearSearchExtraction = z.object({
  finalIndex: z.number().int().nullable().optional(),
  checkedCount: z.number().int().nullable().optional(),
  usedBinarySearch: z.boolean().optional(),
});

export const linearSearchPack: ProblemPack = {
  id: 'linear-search',
  title: 'Linear Search',
  conceptCard: {
    objective: 'Locate a target element in an unsorted array by checking elements sequentially.',
    notes: [
      'Array is unsorted, so binary search cannot be used.',
      'Start at index 0 and compare each element arr[i] with target one by one.',
      'Stop as soon as arr[i] === target and return index i.',
      'Complexity: O(n) worst-case time and O(1) space.',
    ],
    importantPoints: [
      'Array indices are 0-based: index i means i + 1 elements were checked.',
      'Linear search works on unsorted arrays, unlike binary search.',
    ],
  },
  problem: {
    input: { array: [7, 3, 9, 1, 5], target: 1 },
    display: 'Unsorted array [7, 3, 9, 1, 5], target 1.',
    task: 'Find the index and count the elements checked.',
    requiredElements: [
      'Zero-based index where target 1 is found',
      'Number of elements checked from left to right',
    ],
  },
  reference: {
    steps: [
      { check: 1, index: 0, value: 7, decision: '7 != 1' },
      { check: 2, index: 1, value: 3, decision: '3 != 1' },
      { check: 3, index: 2, value: 9, decision: '9 != 1' },
      { check: 4, index: 3, value: 1, decision: '1 == 1 -> found at index 3' },
    ],
    finalResult: { index: 3, checkedCount: 4 },
    explanation: 'Index 3; 4 elements checked (7, 3, 9, and 1 at indices 0, 1, 2, 3).',
  },
  checkpoints: [
    'Use sequential scan starting at index 0',
    'Count checked elements accurately',
    'Report 0-based index',
  ],
  extractionSchema: LinearSearchExtraction,
  extractionSpec:
    '{ "finalIndex": number | null, "checkedCount": number | null, "usedBinarySearch": boolean }',
  verify(extracted) {
    const parsed = LinearSearchExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.finalIndex === 3) covered.push('index 3');
    else missing.push('0-based index 3');
    if (d.checkedCount === 4) covered.push('4 elements checked');
    else missing.push('count of elements checked');
    if (d.usedBinarySearch === true) missing.push('linear scan (array is unsorted)');
    return buildResult(covered, missing, d.finalIndex == null || d.checkedCount == null);
  },
  hintLadder: [
    'Because [7, 3, 9, 1, 5] is unsorted, check elements starting from index 0 one by one. Which index holds 1?',
    'Remember 0-based indexing: if the target is at index i, how many elements (including index 0 through i) were inspected?',
  ],
  keywords: ['linear', 'search', 'index', 'check', 'checked', '7', '3', '9', '1', '5', 'target', 'element', 'scan'],
  misconceptions: [
    {
      id: 'off_by_one',
      description: 'Uses 1-based indexing (says index 4 instead of index 3).',
      hintFocus: 'Count indices starting from 0: index 0 is 7, index 1 is 3… what index is 1?',
    },
    {
      id: 'confuses_binary_search',
      description: 'Applies binary search or claims only 1 check on an unsorted array.',
      hintFocus: 'Notice [7, 3, 9, 1, 5] is NOT sorted—we must scan sequentially from index 0.',
    },
  ],
  forbiddenBeforeReveal: [/index\s*3\b.*4 elements/i, /4 elements checked/i],
  extensions: ['Trace linear search on [7, 3, 9, 1, 5] when searching for target 8 (absent).'],
  visualizer: 'none',
};

// 3. Two pointers
const TwoPointersExtraction = z.object({
  indices: z.array(z.number().int()).optional(),
  sumsChecked: z.number().int().nullable().optional(),
  stepsTraceCorrect: z.boolean().optional(),
  movedWrongPointer: z.boolean().optional(),
});

export const twoPointersPack: ProblemPack = {
  id: 'two-pointers',
  title: 'Two Pointers',
  conceptCard: {
    objective: 'Find a pair summing to a target in a sorted array using converging pointers.',
    notes: [
      'Initialize low = 0 (leftmost) and high = n - 1 (rightmost).',
      'Compute sum = arr[low] + arr[high].',
      'If sum > target, decrement high (high = high - 1) to reduce the sum.',
      'If sum < target, increment low (low = low + 1) to increase the sum.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Because the array is sorted, decreasing high always lowers or keeps the sum equal; increasing low always raises or keeps it equal.',
      'Do not move low right when the sum is already too big.',
    ],
  },
  problem: {
    input: { array: [1, 3, 4, 6, 8, 11], target: 10 },
    display: 'Sorted array [1, 3, 4, 6, 8, 11], target sum 10.',
    task: 'Find the pair that sums to 10, tracing both pointers.',
    requiredElements: [
      'Initial low and high pointers',
      'Each sum checked and which pointer moves',
      'Final pair of indices and total sums checked',
    ],
  },
  reference: {
    steps: [
      { step: 1, low: 0, high: 5, sum: 12, decision: '12 > 10 -> high = 4' },
      { step: 2, low: 0, high: 4, sum: 9, decision: '9 < 10 -> low = 1' },
      { step: 3, low: 1, high: 4, sum: 11, decision: '11 > 10 -> high = 3' },
      { step: 4, low: 1, high: 3, sum: 9, decision: '9 < 10 -> low = 2' },
      { step: 5, low: 2, high: 3, sum: 10, decision: '4 + 6 = 10 -> found at (2, 3)' },
    ],
    finalResult: { indices: [2, 3], sumsChecked: 5 },
    explanation:
      'low=0, high=5: 12 > 10, so high=4. 9 < 10, so low=1. 11 > 10, so high=3. 9 < 10, so low=2. 4+6=10, found at indices (2, 3). 5 sums checked.',
  },
  checkpoints: [
    'Start at low = 0, high = 5',
    'Decrement high when sum > 10',
    'Increment low when sum < 10',
    'Stop at indices (2, 3) after 5 sums',
  ],
  extractionSchema: TwoPointersExtraction,
  extractionSpec:
    '{ "indices": [number, number], "sumsChecked": number | null, "stepsTraceCorrect": boolean, "movedWrongPointer": boolean }',
  verify(extracted) {
    const parsed = TwoPointersExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.indices, [2, 3])) covered.push('pair indices (2, 3)');
    else missing.push('final indices (2, 3)');
    if (d.sumsChecked === 5) covered.push('5 sums checked');
    else missing.push('total sums checked (5)');
    if (d.stepsTraceCorrect === true && d.movedWrongPointer !== true) {
      covered.push('pointer movement trace');
    } else {
      missing.push('pointer updates per comparison');
    }
    return buildResult(covered, missing, !d.indices || d.sumsChecked == null);
  },
  hintLadder: [
    'Start with low = 0 (value 1) and high = 5 (value 11). Their sum is 12, which is greater than 10—which pointer must move to make the sum smaller?',
    'Continue moving high left when the sum is > 10 and low right when the sum is < 10, and count every sum you test.',
  ],
  keywords: ['two pointer', 'pointer', 'low', 'high', 'left', 'right', 'sum', '10', 'pair', 'indices', 'index'],
  misconceptions: [
    {
      id: 'wrong_pointer_direction',
      description: 'Moves the wrong pointer when the sum is too big or too small.',
      hintFocus: 'When sum > target, moving low right makes the sum even bigger—which pointer makes the sum smaller?',
    },
    {
      id: 'incomplete_trace',
      description: 'Jumps to the answer without tracing each pointer step or sum count.',
      hintFocus: 'List each (low, high) sum and pointer update until you reach 10.',
    },
  ],
  forbiddenBeforeReveal: [/indices\s*\(?\s*2\s*,\s*3\s*\)?/i, /5 sums checked/i, /4\s*\+\s*6\s*=\s*10/i],
  extensions: ['Try tracing two pointers on [1, 3, 4, 6, 8, 11] for target sum 13 (absent).'],
  visualizer: 'array-pointers',
};

// 4. Stack: balanced brackets
const StackExtraction = z.object({
  firstBalanced: z.boolean().nullable().optional(),
  secondBalanced: z.boolean().nullable().optional(),
  stackTraceCorrect: z.boolean().optional(),
  countOnlyMisconception: z.boolean().optional(),
});

export const stackBalancedBracketsPack: ProblemPack = {
  id: 'stack-balanced-brackets',
  title: 'Stack: Balanced Brackets',
  conceptCard: {
    objective: 'Validate nested brackets in order using a Last-In, First-Out (LIFO) stack.',
    notes: [
      'Push every opening bracket (, [, { onto the stack.',
      'On a closing bracket ), ], }, the stack must be non-empty and its top must match the closing type; then pop.',
      'A string is balanced only if no mismatch occurs AND the stack is empty at the end.',
      'Complexity: O(n) time and O(n) space.',
    ],
    importantPoints: [
      'Counting opening vs closing brackets is NOT enough—order and nesting matter.',
      '([)] has equal counts of ( ) and [ ], yet it fails because ) sees [ on top.',
    ],
  },
  problem: {
    input: { expressions: ['{[()]}', '([)]'] },
    display: 'Strings: {[()]} and ([)].',
    task: 'Say whether each string is balanced, using a stack.',
    requiredElements: [
      'Stack push/pop trace and verdict for {[()]}',
      'Stack trace and mismatch point for ([)]',
    ],
  },
  reference: {
    steps: [
      { string: '{[()]}', trace: 'push {, [, (; pop (, [, { -> empty -> balanced' },
      { string: '([)]', trace: 'push (, [; at ), top is [ (mismatch) -> not balanced' },
    ],
    finalResult: { firstBalanced: true, secondBalanced: false },
    explanation:
      '{[()]}: balanced. The stack is push {, [, (, then pop (, [, {, and ends empty. ([)]: not balanced, because at ) the top is [.',
  },
  checkpoints: [
    'Push opening brackets in order',
    'Check top of stack matches closing bracket before popping',
    'Verify stack is empty at the end',
    'Explain why ([)] fails despite equal counts',
  ],
  extractionSchema: StackExtraction,
  extractionSpec:
    '{ "firstBalanced": boolean | null, "secondBalanced": boolean | null, "stackTraceCorrect": boolean, "countOnlyMisconception": boolean }',
  verify(extracted) {
    const parsed = StackExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid stack trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.firstBalanced === true) covered.push('{[()]} verdict');
    else missing.push('verdict for {[()]}');
    if (d.secondBalanced === false) covered.push('([)] verdict');
    else missing.push('verdict for ([)]');
    if (d.stackTraceCorrect === true && d.countOnlyMisconception !== true) {
      covered.push('LIFO stack trace');
    } else {
      missing.push('stack push/pop & mismatch reason');
    }
    return buildResult(covered, missing, d.firstBalanced == null || d.secondBalanced == null);
  },
  hintLadder: [
    'Trace the stack left-to-right for {[()]} first: what gets pushed, and in what order do items pop?',
    'Now trace ([)] onto the stack: when you reach ), what character is currently sitting at the top of the stack?',
  ],
  keywords: ['stack', 'push', 'pop', 'top', 'balanced', 'bracket', 'empty', 'lifo', '{', '[', '('],
  misconceptions: [
    {
      id: 'count_only_ignores_order',
      description: 'Counts opening and closing brackets instead of checking nesting order with a stack.',
      hintFocus: 'Equal bracket counts are not enough—check what is on the TOP of the stack when ) arrives in ([)].',
    },
    {
      id: 'incomplete_trace',
      description: 'Gives yes/no answers without showing the stack push/pop trace or mismatch.',
      hintFocus: 'Show the stack contents for {[()]} and explain the exact mismatch in ([)].',
    },
  ],
  forbiddenBeforeReveal: [/at \) the top is \[/i, /push \{, \[, \(, then pop/i],
  extensions: ['Trace a string like "((())" and explain what the final stack check catches.'],
  visualizer: 'stack',
};

// 5. Reverse an array
const ReverseArrayExtraction = z.object({
  finalArray: z.array(z.number().int()).optional(),
  swaps: z.number().int().nullable().optional(),
  stopsAtMiddle: z.boolean().optional(),
  swapsPastMiddle: z.boolean().optional(),
});

export const reverseArrayPack: ProblemPack = {
  id: 'reverse-array',
  title: 'Reverse an Array',
  conceptCard: {
    objective: 'Reverse an array in place using two pointers moving toward the center.',
    notes: [
      'Initialize left = 0 and right = n - 1.',
      'While left < right: swap arr[left] and arr[right], then increment left and decrement right.',
      'Stop as soon as left >= right (when pointers meet at the middle).',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Stopping at the middle avoids swapping elements back to their original positions.',
      'A 5-element array requires floor(5 / 2) = 2 swaps; the middle element at index 2 stays in place.',
    ],
  },
  problem: {
    input: { array: [1, 2, 3, 4, 5] },
    display: 'Array [1, 2, 3, 4, 5].',
    task: 'Reverse it in place with two pointers.',
    requiredElements: [
      'Each pair of swapped indices and intermediate array',
      'Stopping condition where pointers meet',
      'Total number of swaps',
    ],
  },
  reference: {
    steps: [
      { swap: 1, pair: [0, 4], arrayAfter: [5, 2, 3, 4, 1] },
      { swap: 2, pair: [1, 3], arrayAfter: [5, 4, 3, 2, 1] },
      { stop: 'left == right == 2' },
    ],
    finalResult: { array: [5, 4, 3, 2, 1], swaps: 2 },
    explanation:
      'Swap (0,4) gives [5,2,3,4,1]. Swap (1,3) gives [5,4,3,2,1]. Stop when the pointers meet at index 2. 2 swaps.',
  },
  checkpoints: [
    'Initialize left = 0 and right = 4',
    'Swap opposite pairs and move pointers inward',
    'Stop when pointers meet (left >= right)',
    'Count 2 swaps',
  ],
  extractionSchema: ReverseArrayExtraction,
  extractionSpec:
    '{ "finalArray": [number], "swaps": number | null, "stopsAtMiddle": boolean, "swapsPastMiddle": boolean }',
  verify(extracted) {
    const parsed = ReverseArrayExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.finalArray, [5, 4, 3, 2, 1])) covered.push('final reversed array');
    else missing.push('final reversed array [5, 4, 3, 2, 1]');
    if (d.swaps === 2) covered.push('2 swaps');
    else missing.push('total swaps (2)');
    if (d.stopsAtMiddle === true && d.swapsPastMiddle !== true) {
      covered.push('stops when pointers meet');
    } else {
      missing.push('stopping condition at the middle');
    }
    return buildResult(covered, missing, !d.finalArray || d.swaps == null);
  },
  hintLadder: [
    'Place left at index 0 and right at index 4. What does the array look like after the first swap, and where do the pointers move next?',
    'Continue swapping while left < right. At which index do the pointers meet, and why must you stop there?',
  ],
  keywords: ['reverse', 'swap', 'pointer', 'left', 'right', 'in place', 'meet', 'middle', '1', '2', '3', '4', '5'],
  misconceptions: [
    {
      id: 'swaps_past_middle',
      description: 'Swaps all the way to the end of the array, undoing the reversal.',
      hintFocus: 'If you keep swapping past the middle, pairs get swapped twice—when should left and right stop?',
    },
    {
      id: 'incomplete_trace',
      description: 'Gives the reversed array without showing the swap pairs or swap count.',
      hintFocus: 'List each swapped index pair, the stopping index, and total swaps.',
    },
  ],
  forbiddenBeforeReveal: [/2 swaps/i, /meet at index 2/i, /\[5,\s*4,\s*3,\s*2,\s*1\]/],
  extensions: ['How many swaps would reversing a 6-element array take, and where do pointers stop?'],
  visualizer: 'array-pointers',
};

// 6. Sliding window
const SlidingWindowExtraction = z.object({
  windowSums: z.array(z.number()).optional(),
  maxSum: z.number().nullable().optional(),
  indices: z.array(z.number().int()).optional(),
  windowCount: z.number().int().nullable().optional(),
  recomputesFromScratch: z.boolean().optional(),
  nonConsecutive: z.boolean().optional(),
});

export const slidingWindowPack: ProblemPack = {
  id: 'sliding-window',
  title: 'Sliding Window',
  conceptCard: {
    objective: 'Find the maximum sum of k consecutive elements in O(n) time without recomputing.',
    notes: [
      'Compute the sum of the first window of size k (indices 0 to k - 1).',
      'Slide one step right at index i: newSum = prevSum + arr[i] - arr[i - k].',
      'Track the maximum sum and window position across all n - k + 1 windows.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Elements in a window must be consecutive—do not pick arbitrary separate elements.',
      'Update the window sum incrementally in O(1) instead of re-summing all k elements each time.',
    ],
  },
  problem: {
    input: { array: [2, 1, 5, 1, 3, 2], target: 'k = 3' },
    display: 'Array [2, 1, 5, 1, 3, 2], k = 3.',
    task: 'Find the maximum sum of 3 consecutive elements.',
    requiredElements: [
      'Sum of each consecutive window of size 3',
      'Number of windows',
      'Maximum sum and its index range',
    ],
  },
  reference: {
    steps: [
      { window: 1, range: [0, 2], values: [2, 1, 5], sum: 8 },
      { window: 2, range: [1, 3], values: [1, 5, 1], sum: 7 },
      { window: 3, range: [2, 4], values: [5, 1, 3], sum: 9 },
      { window: 4, range: [3, 5], values: [1, 3, 2], sum: 6 },
    ],
    finalResult: { maxSum: 9, indices: [2, 4], windowCount: 4 },
    explanation: 'Window sums are 8, 7, 9, 6. Maximum is 9 (indices 2 to 4), from 4 windows.',
  },
  checkpoints: [
    'Compute initial 3-element window sum',
    'Slide by adding incoming element and subtracting outgoing element',
    'Evaluate all 4 consecutive windows',
    'Identify max sum 9 at indices 2 to 4',
  ],
  extractionSchema: SlidingWindowExtraction,
  extractionSpec:
    '{ "windowSums": [number], "maxSum": number | null, "indices": [startIndex, endIndex], "windowCount": number | null, "recomputesFromScratch": boolean, "nonConsecutive": boolean }',
  verify(extracted) {
    const parsed = SlidingWindowExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid window trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.windowSums, [8, 7, 9, 6])) covered.push('all 4 window sums');
    else missing.push('all 4 consecutive window sums');
    if (d.maxSum === 9) covered.push('maximum sum 9');
    else missing.push('maximum sum');
    if (sameNumbers(d.indices, [2, 4]) || d.windowCount === 4) covered.push('window range & count');
    else missing.push('window indices (2 to 4) and window count (4)');
    if (d.nonConsecutive === true) missing.push('consecutive constraint');
    if (d.recomputesFromScratch === true) missing.push('O(1) sliding update');
    return buildResult(covered, missing, !d.windowSums || d.maxSum == null);
  },
  hintLadder: [
    'First sum the first 3 consecutive elements [2, 1, 5]. When the window slides right by 1, which element leaves and which enters?',
    'List all consecutive 3-element window sums from start to end and note which index range produces the largest total.',
  ],
  keywords: ['window', 'sliding', 'consecutive', 'sum', 'k', '3', '2', '1', '5', 'max', 'subarray'],
  misconceptions: [
    {
      id: 'non_consecutive',
      description: 'Picks the 3 largest numbers in the array (5, 3, 2) even though they are not consecutive.',
      hintFocus: 'The subarray must be 3 CONSECUTIVE elements—slide a contiguous window of length 3 across the array.',
    },
    {
      id: 'recomputes_from_scratch',
      description: 'Recomputes every window sum from scratch instead of sliding in O(1).',
      hintFocus: 'How can you get the next window sum by subtracting the outgoing element and adding the new element?',
    },
  ],
  forbiddenBeforeReveal: [/sums are 8,\s*7,\s*9,\s*6/i, /maximum is 9/i, /indices 2 to 4/i],
  extensions: ['How many windows of size k exist in an array of length n?'],
  visualizer: 'array-pointers',
};

// 7. BFS
const BfsExtraction = z.object({
  visitOrder: z.array(z.string()).optional(),
  shortestPath: z.array(z.string()).optional(),
  pathLength: z.number().int().nullable().optional(),
  queueTraceCorrect: z.boolean().optional(),
  usedDfsOrder: z.boolean().optional(),
});

export const bfsPack: ProblemPack = {
  id: 'bfs',
  title: 'BFS (Breadth-First Search)',
  conceptCard: {
    objective: 'Traverse an unweighted graph level by level using a FIFO queue to find shortest paths.',
    notes: [
      'Use a FIFO queue and a visited set.',
      'Start by enqueuing start node A and marking it visited.',
      'Dequeue the front node, then enqueue all unvisited neighbors (marking them visited on enqueue).',
      'Complexity: O(V + E) time and O(V) space.',
    ],
    importantPoints: [
      'BFS explores all neighbors at distance d before moving to distance d + 1.',
      'Going deep along one branch before siblings (e.g. A, B, D, E, C) is DFS, not BFS.',
    ],
  },
  problem: {
    input: { edges: ['A-B', 'A-C', 'B-D', 'C-D', 'D-E'], start: 'A', target: 'E' },
    display: 'Edges: A-B, A-C, B-D, C-D, D-E; start A.',
    task: 'Give the visit order and the shortest path from A to E.',
    requiredElements: [
      'Queue state step by step',
      'BFS visit order',
      'Shortest path from A to E and its length',
    ],
  },
  reference: {
    steps: [
      { step: 1, dequeue: 'A', queueAfter: ['B', 'C'] },
      { step: 2, dequeue: 'B', queueAfter: ['C', 'D'] },
      { step: 3, dequeue: 'C', queueAfter: ['D'] },
      { step: 4, dequeue: 'D', queueAfter: ['E'] },
      { step: 5, dequeue: 'E', queueAfter: [] },
    ],
    finalResult: { order: ['A', 'B', 'C', 'D', 'E'], shortestPath: 'A-B-D-E', length: 3 },
    explanation:
      'Order A, B, C, D, E. The queue is [A], then [B,C], then [C,D], then [D], then [E]. Shortest path A-B-D-E, length 3.',
  },
  checkpoints: [
    'Use FIFO queue starting with [A]',
    'Visit level-1 neighbors (B, C) before distance-2 (D)',
    'Mark D visited once when enqueued from B',
    'Report shortest path length 3',
  ],
  extractionSchema: BfsExtraction,
  extractionSpec:
    '{ "visitOrder": ["A", ...], "shortestPath": ["A", ..., "E"], "pathLength": number | null, "queueTraceCorrect": boolean, "usedDfsOrder": boolean }',
  verify(extracted) {
    const parsed = BfsExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid BFS trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameStrings(d.visitOrder, ['A', 'B', 'C', 'D', 'E'])) covered.push('BFS visit order');
    else missing.push('level-order visit sequence');
    const pathValid =
      sameStrings(d.shortestPath, ['A', 'B', 'D', 'E']) ||
      sameStrings(d.shortestPath, ['A', 'C', 'D', 'E']);
    if (pathValid && d.pathLength === 3) covered.push('shortest path and length 3');
    else missing.push('shortest path from A to E and its length');
    if (d.usedDfsOrder === true) missing.push('BFS (queue) instead of DFS');
    return buildResult(covered, missing, !d.visitOrder || d.pathLength == null);
  },
  hintLadder: [
    'Start with queue [A]. After dequeuing A, both B and C enter the queue—which node gets dequeued next in FIFO order?',
    'Remember BFS visits ALL nodes at distance 1 before moving to distance 2. Trace the queue as you reach D and then E.',
  ],
  keywords: ['bfs', 'breadth', 'queue', 'visit', 'order', 'shortest', 'path', 'edge', 'graph', 'a', 'b', 'c', 'd', 'e'],
  misconceptions: [
    {
      id: 'dfs_instead_of_bfs',
      description: 'Explores deep (A, B, D, E, C) like DFS instead of level-by-level with a queue.',
      hintFocus: 'With queue [B, C], after dequeuing B and enqueuing D, the queue is [C, D]—so which node comes out BEFORE D?',
    },
    {
      id: 'duplicate_enqueue',
      description: 'Enqueues node D twice from both B and C because visited was not marked on enqueue.',
      hintFocus: 'Mark a node visited as soon as you enqueue it so C does not enqueue D a second time.',
    },
  ],
  forbiddenBeforeReveal: [/A,\s*B,\s*C,\s*D,\s*E/i, /A-B-D-E,\s*length 3/i, /then \[C,\s*D\]/i],
  extensions: ['What changes if you want ALL shortest paths from A to E (notice A-C-D-E also has length 3)?'],
  visualizer: 'graph',
};

// 8. Bubble sort
const BubbleSortExtraction = z.object({
  arrayAfterPass1: z.array(z.number().int()).optional(),
  comparisons: z.number().int().nullable().optional(),
  swaps: z.number().int().nullable().optional(),
  claimsFullySorted: z.boolean().optional(),
});

export const bubbleSortPack: ProblemPack = {
  id: 'bubble-sort',
  title: 'Bubble Sort',
  conceptCard: {
    objective: 'Trace one full pass of Bubble Sort, tracking adjacent comparisons and swaps.',
    notes: [
      'Compare adjacent pairs (arr[j], arr[j + 1]) from left to right.',
      'Swap whenever arr[j] > arr[j + 1].',
      'After pass 1 on n elements, the largest element bubbles to index n - 1.',
      'Complexity: O(n^2) worst-case time and O(1) space.',
    ],
    importantPoints: [
      'One pass guarantees only the largest element is in its final position—not the entire array.',
      'An array of 5 elements has 4 adjacent comparisons in pass 1.',
    ],
  },
  problem: {
    input: { array: [5, 1, 4, 2, 8] },
    display: 'Array [5, 1, 4, 2, 8].',
    task: 'Show the array after one pass, with the comparisons and swaps.',
    requiredElements: [
      'Resulting array after pass 1',
      'Number of comparisons made',
      'Number of swaps performed',
    ],
  },
  reference: {
    steps: [
      { pair: '(0,1)', compare: '5 > 1', action: 'swap -> [1, 5, 4, 2, 8]' },
      { pair: '(1,2)', compare: '5 > 4', action: 'swap -> [1, 4, 5, 2, 8]' },
      { pair: '(2,3)', compare: '5 > 2', action: 'swap -> [1, 4, 2, 5, 8]' },
      { pair: '(3,4)', compare: '5 < 8', action: 'no swap -> [1, 4, 2, 5, 8]' },
    ],
    finalResult: { arrayAfterPass1: [1, 4, 2, 5, 8], comparisons: 4, swaps: 3 },
    explanation: 'After pass 1: [1, 4, 2, 5, 8]. 4 comparisons, 3 swaps.',
  },
  checkpoints: [
    'Compare all 4 adjacent pairs left to right',
    'Swap only when left > right (3 swaps)',
    'Recognize pass 1 leaves [1, 4, 2, 5, 8] partially sorted',
  ],
  extractionSchema: BubbleSortExtraction,
  extractionSpec:
    '{ "arrayAfterPass1": [number], "comparisons": number | null, "swaps": number | null, "claimsFullySorted": boolean }',
  verify(extracted) {
    const parsed = BubbleSortExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid pass-1 trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.arrayAfterPass1, [1, 4, 2, 5, 8])) covered.push('array after pass 1');
    else missing.push('array after pass 1');
    if (d.comparisons === 4) covered.push('4 comparisons');
    else missing.push('comparison count (4)');
    if (d.swaps === 3) covered.push('3 swaps');
    else missing.push('swap count (3)');
    if (d.claimsFullySorted === true) missing.push('one pass does not fully sort');
    return buildResult(covered, missing, !d.arrayAfterPass1 || d.comparisons == null);
  },
  hintLadder: [
    'Start at indices (0, 1): 5 > 1, so swap them to get [1, 5, 4, 2, 8]. Continue comparing adjacent pairs through (3, 4).',
    'Count every adjacent pair you compared and how many of those pairs needed a swap. Is the array completely sorted after pass 1?',
  ],
  keywords: ['bubble', 'sort', 'pass', 'compare', 'comparison', 'swap', '5', '1', '4', '2', '8', 'adjacent'],
  misconceptions: [
    {
      id: 'one_pass_sorts_all',
      description: 'Assumes one pass of bubble sort fully sorts the array.',
      hintFocus: 'Look closely at [1, 4, 2, 5, 8] after pass 1: are 4 and 2 in sorted order yet?',
    },
    {
      id: 'wrong_counts',
      description: 'Miscounts total adjacent comparisons or swaps in pass 1.',
      hintFocus: 'With 5 elements there are 4 adjacent pairs—check how many of those 4 pairs have left > right.',
    },
  ],
  forbiddenBeforeReveal: [/\[1,\s*4,\s*2,\s*5,\s*8\]/, /4 comparisons,\s*3 swaps/i],
  extensions: ['Trace pass 2 starting from [1, 4, 2, 5, 8]—how many swaps occur now?'],
  visualizer: 'none',
};

// 9. Linked list reversal
const LinkedListExtraction = z.object({
  reversedOrder: z.array(z.string()).optional(),
  savedNextBeforeRewire: z.boolean().optional(),
  overwroteNextTooEarly: z.boolean().optional(),
  returnedHead: z.string().nullable().optional(),
});

export const linkedListReversalPack: ProblemPack = {
  id: 'linked-list-reversal',
  title: 'Linked List Reversal',
  conceptCard: {
    objective: 'Reverse a singly linked list iteratively using prev, cur, and next pointers.',
    notes: [
      'Initialize prev = null and cur = head (node 1).',
      'Each iteration: (1) save next = cur.next, (2) set cur.next = prev, (3) advance prev = cur, (4) advance cur = next.',
      'Loop until cur === null; then return prev as the new head.',
      'Complexity: O(n) time and O(1) space.',
    ],
    importantPoints: [
      'Always save next = cur.next BEFORE overwriting cur.next = prev, or the rest of the list is lost!',
      'At the end, cur is null and prev points to the new head (node 3).',
    ],
  },
  problem: {
    input: { nodes: ['1', '2', '3', 'null'] },
    display: 'Linked list: 1 → 2 → 3 → null.',
    task: 'Reverse it using prev, cur and next.',
    requiredElements: [
      'Initial prev and cur values',
      'Pointer rewiring steps (saving next before cur.next = prev)',
      'Returned new head and resulting list',
    ],
  },
  reference: {
    steps: [
      { step: 'init', prev: null, cur: 1 },
      { step: 1, next: 2, action: '1.next = null, prev = 1, cur = 2' },
      { step: 2, next: 3, action: '2.next = 1, prev = 2, cur = 3' },
      { step: 3, next: null, action: '3.next = 2, prev = 3, cur = null' },
    ],
    finalResult: { head: '3', reversed: ['3', '2', '1'] },
    explanation:
      'Start prev=null, cur=1. Step 1: 1.next=null. Step 2: 2.next=1. Step 3: 3.next=2. Return 3, giving 3 → 2 → 1.',
  },
  checkpoints: [
    'Start with prev = null, cur = 1',
    'Save next = cur.next before rewiring cur.next = prev',
    'Advance prev and cur each iteration',
    'Return prev (node 3) when cur becomes null',
  ],
  extractionSchema: LinkedListExtraction,
  extractionSpec:
    '{ "reversedOrder": ["3", "2", "1"], "savedNextBeforeRewire": boolean, "overwroteNextTooEarly": boolean, "returnedHead": "3" | null }',
  verify(extracted) {
    const parsed = LinkedListExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid pointer trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameStrings(d.reversedOrder, ['3', '2', '1']) && String(d.returnedHead ?? '') === '3') {
      covered.push('reversed list 3 -> 2 -> 1 and head 3');
    } else {
      missing.push('final reversed order and returned head');
    }
    if (d.savedNextBeforeRewire === true && d.overwroteNextTooEarly !== true) {
      covered.push('safe pointer rewiring order');
    } else {
      missing.push('saving next before setting cur.next = prev');
    }
    return buildResult(covered, missing, !d.reversedOrder || d.returnedHead == null);
  },
  hintLadder: [
    'Start with prev = null and cur = 1. Before changing 1.next to null, which node reference must you save first so you do not lose node 2?',
    'Walk through steps 1, 2, and 3 updating (next, cur.next, prev, cur). When cur reaches null, which pointer holds the new head?',
  ],
  keywords: ['linked', 'list', 'reverse', 'reversal', 'prev', 'cur', 'next', 'head', 'null', '1', '2', '3', 'pointer'],
  misconceptions: [
    {
      id: 'overwrites_next_before_saving',
      description: 'Sets cur.next = prev before saving next = cur.next, losing the rest of the list.',
      hintFocus: 'If you overwrite 1.next = null first, how will cur ever reach node 2? Save next = cur.next first.',
    },
    {
      id: 'returns_cur_instead_of_prev',
      description: 'Returns cur (which is null at loop end) instead of prev.',
      hintFocus: 'When the while (cur !== null) loop ends, cur is null—which variable points to node 3?',
    },
  ],
  forbiddenBeforeReveal: [/Return 3,\s*giving 3/i, /Step 3:\s*3\.next=2/i],
  extensions: ['Trace what happens if you reverse an empty list (null) or a single-node list (1 → null).'],
  visualizer: 'none',
};

export const PRACTICE_PACKS: ProblemPack[] = [
  findMaximumPack,
  linearSearchPack,
  twoPointersPack,
  stackBalancedBracketsPack,
  reverseArrayPack,
  slidingWindowPack,
  bfsPack,
  bubbleSortPack,
  linkedListReversalPack,
];
