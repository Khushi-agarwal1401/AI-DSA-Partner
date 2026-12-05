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

// 10. Two Sum (Hash Map)
const TwoSumHashMapExtraction = z.object({
  indices: z.array(z.number().int()).optional(),
  complementChecked: z.boolean().optional(),
  usedNestedLoops: z.boolean().optional(),
  mapStatesCorrect: z.boolean().optional(),
});

export const twoSumHashMapPack: ProblemPack = {
  id: 'two-sum-hashmap',
  title: 'Two Sum (Hash Map)',
  conceptCard: {
    objective: 'Find two indices summing to a target in O(n) time using a value-to-index hash map.',
    notes: [
      'Create an empty hash map storing value -> index.',
      'For each index i: compute complement = target - arr[i].',
      'If complement is already in the map, return [map.get(complement), i].',
      'Otherwise store map.set(arr[i], i) and continue.',
      'Complexity: O(n) time and O(n) space.',
    ],
    importantPoints: [
      'Check the map BEFORE inserting the current element so an element is never paired with itself.',
      'Hash map lookup avoids the O(n^2) nested loop brute force.',
    ],
  },
  problem: {
    input: { array: [2, 7, 11, 15], target: 9 },
    display: 'Array [2, 7, 11, 15], target 9.',
    task: 'Find the two indices that sum to 9 in O(n) time using a hash map.',
    requiredElements: [
      'Complement calculation and map lookup at each index',
      'Hash map contents stored after index 0',
      'Final pair of indices',
    ],
  },
  reference: {
    steps: [
      { i: 0, value: 2, complement: 7, action: '7 not in map -> store 2:0' },
      { i: 1, value: 7, complement: 2, action: '2 found at index 0 -> return (0, 1)' },
    ],
    finalResult: { indices: [0, 1], lookups: 2 },
    explanation:
      'Start map={}. At i=0 (2): complement 7 not in map, store 2:0. At i=1 (7): complement 2 found at index 0, return indices (0, 1).',
  },
  checkpoints: [
    'Compute complement = target - arr[i]',
    'Check map before inserting current element',
    'Store value -> index mapping',
    'Return indices (0, 1) in one pass',
  ],
  extractionSchema: TwoSumHashMapExtraction,
  extractionSpec:
    '{ "indices": [number, number], "complementChecked": boolean, "usedNestedLoops": boolean, "mapStatesCorrect": boolean }',
  verify(extracted) {
    const parsed = TwoSumHashMapExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid hash map trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.indices, [0, 1])) covered.push('pair indices (0, 1)');
    else missing.push('final indices (0, 1)');
    if (d.complementChecked === true && d.mapStatesCorrect === true) {
      covered.push('complement & map lookup trace');
    } else {
      missing.push('complement calculation and map update');
    }
    if (d.usedNestedLoops === true) missing.push('O(n) hash map approach instead of nested loops');
    return buildResult(covered, missing, !d.indices || d.complementChecked == null);
  },
  hintLadder: [
    'Start with an empty map {}. At index 0 (value 2), what complement do you need to reach 9, and what do you store in the map?',
    'Now move to index 1 (value 7): what complement do you look up in the map, and what index does the map return?',
  ],
  keywords: ['two sum', 'hash', 'map', 'complement', '2', '7', '11', '15', '9', 'index', 'indices', 'lookup'],
  misconceptions: [
    {
      id: 'brute_force_nested_loops',
      description: 'Uses O(n^2) nested loops instead of an O(n) hash map.',
      hintFocus: 'Instead of checking every pair with nested loops, store each seen value -> index in a hash map and look up target - arr[i].',
    },
    {
      id: 'reuses_same_element',
      description: 'Inserts the current element before checking its complement.',
      hintFocus: 'Check if the complement is already in the map BEFORE storing the current element.',
    },
  ],
  forbiddenBeforeReveal: [/return indices \(0,\s*1\)/i, /store 2:0/i],
  extensions: ['Trace Two Sum with [3, 2, 4] and target 6 to see why checking before inserting prevents pairing index 0 with itself.'],
  visualizer: 'none',
};

// 11. DFS (Depth-First Search)
const DfsExtraction = z.object({
  visitOrder: z.array(z.string()).optional(),
  backtrackedToA: z.boolean().optional(),
  usedBfsOrder: z.boolean().optional(),
});

