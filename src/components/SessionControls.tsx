'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Eye, RotateCcw } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { rise } from '@/lib/motion';

interface SessionControlsProps {
  onShowSolution: () => void;
  onStartNewRun: () => void;
  onChangeTopic: () => void;
}

export function SessionControls({
  onShowSolution,
  onStartNewRun,
  onChangeTopic,
}: SessionControlsProps) {
  const { mode, phase, status } = useSessionStore();
  const isBusy = status === 'sending';

  if (mode === 'lobby') {
    return null;
  }

  const isPackFinished =
    mode === 'pack' && (phase === 'complete' || phase === 'revealed');

  if (isPackFinished) {
    return (
      <motion.div
        className="flex flex-wrap items-center justify-between gap-3 pt-2"
        variants={rise}
        initial="hidden"
        animate="show"
      >
        <button
          type="button"
          onClick={onChangeTopic}
          disabled={isBusy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-panel px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-panel-muted hover:text-text disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Topics
        </button>

        <button
          type="button"
          onClick={onStartNewRun}
          disabled={isBusy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-low-pointer px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Start New Run
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex flex-wrap items-center justify-between gap-3 pt-2"
      variants={rise}
      initial="hidden"
      animate="show"
    >
      <button
        type="button"
        onClick={onChangeTopic}
        disabled={isBusy}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-panel px-3.5 py-2 text-xs sm:text-sm font-medium text-text-secondary transition-colors hover:bg-panel-muted hover:text-text disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Change Topic
      </button>

      <div className="flex items-center gap-3">
        {mode === 'pack' && (
          <p className="hidden sm:block text-xs text-text-secondary">
            Revealing ends this run.
          </p>
        )}
        <button
          type="button"
          onClick={onShowSolution}
          disabled={isBusy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-error/35 bg-error/10 px-4 py-2 text-sm font-semibold text-error transition-colors hover:bg-error/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Show Solution
        </button>
      </div>
    </motion.div>
  );
}
