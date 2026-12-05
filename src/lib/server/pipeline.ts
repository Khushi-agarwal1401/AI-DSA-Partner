import { SessionState, ChatResponse, HistoryEntry } from '@/lib/schema';
import { verifyToken, issueToken, createInitialState } from './session';
import {
  checkIdempotency,
  storeIdempotencyResponse,
  releaseIdempotencyLock,
  clearIdempotency,
} from './idempotency';
import { validateChatRequest } from './validate';
import { runRuleChecks } from './rules';
import { buildPrompt } from './prompt';
import { complete } from './providers';
import { validateTurnAnalysis, type TurnAnalysis } from './analysis';
import { filterOutput } from './outputFilter';
import { runController, type ControllerResult } from './controller';
import { getFallback } from './fallbacks';
import { getActivePack, getPackById } from '@/lib/packs';
import type { ProblemPack } from '@/lib/packs/types';

// In-memory dialogue history store (KV replacement). The signed token also
// carries the same bounded history, so a cold serverless instance can recover.
type HistoryRecord = { entries: HistoryEntry[]; expires: number };
const historyStore = new Map<string, HistoryRecord>();
const HISTORY_TTL = 60 * 60 * 1000; // 60 minutes
const HISTORY_MAX_ENTRIES = 6; // last 3 learner/tutor exchanges
const HISTORY_MAX_CHARS = 300;

function trimHistory(entries: HistoryEntry[]): HistoryEntry[] {
  return entries.slice(-HISTORY_MAX_ENTRIES).map((entry) => ({
    role: entry.role,
    content: entry.content.slice(0, HISTORY_MAX_CHARS),
  }));
}

function getHistory(sid: string, tokenHistory?: HistoryEntry[]): HistoryEntry[] {
  const record = historyStore.get(sid);
  if (record && record.expires > Date.now()) {
    return record.entries;
  }
  if (record) historyStore.delete(sid);
  return trimHistory(tokenHistory ?? []);
}

function setHistory(sid: string, entries: HistoryEntry[]): void {
  historyStore.set(sid, {
    entries: trimHistory(entries),
    expires: Date.now() + HISTORY_TTL,
  });
}

function clearHistory(sid: string): void {
  historyStore.delete(sid);
  misconceptionStore.delete(sid);
}

const misconceptionStore = new Map<string, string[]>();

function recordMisconception(sid: string, misconception: string): string[] {
  const prev = misconceptionStore.get(sid) ?? [];
  if (misconception !== 'none' && !prev.includes(misconception)) {
    const updated = [...prev, misconception];
    misconceptionStore.set(sid, updated);
    return updated;
  }
  return prev;
}