export const dfsGraphPack: ProblemPack = {
  id: 'dfs-graph',
  title: 'DFS (Depth-First Search)',
  conceptCard: {
    objective: 'Traverse a graph by exploring as deep as possible along each branch before backtracking.',
    notes: [
      'Use recursion (call stack) or an explicit LIFO stack plus a visited set.',
      'Mark the current node visited, then recursively explore its first unvisited neighbor.',
      'Backtrack only when a node has no unvisited neighbors left.',
      'Complexity: O(V + E) time and O(V) space.',
    ],
    importantPoints: [
      'Unlike BFS, DFS finishes the entire branch from B before visiting sibling C.',
      'Always track visited nodes to avoid infinite loops on cycles.',
    ],
  },
  problem: {
    input: { edges: ['A-B', 'A-C', 'B-D', 'C-E'], start: 'A' },
    display: 'Edges: A-B, A-C, B-D, C-E; start A (visit neighbors in alphabetical order).',
    task: 'Trace the DFS visit order starting from A.',
    requiredElements: [
      'Branch followed from A before backtracking',
      'Backtracking step to visit remaining branch',
      'Complete DFS visit order',
    ],
  },
  reference: {
    steps: [
      { step: 1, visit: 'A', action: 'explore first neighbor B' },
      { step: 2, visit: 'B', action: 'go deep to neighbor D' },
      { step: 3, visit: 'D', action: 'dead end -> backtrack to B, then A' },
      { step: 4, visit: 'C', action: 'explore unvisited neighbor C -> go deep to E' },
      { step: 5, visit: 'E', action: 'done' },
    ],
    finalResult: { order: ['A', 'B', 'D', 'C', 'E'] },
    explanation:
      'Start A -> visit B -> go deep to D -> backtrack to A -> visit C -> go deep to E. Visit order: A, B, D, C, E.',
  },
  checkpoints: [
    'Go deep from A -> B -> D first',
    'Backtrack after D has no unvisited neighbors',
    'Explore C -> E next',
  ],
  extractionSchema: DfsExtraction,
  extractionSpec:
    '{ "visitOrder": ["A", ...], "backtrackedToA": boolean, "usedBfsOrder": boolean }',
  verify(extracted) {
    const parsed = DfsExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid DFS order'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameStrings(d.visitOrder, ['A', 'B', 'D', 'C', 'E'])) covered.push('DFS visit order');
    else missing.push('complete DFS visit order');
    if (d.backtrackedToA === true) covered.push('backtracking explanation');
    else missing.push('backtracking after reaching D');
    if (d.usedBfsOrder === true) missing.push('depth-first exploration instead of BFS');
    return buildResult(covered, missing, !d.visitOrder);
  },
  hintLadder: [
    'Starting at A, you pick neighbor B first. In DFS, do you visit C next or go deeper from B?',
    'After reaching D from B, D has no unvisited neighbors. Where do you backtrack, and which nodes are visited next?',
  ],
  keywords: ['dfs', 'depth', 'stack', 'backtrack', 'visit', 'order', 'graph', 'a', 'b', 'c', 'd', 'e'],
  misconceptions: [
    {
      id: 'bfs_instead_of_dfs',
      description: 'Visits A, B, C, D, E level-by-level like BFS instead of going deep.',
      hintFocus: 'DFS explores a full branch before siblings: from B, go to its neighbor before returning to A for C.',
    },
    {
      id: 'incomplete_trace',
      description: 'Lists partial nodes without explaining backtracking.',
      hintFocus: 'Explain where the search backtracks after hitting D.',
    },
  ],
  forbiddenBeforeReveal: [/A,\s*B,\s*D,\s*C,\s*E/i, /backtrack to A -> visit C/i],
  extensions: ['Compare your DFS order with the BFS order on the exact same edges A-B, A-C, B-D, C-E.'],
  visualizer: 'graph',
};

// 12. Queue (FIFO Operations)
const QueueFifoExtraction = z.object({
  dequeuedValue: z.number().int().nullable().optional(),
  frontValue: z.number().int().nullable().optional(),
  finalQueue: z.array(z.number().int()).optional(),
  confusedWithStack: z.boolean().optional(),
});

