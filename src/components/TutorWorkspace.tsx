'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, X } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import {
  sendGeneralDsaMessage,
  sendMessage,
  TutorRequestError,
} from '@/lib/tutorClient';
import { ConceptCard } from './ConceptCard';
import { ProblemStatement } from './ProblemStatement';
import { ProgressBar } from './ProgressBar';
import { ChatPanel } from './Chat/ChatPanel';
import { SessionControls } from './SessionControls';
import { AssessmentPanel } from './AssessmentPanel';
import { ThemeToggle } from './ThemeToggle';
import { TutorLogo } from './TutorLogo';
import { stagger, fadeIn } from '@/lib/motion';

function matchPracticePackId(text: string): string | null {
  const trimmed = text.trim();
  if (/\bbinary[\s-]?search\b/i.test(trimmed)) return 'binary-search';
  if (/\bsum(\s*of)?\s*array\b/i.test(trimmed)) return 'sum-of-array';
  if (/\bcount\s*even(\s*numbers?)?\b/i.test(trimmed)) return 'count-even-numbers';
  if (/\b(check\s*)?palindrome\b/i.test(trimmed)) return 'check-palindrome';
  if (/\b(find\s*)?second\s*largest\b/i.test(trimmed)) return 'find-second-largest';
  if (/\bcheck\s*(if\s*)?(array\s*(is\s*)?)?sorted\b/i.test(trimmed)) return 'check-sorted';
  if (/\bcount\s*(element\s*)?frequency\b/i.test(trimmed)) return 'count-frequency';
  if (/\bfind\s*(the\s*)?(max|maximum)\b/i.test(trimmed)) return 'find-maximum';
  if (/\blinear[\s-]?search\b/i.test(trimmed)) return 'linear-search';
  if (/\btwo[\s-]?sum\b/i.test(trimmed)) return 'two-sum-hashmap';
  if (/\btwo[\s-]?pointers?\b/i.test(trimmed)) return 'two-pointers';
  if (/\b(stack(\s*:\s*|\s+)balanced\s*brackets?|balanced\s*brackets?|stack)\b/i.test(trimmed))
    return 'stack-balanced-brackets';
  if (/\b(queue(\s*\(fifo\))?|fifo)\b/i.test(trimmed)) return 'queue-fifo';
  if (/\breverse(\s*an)?\s*array\b/i.test(trimmed)) return 'reverse-array';
  if (/\bsliding[\s-]?window\b/i.test(trimmed)) return 'sliding-window';
  if (/\b(bfs|breadth[\s-]?first)\b/i.test(trimmed)) return 'bfs';
  if (/\b(dfs|depth[\s-]?first)\b/i.test(trimmed)) return 'dfs-graph';
  if (/\bbubble[\s-]?sort\b/i.test(trimmed)) return 'bubble-sort';
  if (/\binsertion[\s-]?sort\b/i.test(trimmed)) return 'insertion-sort';
  if (/\b(linked\s*list(\s*reversal)?|reverse\s*(a\s*)?linked\s*list)\b/i.test(trimmed))
    return 'linked-list-reversal';
  if (/\b(recursion|factorial)\b/i.test(trimmed)) return 'factorial-recursion';
  if (/\b(dynamic\s*programming|fibonacci|\bdp\b)\b/i.test(trimmed)) return 'fibonacci-dp';
  return null;
}

function looksLikeFullTraceAttempt(text: string): boolean {
  return (
    text.trim().length > 55 &&
    (/\blow\b/i.test(text) || /\bmid\b/i.test(text) || /\bindex\b/i.test(text) || /\bswap\b/i.test(text))
  );
}

