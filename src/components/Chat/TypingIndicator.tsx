'use client';

import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" aria-label="Tutor is thinking">
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-low-pointer"
      >
        <Bot className="h-4 w-4" />
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 0.12, 0.24].map((delay, i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-text-secondary"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, delay, ease: 'easeInOut' }}
            />
          ))}
          <span className="ml-1.5 text-sm text-text-secondary">Tutor is thinking…</span>
        </div>
      </div>
    </div>
  );
}