export const queueFifoPack: ProblemPack = {
  id: 'queue-fifo',
  title: 'Queue (FIFO)',
  conceptCard: {
    objective: 'Trace First-In, First-Out (FIFO) queue operations: enqueue, dequeue, and peek.',
    notes: [
      'enqueue(x) adds x to the back (rear) of the queue.',
      'dequeue() removes and returns the element at the front (oldest item).',
      'peek() inspects the front element without removing it.',
      'Complexity: O(1) per operation with a linked list or circular buffer.',
    ],
    importantPoints: [
      'Queues are FIFO (First-In, First-Out), unlike stacks which are LIFO.',
      'peek() reads the front without modifying the queue.',
    ],
  },
  problem: {
    input: { operations: ['enqueue 4', 'enqueue 7', 'dequeue', 'enqueue 9', 'peek'] },
    display: 'Operations: enqueue 4, enqueue 7, dequeue, enqueue 9, peek.',
    task: 'Trace the queue after each operation and give the peeked front value and final queue.',
    requiredElements: [
      'Which element dequeue removes',
      'Final queue state after all 5 operations',
      'Front value returned by peek',
    ],
  },
  reference: {
    steps: [
      { op: 'enqueue 4', queue: [4] },
      { op: 'enqueue 7', queue: [4, 7] },
      { op: 'dequeue', removed: 4, queue: [7] },
      { op: 'enqueue 9', queue: [7, 9] },
      { op: 'peek', front: 7, queue: [7, 9] },
    ],
    finalResult: { dequeued: 4, front: 7, finalQueue: [7, 9] },
    explanation:
      'enqueue 4 -> [4]; enqueue 7 -> [4, 7]; dequeue removes 4 -> [7]; enqueue 9 -> [7, 9]; peek returns 7. Final queue: [7, 9], front: 7.',
  },
  checkpoints: [
    'Append to back on enqueue',
    'Remove oldest item (front) on dequeue',
    'Peek leaves queue unchanged',
  ],
  extractionSchema: QueueFifoExtraction,
  extractionSpec:
    '{ "dequeuedValue": number | null, "frontValue": number | null, "finalQueue": [number], "confusedWithStack": boolean }',
  verify(extracted) {
    const parsed = QueueFifoExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid queue trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.dequeuedValue === 4) covered.push('dequeued value 4');
    else missing.push('value removed by dequeue');
    if (d.frontValue === 7) covered.push('peek value 7');
    else missing.push('front value returned by peek');
    if (sameNumbers(d.finalQueue, [7, 9])) covered.push('final queue [7, 9]');
    else missing.push('final queue state');
    if (d.confusedWithStack === true) missing.push('FIFO order (not LIFO)');
    return buildResult(covered, missing, d.frontValue == null || !d.finalQueue);
  },
  hintLadder: [
    'After enqueue 4 and enqueue 7, the queue from front to back is [4, 7]. Which element is at the front when dequeue runs?',
    'After removing the front element and running enqueue 9, what remains in the queue and what does peek return?',
  ],
  keywords: ['queue', 'fifo', 'enqueue', 'dequeue', 'peek', 'front', 'back', '4', '7', '9'],
  misconceptions: [
    {
      id: 'lifo_stack_confusion',
      description: 'Removes the most recently added item (7) on dequeue like a stack.',
      hintFocus: 'A queue is First-In, First-Out (FIFO): the item added FIRST leaves first on dequeue.',
    },
    {
      id: 'peek_removes_element',
      description: 'Assumes peek removes the front element.',
      hintFocus: 'peek() only reads the front value without removing it from the queue.',
    },
  ],
  forbiddenBeforeReveal: [/Final queue:\s*\[7,\s*9\]/i, /peek returns 7/i],
  extensions: ['What happens if you call dequeue on an empty queue?'],
  visualizer: 'queue',
};

// 13. Insertion Sort
const InsertionSortExtraction = z.object({
  finalArray: z.array(z.number().int()).optional(),
  totalShifts: z.number().int().nullable().optional(),
  stepTraceCorrect: z.boolean().optional(),
});