export function TutorWorkspace() {
  const {
    mode,
    packTitle,
    conceptCard,
    problem,
    turn,
    status,
    pendingRetry,
    messages,
    startNewRun,
    applyChatResponse,
    applyGeneralDsaResponse,
    setStatus,
    setPendingRetry,
    optimisticAddUserMessage,
    enterLobby,
  } = useSessionStore();

  const [mounted, setMounted] = useState(false);
  const conceptDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.title =
      mode === 'lobby'
        ? 'AI Socratic Tutor'
        : `AI Socratic Tutor — ${packTitle}`;
  }, [mode, packTitle]);

  const executePackSend = async (
    message: string,
    turnNumber: number,
    action?: 'reveal'
  ) => {
    const token = useSessionStore.getState().sessionToken;
    if (!token) return;

    try {
      setStatus('sending');
      const response = await sendMessage(token, turnNumber, message, action);
      applyChatResponse(response);
    } catch (error) {
      const statusCode = error instanceof TutorRequestError ? error.status : 0;
      const friendlyError =
        statusCode === 429
          ? 'Too many requests right now. Please wait a moment and retry.'
          : error instanceof Error
          ? error.message
          : 'Network error. Retry sending this turn.';

      setStatus('error');
      setPendingRetry({
        message,
        turnNumber,
        action,
        errorMessage: friendlyError,
      });
    }
  };

  const executeGeneralSend = async (message: string, topic?: string) => {
    try {
      setStatus('sending');
      const history = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-6)
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content.slice(0, 500),
        }));
      const response = await sendGeneralDsaMessage(message, topic, history);
      applyGeneralDsaResponse(response);
    } catch (error) {
      const friendlyError =
        error instanceof Error
          ? error.message
          : 'Network error. Please try sending again.';
      setStatus('error');
      setPendingRetry({
        message,
        turnNumber: -1,
        errorMessage: friendlyError,
      });
    }
  };

  const handleSubmit = async (message: string) => {
    if (status === 'sending') return;

    if (mode === 'pack') {
      const nextTurnNumber = turn + 1;
      optimisticAddUserMessage(message);
      void executePackSend(message, nextTurnNumber);
      return;
    }

    // In lobby or general DSA mode: if the user asks for any Practice Problem pack,
    // open its Practice Problem & Concept Card on the side!
    const matchedPackId = matchPracticePackId(message);
    if (matchedPackId) {
      optimisticAddUserMessage(message);
      await startNewRun(matchedPackId, true);
      if (looksLikeFullTraceAttempt(message)) {
        const latestTurn = useSessionStore.getState().turn;
        void executePackSend(message, latestTurn + 1);
      }
      return;
    }

    optimisticAddUserMessage(message);
    void executeGeneralSend(
      message,
      mode === 'general' ? packTitle : undefined
    );
  };

  const handleQuickTopic = (topicLabel: string) => {
    if (status === 'sending') return;
    void handleSubmit(topicLabel);
  };

  const handleShowSolution = () => {
    if (status === 'sending') return;

    if (mode === 'pack') {
      const nextTurnNumber = turn + 1;
      optimisticAddUserMessage('Show me the solution.');
      void executePackSend('Show me the answer', nextTurnNumber, 'reveal');
      return;
    }

    if (mode === 'general') {
      const revealMsg = `Please reveal and explain the solution for ${packTitle}.`;
      optimisticAddUserMessage('Show me the solution.');
      void executeGeneralSend(revealMsg, packTitle);
    }
  };

  const handleRetry = () => {
    if (!pendingRetry || status === 'sending') return;
    if (pendingRetry.turnNumber === 0) {
      void startNewRun(undefined, true);
      return;
    }
    if (pendingRetry.turnNumber === -1) {
      void executeGeneralSend(
        pendingRetry.message,
        mode === 'general' ? packTitle : undefined
      );
      return;
    }
    void executePackSend(
      pendingRetry.message,
      pendingRetry.turnNumber,
      pendingRetry.action
    );
  };

  const handleStartNewRun = () => {
    void startNewRun();
  };

  const handleChangeTopic = () => {
    enterLobby();
  };

  const openMobileConceptDialog = () => {
    conceptDialogRef.current?.showModal();
  };

  const closeMobileConceptDialog = () => {
    conceptDialogRef.current?.close();
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-3 border-low-pointer border-t-transparent animate-spin" />
          <p className="text-sm text-text-secondary">Loading Socratic Tutor…</p>
        </div>
      </div>
    );
  }

  const hasSidePanel =
    mode === 'pack' || (mode === 'general' && Boolean(conceptCard || problem));

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Top Navigation & Progress Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-surface-elevated/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <TutorLogo className="h-10 w-10 shrink-0 rounded-xl shadow-xs" />
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-text">
                AI Socratic Tutor
              </h1>
              <p className="text-xs text-text-secondary">
                {mode === 'lobby'
                  ? "Ask any DSA question · Teach, Don't Tell"
                  : `${packTitle} · Teach, Don't Tell`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {mode === 'pack' && <ProgressBar />}

            {hasSidePanel && (
              <button
                type="button"
                onClick={openMobileConceptDialog}
                className="inline-flex lg:hidden min-h-11 items-center gap-1.5 rounded-xl border border-border bg-panel-muted/60 px-3 py-2 text-xs font-semibold text-text transition-colors hover:bg-panel-muted"
              >
                <BookOpen className="h-4 w-4 text-low-pointer" aria-hidden="true" />
                Concept Card
              </button>
            )}

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Workspace: centered chat in lobby, split-screen once topic is opened */}
      <main className="mx-auto flex-1 w-full max-w-[1480px] px-4 py-4 sm:px-6 sm:py-6">
        {hasSidePanel ? (
          <motion.div
            key="split-workspace"
            className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start"
            variants={stagger}
            initial="hidden"
            animate="show"
          >
            {/* Left Half: Practice Problem & Concept Card (shown only after topic is opened) */}
            <motion.div
              className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7.25rem)] lg:overflow-y-auto lg:pr-1"
              variants={fadeIn}
            >
              {problem && <ProblemStatement />}
              {conceptCard && (
                <div className="hidden lg:block">
                  <ConceptCard />
                </div>
              )}
            </motion.div>

            {/* Right Side: Socratic Chat, Assessment Summary & Run Controls */}
            <motion.div
              className="flex flex-col gap-3 min-h-[520px] lg:h-[calc(100dvh-7.25rem)]"
              variants={fadeIn}
            >
              <ChatPanel
                onSubmit={handleSubmit}
                onRetry={handleRetry}
                onQuickTopic={handleQuickTopic}
              />
              {mode === 'pack' && <AssessmentPanel />}
              <SessionControls
                onShowSolution={handleShowSolution}
                onStartNewRun={handleStartNewRun}
                onChangeTopic={handleChangeTopic}
              />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="lobby-workspace"
            className="mx-auto flex max-w-6xl flex-col gap-3 min-h-[520px] lg:h-[calc(100dvh-7.25rem)]"
            variants={fadeIn}
            initial="hidden"
            animate="show"
          >
            <ChatPanel
              onSubmit={handleSubmit}
              onRetry={handleRetry}
              onQuickTopic={handleQuickTopic}
            />
          </motion.div>
        )}
      </main>

      {/* Native Modal Dialog for Concept Card on Mobile (< lg) */}
      <dialog
        ref={conceptDialogRef}
        aria-labelledby="mobile-concept-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-auto w-[min(92vw,30rem)] max-h-[85dvh] rounded-2xl border border-border bg-panel p-0 text-text shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-surface-elevated px-4 py-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-low-pointer" aria-hidden="true" />
            <h1 id="mobile-concept-title" className="text-base font-semibold text-text">
              {packTitle} Concept Card
            </h1>
          </div>
          <button
            type="button"
            onClick={closeMobileConceptDialog}
            aria-label="Close concept card"
            autoFocus
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-panel-muted hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-4">
          <ConceptCard inDialog />
        </div>
      </dialog>
    </div>
  );
}
