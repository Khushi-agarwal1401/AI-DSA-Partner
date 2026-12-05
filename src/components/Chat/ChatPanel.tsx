'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MessageSquareText, Sparkles } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { Composer } from './Composer';

interface ChatPanelProps {
  onSubmit: (message: string) => void;
  onRetry?: () => void;
  onQuickTopic?: (topic: string) => void;
}

const STARTER_TOPICS = [
  { label: 'Binary Search', featured: true },
  { label: 'Sum of array', featured: false },
  { label: 'Count even numbers', featured: false },
  { label: 'Find maximum', featured: false },
  { label: 'Second largest', featured: false },
  { label: 'Check if sorted', featured: false },
  { label: 'Count frequency', featured: false },
  { label: 'Check palindrome', featured: false },
  { label: 'Linear search', featured: false },
  { label: 'Reverse an array', featured: false },
  { label: 'Two pointers', featured: false },
  { label: 'Two Sum (Hash Map)', featured: false },
  { label: 'Stack: balanced brackets', featured: false },
  { label: 'Queue (FIFO)', featured: false },
  { label: 'Sliding window', featured: false },
  { label: 'BFS', featured: false },
  { label: 'DFS', featured: false },
  { label: 'Bubble sort', featured: false },
  { label: 'Insertion sort', featured: false },
  { label: 'Linked list reversal', featured: false },
  { label: 'Recursion (Factorial)', featured: false },
  { label: 'Dynamic Programming (Fibonacci)', featured: false },
];

export function ChatPanel({ onSubmit, onRetry, onQuickTopic }: ChatPanelProps) {
  const { messages, status, phase, mode, packTitle } = useSessionStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isComplete = mode === 'pack' && (phase === 'complete' || phase === 'revealed');
  const showQuickTopics = mode === 'lobby' && messages.length <= 1 && status !== 'sending';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, status]);

  return (
    <section
      aria-labelledby="tutor-chat-heading"
      className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-panel shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-elevated px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-mid-pointer/10 text-mid-pointer">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="tutor-chat-heading" className="text-base font-semibold text-text">
              Socratic Tutor
            </h2>
            <p className="text-xs text-text-secondary">
              {mode === 'lobby'
                ? 'Choose a practice problem or ask any DSA question'
                : isComplete
                ? 'Session complete'
                : `${packTitle} · Guided reasoning`}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            isComplete
              ? 'border-border bg-panel-muted text-text-secondary'
              : 'border-success/30 bg-success/10 text-success'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isComplete ? 'bg-text-secondary' : 'bg-success'
            }`}
            aria-hidden="true"
          />
          {isComplete ? 'Closed' : 'Active'}
        </span>
      </div>

      <div
        className="flex-1 min-h-[280px] overflow-y-auto p-4 sm:p-5 space-y-4"
        role="log"
        aria-live="polite"
        aria-label="Tutor conversation"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </AnimatePresence>

        {showQuickTopics && onQuickTopic && (
          <div className="pl-10.5 pt-1">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
              <Sparkles className="h-3.5 w-3.5 text-low-pointer" aria-hidden="true" />
              Select a practice problem or type any DSA question below:
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_TOPICS.map((topic) => (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => onQuickTopic(topic.label)}
                  className={`inline-flex min-h-10 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    topic.featured
                      ? 'border-low-pointer/40 bg-low-pointer/10 text-low-pointer hover:bg-low-pointer/15'
                      : 'border-border bg-surface text-text hover:bg-panel-muted'
                  }`}
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'sending' && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {!isComplete && (
        <div className="border-t border-border bg-surface-elevated p-3.5 sm:p-4">
          <Composer onSubmit={onSubmit} onRetry={onRetry} />
        </div>
      )}
    </section>
  );
}