export const insertionSortPack: ProblemPack = {
  id: 'insertion-sort',
  title: 'Insertion Sort',
  conceptCard: {
    objective: 'Build a sorted prefix one element at a time by shifting larger elements right.',
    notes: [
      'Start with index 0 as a 1-element sorted prefix.',
      'For each key = arr[i] (i = 1..n-1), shift elements in the sorted prefix > key one position right.',
      'Insert key into the opened gap.',
      'Complexity: O(n^2) worst case, O(n) best case (already sorted), O(1) space.',
    ],
    importantPoints: [
      'Each pass inserts the current key into its exact position within the sorted left prefix.',
      'Count shifts accurately: elements greater than key move right by 1.',
    ],
  },
  problem: {
    input: { array: [8, 3, 5, 2] },
    display: 'Array [8, 3, 5, 2].',
    task: 'Trace each insertion step into the sorted prefix and count total shifts.',
    requiredElements: [
      'Array state after inserting 3, 5, and 2',
      'Number of element shifts per step and total shifts',
    ],
  },
  reference: {
    steps: [
      { insert: 3, arrayAfter: [3, 8, 5, 2], shifts: 1 },
      { insert: 5, arrayAfter: [3, 5, 8, 2], shifts: 1 },
      { insert: 2, arrayAfter: [2, 3, 5, 8], shifts: 3 },
    ],
    finalResult: { sorted: [2, 3, 5, 8], shifts: 5 },
    explanation:
      'Start [8]. Insert 3 -> [3, 8, 5, 2] (1 shift). Insert 5 -> [3, 5, 8, 2] (1 shift). Insert 2 -> [2, 3, 5, 8] (3 shifts). Total: 5 shifts.',
  },
  checkpoints: [
    'Insert 3 before 8 (1 shift)',
    'Insert 5 between 3 and 8 (1 shift)',
    'Shift 8, 5, 3 right to insert 2 (3 shifts)',
    'Total 5 shifts',
  ],
  extractionSchema: InsertionSortExtraction,
  extractionSpec:
    '{ "finalArray": [number], "totalShifts": number | null, "stepTraceCorrect": boolean }',
  verify(extracted) {
    const parsed = InsertionSortExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid insertion sort trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.finalArray, [2, 3, 5, 8])) covered.push('sorted array [2, 3, 5, 8]');
    else missing.push('final sorted array');
    if (d.totalShifts === 5) covered.push('5 total shifts');
    else missing.push('total shift count (5)');
    if (d.stepTraceCorrect === true) covered.push('step-by-step prefix insertions');
    else missing.push('intermediate array after each insertion');
    return buildResult(covered, missing, !d.finalArray || d.totalShifts == null);
  },
  hintLadder: [
    'Begin with [8] sorted. Insert key = 3: how many elements shift right, and what does the array look like?',
    'Next insert 5 into [3, 8], then insert 2 into the 3-element sorted prefix. Add up all shifts across the 3 insertions.',
  ],
  keywords: ['insertion', 'sort', 'shift', 'prefix', 'key', '8', '3', '5', '2', 'sorted'],
  misconceptions: [
    {
      id: 'wrong_shift_count',
      description: 'Miscounts shifts when inserting elements into the sorted prefix.',
      hintFocus: 'Count how many elements in the sorted left part are larger than the current key at each step.',
    },
    {
      id: 'incomplete_trace',
      description: 'Gives the final sorted array without showing the intermediate prefix steps.',
      hintFocus: 'Show the array state after inserting 3, after 5, and after 2.',
    },
  ],
  forbiddenBeforeReveal: [/Total:\s*5 shifts/i, /Insert 2 -> \[2,\s*3,\s*5,\s*8\]/i],
  extensions: ['How many shifts would Insertion Sort perform if [8, 3, 5, 2] were already sorted as [2, 3, 5, 8]?'],
  visualizer: 'none',
};

// 14. Recursion (Factorial)
const RecursionFactorialExtraction = z.object({
  result: z.number().int().nullable().optional(),
  callCount: z.number().int().nullable().optional(),
  baseCaseIdentified: z.boolean().optional(),
  missingBaseCase: z.boolean().optional(),
});

