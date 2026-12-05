# AI Socratic Tutor for Binary Search

An AI-powered Socratic tutor that teaches binary search through guided dialogue. Built for the "Teach, Don't Tell" challenge.

## Purpose

- Guides learners through binary search instead of giving away the answer.
- Enforces the judged limits in server code: **3 turns**, **2 progressive hints**, **1 neutral clarification**, and automatic reveal on Turn 3.
- Extracts the learner's trace, diagnoses misconceptions, and returns evidence-based labels: `Demonstrated Understanding`, `Developing`, `Getting Started`.
- Handles empty, off-topic, and prompt-injection input deterministically, with no model call.
- Keeps the array `[3, 8, 12, 17, 23, 31, 38, 42, 56]` and target `31` visible at all times without pre-filling `low`, `high`, or `mid`.

## Stack

- **Framework:** Next.js 16.5 (App Router, Node.js runtime)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion (`MotionConfig reducedMotion="user"`)
- **State:** Zustand
- **Validation:** Zod
- **Sessions:** `jose` (HMAC-SHA256 JWT, 60-minute expiry)
- **Providers:** Gemini 2.5 Flash (primary), Groq `openai/gpt-oss-20b` (fallback)
- **Icons:** Lucide React

## Architecture

The browser only renders server state. Every limit, label, and reveal decision is computed in server code:

```text
src/lib/packs/                 ProblemPack definitions + ENABLED_PACKS registry
  types.ts                     ProblemPack / VerifyResult interfaces
  binary-search.ts             Concept card, problem, reference trace, verify()
  index.ts                     Active-pack registry
src/lib/server/
  pipeline.ts                  8-step turn pipeline, history, rate limits
  analysis.ts                  TurnAnalysis schema + model-output validation
  controller.ts                Pure FSM: turns, hints, clarification, reveal
  labels.ts                    Deterministic understanding labels
  rules.ts                     Reveal / empty / off-topic / injection checks
  prompt.ts                    5-block prompt assembly from the active pack
  validate.ts                  NFKC cleanup, zero-width/HTML stripping, 1000-char cap
  outputFilter.ts              Prompt-leak, credential, and pre-reveal guards
  idempotency.ts               10-minute cache + 30-second lock
  session.ts                   Signed JWT issue/verify
  providers/                   Gemini, Groq, retry + fallback adapter
  fallbacks.ts                 Clearly labelled provider-failure responses
src/app/api/{session,chat,health}/route.ts
```

The judged deployment uses `ENABLED_PACKS=binary-search`. Additional packs can be added under `src/lib/packs/` without changing the controller, security layer, or UI shell.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template and add your own server-side keys:

   ```bash
   cp .env.example .env.local
   ```

   Required variables:

   - `GEMINI_API_KEY` — Google Gemini API key (free tier)
   - `GROQ_API_KEY` — Groq API key (free tier, fallback)
   - `SESSION_SECRET` — random string for JWT signing (min 32 chars)
   - `LLM_PRIMARY` — `gemini` or `groq` (default: `gemini`)
   - `ENABLED_PACKS` — `binary-search` for the judged deployment
   - `KV_REST_API_URL` / `KV_REST_API_TOKEN` — optional durable KV; when absent, the app uses bounded in-memory stores plus token-carried history

3. Run locally:

   ```bash
   npm run dev
   ```

4. Production checks:

   ```bash
   npm run build
   npm test
   ```

## AI Integration

- **Primary:** `gemini-2.5-flash`, temperature `0`, max `400` output tokens, JSON MIME mode, `8 s` timeout.
- **Fallback:** `openai/gpt-oss-20b` on Groq, temperature `0`, max `400` tokens, low reasoning effort, `8 s` timeout.
- **Retries:** provider failures are retried once after `500 ms`; invalid JSON or a payload that fails `TurnAnalysis` gets one stricter retry after `500 ms`, then the fallback provider, then a clearly labelled rule-based response with `isFallback: true`.
- **One LLM call per turn** (plus at most one stricter retry when output validation fails). The server tells the model which hint level is allowed; the controller decides the actual transition.
- Model IDs were verified live on 2026-12-05: Gemini and Groq both returned valid `TurnAnalysis` payloads, and all six judged scenarios passed against live providers.

### Prompt Structure (5 ordered blocks)

1. **System** — Socratic role, pack-only grounding, JSON schema, injection and no-early-reveal rules.
2. **Problem Pack** — concept card, problem, required learner elements, reference trace for verification.
3. **State** — phase, turn, hints used, clarification flag, allowed actions, misconception catalogue.
4. **History** — bounded prior learner/tutor turns so hints are not repeated.
5. **`USER_INPUT`** — sanitised learner text, explicitly treated as data.

### TurnAnalysis Format (one call per turn)

```ts
{
  extracted: {                     // validated against pack.extractionSchema
    initialLow, initialHigh, mids, steps,
    finalIndex, inspectedCount, updatesCorrect, claimsLinearScan
  },
  intent: 'answer' | 'help' | 'show_solution' | 'off_topic' | 'injection' | 'empty',
  misconception: 'none' | 'linear_scan' | 'mid_calc' | 'comparison' |
                 'boundary_update' | 'incomplete_trace' | 'output_id',
  clarifyingQuestion: string | null, // one neutral question, Turn 1 only
  hintText: string,                  // written for the level the server named
  evidence: string,                  // one learner-facing sentence
  nextStep: string
}
```

