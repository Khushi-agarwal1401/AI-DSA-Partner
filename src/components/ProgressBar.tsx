'use client';

import { motion } from 'framer-motion';
import { useSessionStore } from '@/lib/store';
import { counterSlide } from '@/lib/motion';

export function ProgressBar() {
  const { turn, hintsUsed, clarificationUsed, phase, label } = useSessionStore();
  const isFinished = phase === 'complete' || phase === 'revealed';
  const maxHints = clarificationUsed ? 1 : 2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center gap-2 sm:gap-3"
    >
      {/* Turn step pips + counter */}
      <div className="flex items-center gap-2 rounded-full border border-border bg-panel-muted/70 px-3 py-1.5">
        <span className="text-xs font-medium text-text-secondary">Turns</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3].map((step) => {
            const filled = step <= turn;
            return (
              <motion.span
                key={step}
                layout
                className={`h-2 w-4 rounded-full transition-colors ${
                  filled
                    ? isFinished && phase === 'complete'
                      ? 'bg-success'
                      : 'bg-low-pointer'
                    : 'bg-border-strong'
                }`}
              />
            );
          })}
        </div>
        <motion.span
          key={turn}
          variants={counterSlide}
          initial="hidden"
          animate="show"
          className="font-mono text-xs font-semibold text-text"
        >
          {turn}/3
        </motion.span>
      </div>

      {/* Hints counter */}
      <div className="flex items-center gap-1.5 rounded-full border border-border bg-panel-muted/70 px-3 py-1.5">
        <span className="text-xs font-medium text-text-secondary">Hints</span>
        <span className="font-mono text-xs font-semibold text-text">
          {hintsUsed}/{maxHints}
        </span>
      </div>

      {/* Clarification indicator */}
      {clarificationUsed && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
          Clarified
        </span>
      )}

      {/* Official label chip when finished */}
      {isFinished && label && (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${
            label === 'Demonstrated Understanding'
              ? 'border-success/30 bg-success/10 text-success'
              : label === 'Developing'
              ? 'border-warning/30 bg-warning/10 text-warning'
              : 'border-error/30 bg-error/10 text-error'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