// Rate limiting (simple in-memory)
const rateLimitStore = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 30; // 30 requests per minute per IP/session

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || entry.reset < now) {
    rateLimitStore.set(key, { count: 1, reset: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count++;
  return true;
}

/** Server-derived cache key from docs: idem:{sid}:{turn}. */
function idempotencyKeyFor(sid: string, turn: number): string {
  return `idem:${sid}:${turn}`;
}

function parseJsonResponse(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');
  return JSON.parse(cleaned);
}

function emptyAnalysis(): TurnAnalysis {
  return {
    extracted: {},
    intent: 'help',
    misconception: 'none',
    clarifyingQuestion: null,
    hintText: '',
    evidence: '',
    nextStep: '',
  };
}

function traceEvidence(extracted: Record<string, unknown>): string | null {
  const mids = Array.isArray(extracted.mids) ? extracted.mids.join(', ') : null;
  const finalIndex = typeof extracted.finalIndex === 'number' ? extracted.finalIndex : null;
  const inspected = typeof extracted.inspectedCount === 'number' ? extracted.inspectedCount : null;

  if (mids === null && finalIndex === null && inspected === null) return null;

  return `Your trace: mids ${mids ?? '—'}, final index ${finalIndex ?? '—'}, ${inspected ?? '—'} mids inspected, updates ${
    extracted.updatesCorrect === true ? 'correct' : 'incomplete'
  }.`;
}

function formatStepLine(step: Record<string, unknown>, idx: number): string {
  const fields = Object.entries(step)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? `[${v.join(',')}]` : String(v)}`)
    .join(', ');
  return `${idx + 1}. ${fields}`;
}

function formatBriefSolution(pack: ProblemPack): string {
  const stepLines = pack.reference.steps
    .map((step, idx) => formatStepLine(step, idx))
    .join('\n');
  const takeaway = pack.conceptCard.importantPoints[0] ?? pack.conceptCard.objective;

  return [
    `Brief Solution — ${pack.title}:`,
    pack.reference.explanation,
    '',
    'Step-by-step trace:',
    stepLines,
    '',
    `Key idea: ${takeaway}`,
  ].join('\n');
}

function selectTutorText(
  pack: ProblemPack,
  analysis: TurnAnalysis,
  controllerResult: ControllerResult,
  ruleHitType: string | null,
  ruleHitText: string | null,
  phaseAfter: SessionState['phase']
): string {
  const briefSolution = formatBriefSolution(pack);

  if (ruleHitType) {
    if (controllerResult.isRevealed) {
      if (ruleHitType === 'reveal') {
        return briefSolution;
      }
      return `${ruleHitText ?? ''}\n\nThat was your final turn, so here is the brief worked solution:\n${briefSolution}`.trim();
    }
    return ruleHitText ?? briefSolution;
  }

  switch (controllerResult.allowedAction) {
    case 'clarify':
      return analysis.clarifyingQuestion?.trim() || pack.hintLadder[0];
    case 'hint':
      return (
        analysis.hintText.trim() ||
        (phaseAfter === 'hint2' ? pack.hintLadder[1] : pack.hintLadder[0])
      );
    case 'summary':
      return (
        analysis.evidence.trim() ||
        `Your trace matches the reference. ${pack.reference.explanation}`
      );
    case 'answer':
      return briefSolution;
    default:
      return analysis.hintText.trim() || pack.hintLadder[0];
  }
}

function pickNextStep(
  pack: ProblemPack,
  analysis: TurnAnalysis,
  misconceptions: string[],
  isRevealed: boolean,
  finished: boolean
): string {
  const latestMisconception = misconceptions[misconceptions.length - 1];
  if (latestMisconception) {
    const match = pack.misconceptions.find((item) => item.id === latestMisconception);
    if (match) return match.hintFocus;
  }

  if (isRevealed) {
    return (
      pack.misconceptions[0]?.hintFocus ||
      analysis.nextStep ||
      'Review the Concept Card steps and try a fresh trace.'
    );
  }

  if (finished) {
    return pack.extensions[0] || analysis.nextStep || 'Review the Concept Card and try a new trace.';
  }

  return (
    analysis.nextStep || pack.extensions[0] || 'Review the Concept Card and try a new trace.'
  );
}

export async function processChatTurn(
  sessionToken: string,
  idempotencyKey: string,
  message: string,
  action?: 'reveal',
  clientIp?: string
): Promise<ChatResponse> {
  const startedAt = Date.now();

  // Rate limiting (per IP, then per session once the token is verified).
  if (!checkRateLimit(`ip:${clientIp || 'unknown'}`)) {
    throw new Error('RATE_LIMITED');
  }

  // Verify session token
  let state: SessionState;
  try {
    state = await verifyToken(sessionToken);
  } catch {
    throw new Error('UNAUTHORIZED');
  }

  if (!checkRateLimit(`sid:${state.sid}`)) {
    throw new Error('RATE_LIMITED');
  }

  // Idempotency is keyed by the server-derived sid + next turn, so a client
  // cannot collide another session's cache entry.
  const requestKey = idempotencyKeyFor(state.sid, state.turn + 1);

  let cachedResponse: ChatResponse | null = null;

  try {
    const result = await checkIdempotency(requestKey);
    if (result) {
      cachedResponse = result.cached;
    }
  } catch (e) {
    if (e instanceof Error && e.message === 'CONCURRENT_REQUEST') {
      throw new Error('CONCURRENT_REQUEST');
    }
  }

  if (cachedResponse) {
    return cachedResponse;
  }

  // Check if session is already complete
  if (state.phase === 'complete' || state.phase === 'revealed') {
    clearIdempotency(requestKey);
    throw new Error('SESSION_FINISHED');
  }

  // Validate request
  const validation = validateChatRequest({ sessionToken, idempotencyKey, message, action });
  if (!validation.success) {
    clearIdempotency(requestKey);
    throw new Error(`VALIDATION_ERROR:${validation.error}:${validation.status}`);
  }

  try {
    const pack = (state.packId ? getPackById(state.packId) : undefined) ?? getActivePack();
    const sanitizedMessage = validation.data.message;
    const history = getHistory(state.sid, state.history);

    // Run deterministic rule checks
    const ruleHit = runRuleChecks(sanitizedMessage, action, state, pack);
    let ruleHitType: string | null = null;
    let ruleHitText: string | null = null;
    let analysis = emptyAnalysis();
    let isFallback = false;
    let providerUsed = 'none';
    let retryCount = 0;
    let validationResult = 'success';
    let detectedMisconception = 'none';

    if (ruleHit) {
      ruleHitType = ruleHit.type;
      ruleHitText =
        ruleHit.type === 'reveal' ? formatBriefSolution(pack) : ruleHit.text;
    } else {
      // Normal LLM flow: one call per turn, with one stricter retry when the
      // provider returns invalid JSON or a payload that fails TurnAnalysis.
      const prompt = buildPrompt(state, sanitizedMessage, history, pack);

      try {
        let analysisReady = false;
        let lastOutputError = '';

        for (let attempt = 0; attempt < 2 && !analysisReady; attempt++) {
          const callPrompt =
            attempt === 0
              ? prompt
              : prompt +
                '\n\nIMPORTANT: Respond ONLY with valid JSON matching the TurnAnalysis schema. No extra text or code fences.';

          const { text, provider } = await complete(callPrompt);
          providerUsed = provider;

          try {
            const parsed = parseJsonResponse(text);
            const outputValidation = validateTurnAnalysis(pack, parsed);

            if (outputValidation.valid) {
              analysis = outputValidation.data;
              detectedMisconception = analysis.misconception;
              analysisReady = true;
              validationResult = attempt === 0 ? 'success' : 'retry_success';
            } else {
              lastOutputError = outputValidation.error;
              retryCount = 1;
            }
          } catch (error) {
            lastOutputError =
              error instanceof Error ? error.message : 'invalid JSON response';
            retryCount = 1;
          }

          if (!analysisReady && attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
        }

        if (!analysisReady) {
          throw new Error(`Output validation failed: ${lastOutputError}`);
        }
      } catch (error) {
        // Provider failed - use clearly labelled fallback. Log only the error
        // message (never the learner text or credentials).
        console.error(
          '[llm-error]',
          error instanceof Error ? error.message : 'unknown provider error'
        );
        validationResult = 'fallback';
        analysis = getFallback(state.phase, true, pack);
        isFallback = true;
      }
    }

    // Run controller to get next state
    const controllerResult = runController(state, analysis, ruleHitType, pack);

    // Build new state
    const newState: SessionState = {
      ...state,
      ...controllerResult.nextState,
      turn: controllerResult.nextState.turn ?? state.turn + 1,
    };

    // The controller owns text selection; reveal uses the canonical pack text.
    let tutorText = selectTutorText(
      pack,
      analysis,
      controllerResult,
      ruleHitType,
      ruleHitText,
      newState.phase
    );

    // Never surface prompt fragments or credentials; suppress answer leaks
    // while the learner is still working. Curated rule/fallback text is safe.
    if (!ruleHitType && !isFallback) {
      tutorText = filterOutput(tutorText, newState.phase, pack);
    }

    // Carry bounded history in both the store and the signed token.
    const updatedHistory = trimHistory([
      ...history,
      { role: 'user', content: sanitizedMessage },
      { role: 'assistant', content: tutorText },
    ]);
    newState.history = updatedHistory;

    // Issue new token
    const newToken = await issueToken(newState);

    // Build response
    const finished = controllerResult.isComplete || controllerResult.isRevealed;
    const runMisconceptions = recordMisconception(state.sid, detectedMisconception);
    const evidence =
      analysis.evidence.trim() ||
      traceEvidence(analysis.extracted as Record<string, unknown>) ||
      (controllerResult.isRevealed
        ? 'The reference solution was revealed.'
        : 'Your trace matched the reference solution.');

    const response: ChatResponse = {
      token: newToken,
      state: {
        phase: newState.phase,
        turn: newState.turn,
        hintsUsed: newState.hintsUsed,
        clarificationUsed: newState.clarificationUsed,
        pointers: newState.pointers,
        foundIndex: newState.foundIndex,
        label: newState.label,
      },
      tutor: {
        action: controllerResult.allowedAction,
        text: tutorText,
        isFallback,
      },
      assessment: finished
        ? {
            level: controllerResult.label!,
            evidence,
            misconceptions: runMisconceptions,
            nextStep: pickNextStep(
              pack,
              analysis,
              runMisconceptions,
              controllerResult.isRevealed,
              true
            ),
            referenceSteps: pack.reference.steps,
          }
        : null,
    };

    // Store in idempotency cache and history
    await storeIdempotencyResponse(requestKey, response);
    setHistory(state.sid, updatedHistory);
    await releaseIdempotencyLock(requestKey);

    // Structured per-turn log; learner text only at LOG_LEVEL=debug.
    const logEntry: Record<string, unknown> = {
      hashedSessionId: hashSessionId(state.sid),
      pack: pack.id,
      turn: newState.turn,
      phaseBefore: state.phase,
      phaseAfter: newState.phase,
      inputClass: ruleHitType || 'llm',
      ruleHit: ruleHitType,
      provider: providerUsed,
      latencyMs: Date.now() - startedAt,
      retries: retryCount,
      validationResult,
      misconception: detectedMisconception,
    };
    if (process.env.LOG_LEVEL === 'debug') {
      logEntry.learnerText = sanitizedMessage;
    }
    console.log(JSON.stringify(logEntry));

    return response;
  } catch (error) {
    // Do not leave a processing lock or an empty cache entry behind.
    clearIdempotency(requestKey);
    throw error;
  }
}

export async function createSession(
  packId?: string
): Promise<{ token: string; state: SessionState }> {
  const sid = crypto.randomUUID();
  const pack = packId ? getPackById(packId) ?? getActivePack() : getActivePack();
  const state = createInitialState(sid, pack.id);
  const token = await issueToken(state);
  clearHistory(sid);
  return { token, state };
}

// Test helper: isolates in-memory state between test cases. In production the
// same data would live in Vercel KV/Upstash with TTLs.
export function resetPipelineStores(): void {
  historyStore.clear();
  misconceptionStore.clear();
  rateLimitStore.clear();
}

function hashSessionId(sid: string): string {
  // Simple hash for logging
  let hash = 0;
  for (let i = 0; i < sid.length; i++) {
    hash = (hash << 5) - hash + sid.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}