export const factorialRecursionPack: ProblemPack = {
  id: 'factorial-recursion',
  title: 'Recursion (Factorial)',
  conceptCard: {
    objective: 'Trace recursive function calls down to the base case and unwind return values.',
    notes: [
      'Recurrence: fact(n) = n * fact(n - 1).',
      'Base case: fact(0) = 1.',
      'Each recursive call pauses on the call stack until the subcall returns.',
      'Complexity: O(n) time and O(n) call stack space.',
    ],
    importantPoints: [
      'Without the base case fact(0) = 1, recursion never stops (or multiplying by 0 ruins the product).',
      'fact(4) makes 5 total calls: n = 4, 3, 2, 1, 0.',
    ],
  },
  problem: {
    input: { n: 4, formula: 'fact(n) = n * fact(n - 1), fact(0) = 1' },
    display: 'Compute fact(4) where fact(n) = n * fact(n - 1) and fact(0) = 1.',
    task: 'Trace the call stack down to the base case and unwind back up to fact(4).',
    requiredElements: [
      'Sequence of recursive calls down to base case',
      'Base case value fact(0)',
      'Unwound return values, final answer, and total calls',
    ],
  },
  reference: {
    steps: [
      { down: 'fact(4) -> fact(3) -> fact(2) -> fact(1) -> fact(0)' },
      { base: 'fact(0) = 1' },
      { up: 'fact(1)=1, fact(2)=2, fact(3)=6, fact(4)=24' },
    ],
    finalResult: { result: 24, callCount: 5 },
    explanation:
      'Calls: fact(4)->fact(3)->fact(2)->fact(1)->fact(0). Base case fact(0)=1. Unwind: fact(1)=1, fact(2)=2, fact(3)=6, fact(4)=24. 5 calls.',
  },
  checkpoints: [
    'Trace 5 calls down to fact(0)',
    'Evaluate base case fact(0) = 1',
    'Multiply return values during stack unwinding',
  ],
  extractionSchema: RecursionFactorialExtraction,
  extractionSpec:
    '{ "result": number | null, "callCount": number | null, "baseCaseIdentified": boolean, "missingBaseCase": boolean }',
  verify(extracted) {
    const parsed = RecursionFactorialExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid recursion trace'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (d.result === 24) covered.push('final value 24');
    else missing.push('final return value for fact(4)');
    if (d.callCount === 5) covered.push('5 total calls');
    else missing.push('total function calls including fact(0)');
    if (d.baseCaseIdentified === true && d.missingBaseCase !== true) {
      covered.push('base case fact(0) = 1');
    } else {
      missing.push('base case fact(0) = 1');
    }
    return buildResult(covered, missing, d.result == null || d.callCount == null);
  },
  hintLadder: [
    'Write out every recursive call starting from fact(4) until you reach the base case. How many calls are on the stack at the deepest point?',
    'Once fact(0) returns 1, multiply back up: what does fact(1), fact(2), fact(3), and finally fact(4) return?',
  ],
  keywords: ['recursion', 'recursive', 'factorial', 'fact', 'base case', 'stack', 'unwind', 'call', '4', '0'],
  misconceptions: [
    {
      id: 'missing_base_case',
      description: 'Stops at 0 or forgets that fact(0) = 1.',
      hintFocus: 'Check the base case rule: fact(0) = 1, not 0—otherwise multiplying by 0 would make every answer 0.',
    },
    {
      id: 'off_by_one_calls',
      description: 'Counts 4 calls instead of 5 (forgets the base case call fact(0)).',
      hintFocus: 'Count all calls from fact(4) down to fact(0) inclusive.',
    },
  ],
  forbiddenBeforeReveal: [/fact\(4\)\s*=\s*24/i, /5 calls/i],
  extensions: ['What happens to call-stack memory if you call fact(-1) without checking for negative inputs?'],
  visualizer: 'stack',
};

// 15. Dynamic Programming (Fibonacci)
const FibonacciDpExtraction = z.object({
  table: z.array(z.number().int()).optional(),
  result: z.number().int().nullable().optional(),
  usedBottomUp: z.boolean().optional(),
});

