import { z } from 'zod';

export interface VerifyResult {
  correct: boolean;
  covered: string[];
  missing: string[];
  essentialMissing: boolean;
}

export interface ProblemPack {
  id: string;
  title: string;
  conceptCard: {
    objective: string;
    notes: string[];
    importantPoints: string[];
  };
  problem: {
    input: unknown;
    display: string;
    task: string;
    requiredElements: string[];
  };
  reference: {
    steps: Record<string, unknown>[];
    finalResult: Record<string, unknown>;
    explanation: string;
  };
  checkpoints: string[];
  extractionSchema: z.ZodTypeAny;
  extractionSpec?: string; // JSON field guide passed to the model for this pack
  verify(extracted: unknown): VerifyResult;
  hintLadder: [string, string];
  keywords?: string[]; // deterministic off-topic allow-list for this topic
  misconceptions: { id: string; description: string; hintFocus: string }[];
  forbiddenBeforeReveal: RegExp[];
  extensions: string[];
  visualizer?: 'array-pointers' | 'stack' | 'queue' | 'tree' | 'graph' | 'none';
}