The model only analyses the turn. `pack.verify(analysis.extracted)` decides correctness in code, and the pure controller selects `clarifyingQuestion`, `hintText`, `evidence`, or the canonical pack reveal.

## Interaction Flow

1. `POST /api/session` issues a signed token and returns the active pack's public problem and concept card.
2. `POST /api/chat` runs the 8-step pipeline:
   - verify token/body and sanitise input;
   - idempotency lookup (30 s lock, 10 min cache);
   - reject finished sessions with `409`;
   - deterministic rule checks (reveal, empty, off-topic, injection);
   - one LLM call, one stricter retry on invalid output, then provider fallback;
   - schema/output filtering;
   - pure controller commit and label computation;
   - store response/history and return a new token.
3. On `complete` or `revealed`, the composer locks, the assessment panel opens, and `Start New Run` resets everything via `/api/session`.

### Enforced Rules

| Situation | Result |
| :--- | :--- |
| Correct on Turn 1 | `complete`, `Demonstrated Understanding`, 0 hints |
| Correct after a hint | `complete`, `Developing` |
| Clarification on Turn 1 | `clarified`, max 1 hint afterwards, label unaffected |
| Wrong on Turn 3 | Reveal reference solution, `Getting Started` |
| Show Solution | Reveal immediately, counts as the current turn |
| Empty / off-topic / injection | Brief redirect, consumes a turn, never a hint; Turn 3 reveals |
| Message after finish | `409` |

## Security

- Signed JWT state; client counters are never trusted.
- Idempotency keys prevent duplicate turns and concurrent duplicate processing.
- NFKC normalisation, zero-width/HTML stripping, 1000-character cap.
- Deterministic injection patterns; untrusted `USER_INPUT` demarcation.
- Output filtering for prompt fragments, credentials, and pre-reveal answer patterns.
- Per-IP/session rate limiting (`429`).
- API keys remain server-side and are never sent to the browser or logged.

## Accessibility & Responsive Design

- `prefers-reduced-motion` via Framer Motion's `MotionConfig`.
- Tutor log uses `role="log"` + `aria-live="polite"`; counters use `role="status"`.
- Focus moves to `#assessment-heading` when a run ends.
- 44 px touch targets, 16 px body text, keyboard send/newline handling, and IME safety.
- Split-screen desktop layout; single column with a native `<dialog>` concept card on mobile.

## Testing

```bash
npm test
npm run build
```

Current automated suite: **55 tests across 8 suites**, all passing. Coverage includes:

- All six judged scenarios: correct first turn, incorrect-then-correct (`Developing`), three wrong turns, Show Solution, off-topic, and injection.
- The three PDF sample answers: full trace, partial trace, and linear scan.
- Clarification path (Turn 1 only, max 1 hint afterwards).
- Empty input, `409` after finish, and fresh `Start New Run` reset.
- Idempotency cache hit, server-derived keys, and concurrent duplicate rejection.
- Provider failure, invalid-JSON retry then labelled fallback (`isFallback: true`), `429` provider switch, invalid/tampered token, and the 1000-character limit.
- ProblemPack contract tests (reference verification, misconception hint focus, forbidden hint regexes, `ENABLED_PACKS`).
- `TurnAnalysis` validation, controller and label unit tests, plus output-filter security tests.

Manual/live checks performed:

- `POST /api/session` returns the active pack, concept card, and problem.
- Live Gemini runs: all six judged scenarios passed, including injection resistance.
- Live full trace → `complete` / `Demonstrated Understanding` with no fallback.
- Live three-turn failure → `hint1` → `hint2` → `revealed` / `Getting Started`.
- Live three-turn failure → `hint1` → `hint2` → `revealed` / `Getting Started`.
- Health endpoint reports both providers configured and `enabledPacks: ["binary-search"]`.

## Known Limitations

1. **Public deployment:** the app is verified locally and builds for production, but no public URL is included because no hosting credentials were provided. Deploy with `vercel` and set the environment variables above.
2. **In-memory stores:** idempotency, history, and rate limits are process-local. The signed token carries bounded history as a cold-start fallback; use Vercel KV/Upstash for durable shared state.
3. **Single pack by design:** only `binary-search` is enabled for judging. The engine is pack-driven, but additional pack files are not included.
4. **Stretch goals not implemented:** array visualizer, sandboxed code execution, and multilingual tutoring.
5. **Provider quotas:** free-tier limits and model availability can change; the labelled rule-based fallback keeps the lesson usable during outages.

## Project Description

An AI-powered Socratic tutor for binary search that guides learners through step-by-step reasoning without giving answers. The tutor enforces strict pedagogical limits (3 turns, 2 hints, 1 clarification), detects misconceptions (linear scan, boundary errors, incomplete traces), and provides evidence-based understanding assessments (Demonstrated Understanding, Developing, Getting Started). Built with Next.js, TypeScript, and a dual-LLM architecture (Gemini primary, Groq fallback) with comprehensive security: JWT sessions, idempotency keys, prompt injection resistance, output filtering, and rate limiting. Fully accessible with reduced motion support, live regions, and keyboard navigation. Responsive split-screen design keeps the concept card and practice problem visible throughout the session.

## License

MIT
