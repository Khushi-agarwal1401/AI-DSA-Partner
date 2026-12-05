import { z } from 'zod';

export const ChatRequest = z.object({
  sessionToken: z.string(),
  idempotencyKey: z.string(),
  // Length is enforced by validateChatRequest so the API can return the
  // specific "Message exceeds 1000 characters" error from the contract.
  message: z.string(),
  action: z.enum(['reveal']).optional(),
});

export type ChatRequest = z.infer<typeof ChatRequest>;

export type Phase = 'awaiting' | 'clarified' | 'hint1' | 'hint2' | 'complete' | 'revealed';

export type UnderstandingLabel = 'Demonstrated Understanding' | 'Developing' | 'Getting Started';

export const HistoryEntrySchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().max(300),
});

export type HistoryEntry = z.infer<typeof HistoryEntrySchema>;

export const SessionStateSchema = z.object({
  sid: z.string(),
  packId: z.string().optional(),
  phase: z.enum(['awaiting', 'clarified', 'hint1', 'hint2', 'complete', 'revealed']),
  turn: z.number().int().min(0).max(3),
  hintsUsed: z.number().int().min(0).max(2),
  clarificationUsed: z.boolean(),
  pointers: z.object({
    low: z.number().nullable(),
    mid: z.number().nullable(),
    high: z.number().nullable(),
  }),
  foundIndex: z.number().nullable(),
  label: z.enum(['Demonstrated Understanding', 'Developing', 'Getting Started']).nullable(),
  exp: z.number().int(),
  // Token-carried fallback history when KV is unavailable (last 3 exchanges).
  history: z.array(HistoryEntrySchema).max(6).optional(),
});

export type SessionState = z.infer<typeof SessionStateSchema>;

export const ChatResponse = z.object({
  token: z.string(),
  state: z.object({
    phase: z.enum(['awaiting', 'clarified', 'hint1', 'hint2', 'complete', 'revealed']),
    turn: z.number().int().min(0).max(3),
    hintsUsed: z.number().int().min(0).max(2),
    clarificationUsed: z.boolean(),
    pointers: z.object({
      low: z.number().nullable(),
      mid: z.number().nullable(),
      high: z.number().nullable(),
    }),
    foundIndex: z.number().nullable(),
    label: z.enum(['Demonstrated Understanding', 'Developing', 'Getting Started']).nullable(),
  }),
  tutor: z.object({
    action: z.enum(['clarify', 'hint', 'answer', 'summary', 'reject']),
    text: z.string(),
    isFallback: z.boolean().optional(),
  }),
  assessment: z
    .object({
      level: z.enum(['Demonstrated Understanding', 'Developing', 'Getting Started']),
      evidence: z.string(),
      misconceptions: z.array(z.string()),
      nextStep: z.string(),
      referenceSteps: z.array(z.record(z.string(), z.unknown())).optional(),
    })
    .nullable(),
});

export type ChatResponse = z.infer<typeof ChatResponse>;

export const SessionTokenPayload = z.object({
  sid: z.string(),
  packId: z.string().optional(),
  phase: z.enum(['awaiting', 'clarified', 'hint1', 'hint2', 'complete', 'revealed']),
  turn: z.number().int().min(0).max(3),
  hintsUsed: z.number().int().min(0).max(2),
  clarificationUsed: z.boolean(),
  pointers: z.object({
    low: z.number().nullable(),
    mid: z.number().nullable(),
    high: z.number().nullable(),
  }),
  foundIndex: z.number().nullable(),
  label: z.enum(['Demonstrated Understanding', 'Developing', 'Getting Started']).nullable(),
  exp: z.number().int(),
  history: z.array(HistoryEntrySchema).max(6).optional(), // fallback history
});

export type SessionTokenPayload = z.infer<typeof SessionTokenPayload>;