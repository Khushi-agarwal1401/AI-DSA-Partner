import { ChatRequest, ChatResponse, Phase, UnderstandingLabel } from '@/lib/schema';

const API_BASE = '/api';

function extractSessionId(token: string): string {
  try {
    const [, payload] = token.split('.');
    if (payload) {
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(normalized));
      if (typeof decoded.sid === 'string' && decoded.sid.length > 0) {
        return decoded.sid;
      }
    }
  } catch {
    // Fallback to deterministic token slice
  }
  return token.slice(-24);
}

export function buildIdempotencyKey(sessionToken: string, turnNumber: number): string {
  return `${extractSessionId(sessionToken)}:${turnNumber}`;
}

export class TutorRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'TutorRequestError';
    this.status = status;
  }
}

export async function sendMessage(
  sessionToken: string,
  turnNumber: number,
  message: string,
  action?: 'reveal'
): Promise<ChatResponse> {
  const idempotencyKey = buildIdempotencyKey(sessionToken, turnNumber);

  const request: ChatRequest = {
    sessionToken,
    idempotencyKey,
    message,
    action,
  };

  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new TutorRequestError(error.error || `HTTP ${response.status}`, response.status);
  }

  return response.json();
}

export interface ConceptCardData {
  objective: string;
  notes: string[];
  importantPoints: string[];
}

export interface ProblemData {
  input?: unknown;
  array?: number[];
  target?: number | string;
  display: string;
  task: string;
  requiredElements: string[];
}

export interface PackSummary {
  id: string;
  title: string;
}

export interface SessionInitResponse {
  token: string;
  state: {
    phase: Phase;
    turn: number;
    hintsUsed: number;
    clarificationUsed: boolean;
    pointers: { low: number | null; mid: number | null; high: number | null };
    foundIndex: number | null;
    label: UnderstandingLabel | null;
  };
  packId: string;
  packTitle?: string;
  visualizer?: string;
  availablePacks?: PackSummary[];
  conceptCard: ConceptCardData;
  problem: ProblemData;
}

export async function startNewRun(packId?: string): Promise<SessionInitResponse> {
  const response = await fetch(`${API_BASE}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(packId ? { packId } : {}),
  });

  if (!response.ok) {
    throw new TutorRequestError('Failed to start new run', response.status);
  }

  return response.json();
}

export interface DsaChatResponse {
  topic: string;
  action: 'clarify' | 'hint' | 'summary' | 'answer' | 'reject';
  reply: string;
  conceptCard?: ConceptCardData;
  problem?: ProblemData;
  isFallback?: boolean;
}

export async function sendGeneralDsaMessage(
  message: string,
  topic?: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<DsaChatResponse> {
  const response = await fetch(`${API_BASE}/dsa-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, topic, history }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new TutorRequestError(error.error || `HTTP ${response.status}`, response.status);
  }

  return response.json();
}

export async function checkHealth(): Promise<Record<string, unknown>> {
  const response = await fetch(`${API_BASE}/health`);
  return response.json();
}