export const fibonacciDpPack: ProblemPack = {
  id: 'fibonacci-dp',
  title: 'Dynamic Programming (Fibonacci)',
  conceptCard: {
    objective: 'Compute Fibonacci bottom-up with tabulation so each subproblem is solved once.',
    notes: [
      'Base cases: dp[0] = 0, dp[1] = 1.',
      'Transition for i = 2..n: dp[i] = dp[i - 1] + dp[i - 2].',
      'Fill dp sequentially from 2 up to n so overlapping subproblems are reused.',
      'Complexity: O(n) time and O(n) space (vs O(2^n) naive recursion).',
    ],
    importantPoints: [
      'Tabulation eliminates repeated subproblem work like recomputing fib(2) multiple times.',
      'Keep base cases accurate: dp[0] = 0 and dp[1] = 1.',
    ],
  },
  problem: {
    input: { n: 5, recurrence: 'dp[i] = dp[i-1] + dp[i-2], dp[0]=0, dp[1]=1' },
    display: 'Compute dp[5] bottom-up with dp[0] = 0, dp[1] = 1, dp[i] = dp[i-1] + dp[i-2].',
    task: 'Fill the DP table from dp[0] to dp[5] and state dp[5].',
    requiredElements: [
      'All values dp[0] through dp[5]',
      'Why tabulation avoids redundant work',
      'Final value dp[5]',
    ],
  },
  reference: {
    steps: [
      { index: 0, value: 0 },
      { index: 1, value: 1 },
      { index: 2, value: 1 },
      { index: 3, value: 2 },
      { index: 4, value: 3 },
      { index: 5, value: 5 },
    ],
    finalResult: { table: [0, 1, 1, 2, 3, 5], result: 5 },
    explanation: 'dp[0]=0, dp[1]=1, dp[2]=1, dp[3]=2, dp[4]=3, dp[5]=5. Table: [0, 1, 1, 2, 3, 5]. Result: 5.',
  },
  checkpoints: [
    'Initialize dp[0] = 0, dp[1] = 1',
    'Fill dp[2..5] sequentially using previous two table entries',
    'Obtain dp[5] = 5',
  ],
  extractionSchema: FibonacciDpExtraction,
  extractionSpec:
    '{ "table": [number], "result": number | null, "usedBottomUp": boolean }',
  verify(extracted) {
    const parsed = FibonacciDpExtraction.safeParse(extracted ?? {});
    if (!parsed.success) return buildResult([], ['valid DP table'], true);
    const d = parsed.data;
    const covered: string[] = [];
    const missing: string[] = [];
    if (sameNumbers(d.table, [0, 1, 1, 2, 3, 5])) covered.push('DP table [0..5]');
    else missing.push('complete DP table from dp[0] to dp[5]');
    if (d.result === 5) covered.push('dp[5] = 5');
    else missing.push('final value dp[5]');
    if (d.usedBottomUp === true) covered.push('bottom-up tabulation');
    else missing.push('bottom-up reuse of prior entries');
    return buildResult(covered, missing, !d.table || d.result == null);
  },
  hintLadder: [
    'Start your table with dp[0] = 0 and dp[1] = 1. Using dp[i] = dp[i-1] + dp[i-2], what are dp[2] and dp[3]?',
    'Continue filling dp[4] and dp[5] using the values already in the table, and list the full table.',
  ],
  keywords: ['dp', 'dynamic programming', 'fibonacci', 'tabulation', 'memo', 'table', 'dp[0]', 'dp[5]', 'recurrence'],
  misconceptions: [
    {
      id: 'off_by_one_base',
      description: 'Starts dp[0] = 1 instead of 0, shifting the Fibonacci sequence.',
      hintFocus: 'Check the given base cases carefully: dp[0] = 0 and dp[1] = 1.',
    },
    {
      id: 'recomputes_exponentially',
      description: 'Expands a naive recursive tree instead of reusing table values.',
      hintFocus: 'Each dp[i] should directly read the already-computed dp[i-1] and dp[i-2] in O(1).',
    },
  ],
  forbiddenBeforeReveal: [/dp\[5\]\s*=\s*5/i, /\[0,\s*1,\s*1,\s*2,\s*3,\s*5\]/],
  extensions: ['How could you optimize the space of bottom-up Fibonacci DP from O(n) down to O(1)?'],
  visualizer: 'none',
};

export const MORE_PRACTICE_PACKS: ProblemPack[] = [
  twoSumHashMapPack,
  dfsGraphPack,
  queueFifoPack,
  insertionSortPack,
  factorialRecursionPack,
  fibonacciDpPack,
];
