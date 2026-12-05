'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CheckCircle2, MessageSquareText, Search, Sparkles } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { Composer } from './Composer';

interface ChatPanelProps {
  onSubmit: (message: string) => void;
  onRetry?: () => void;
  onQuickTopic?: (topic: string) => void;
}

type Category =
  | 'All'
  | 'Basic'
  | 'Arrays & Search'
  | 'Stacks & Queues'
  | 'Sorting'
  | 'Graphs & DP';

const CATEGORIES: Category[] = [
  'All',
  'Basic',
  'Arrays & Search',
  'Stacks & Queues',
  'Sorting',
  'Graphs & DP',
];

const STARTER_TOPICS: Array<{
  id: string;
  label: string;
  category: Exclude<Category, 'All'>;
  featured?: boolean;
}> = [
  { id: 'binary-search', label: 'Binary Search', category: 'Arrays & Search', featured: true },
  { id: 'sum-of-array', label: 'Sum of array', category: 'Basic' },
  { id: 'count-even-numbers', label: 'Count even numbers', category: 'Basic' },
  { id: 'find-maximum', label: 'Find maximum', category: 'Basic' },
  { id: 'find-second-largest', label: 'Second largest', category: 'Basic' },
  { id: 'check-sorted', label: 'Check if sorted', category: 'Basic' },
  { id: 'count-frequency', label: 'Count frequency', category: 'Basic' },
  { id: 'check-palindrome', label: 'Check palindrome', category: 'Basic' },
  { id: 'linear-search', label: 'Linear search', category: 'Arrays & Search' },
  { id: 'reverse-array', label: 'Reverse an array', category: 'Arrays & Search' },
  { id: 'two-pointers', label: 'Two pointers', category: 'Arrays & Search' },
  { id: 'two-sum-hashmap', label: 'Two Sum (Hash Map)', category: 'Arrays & Search' },
  { id: 'sliding-window', label: 'Sliding window', category: 'Arrays & Search' },
  { id: 'stack-balanced-brackets', label: 'Stack: balanced brackets', category: 'Stacks & Queues' },
  { id: 'queue-fifo', label: 'Queue (FIFO)', category: 'Stacks & Queues' },
  { id: 'linked-list-reversal', label: 'Linked list reversal', category: 'Stacks & Queues' },
  { id: 'bubble-sort', label: 'Bubble sort', category: 'Sorting' },
  { id: 'insertion-sort', label: 'Insertion sort', category: 'Sorting' },
  { id: 'bfs', label: 'BFS', category: 'Graphs & DP' },
  { id: 'dfs-graph', label: 'DFS', category: 'Graphs & DP' },
  { id: 'factorial-recursion', label: 'Recursion (Factorial)', category: 'Graphs & DP' },
  { id: 'fibonacci-dp', label: 'Dynamic Programming (Fibonacci)', category: 'Graphs & DP' },
];

export function ChatPanel({ onSubmit, onRetry, onQuickTopic }: ChatPanelProps) {
  const { messages, status, phase, mode, packTitle, progressMap, refreshProgress } =
    useSessionStore();
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [query, setQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isComplete = mode === 'pack' && (phase === 'complete' || phase === 'revealed');
  const showQuickTopics = mode === 'lobby' && messages.length <= 1 && status !== 'sending';

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, status]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STARTER_TOPICS.filter((topic) => {
      const catMatch = selectedCategory === 'All' || topic.category === selectedCategory;
      const textMatch =
        !q ||
        topic.label.toLowerCase().includes(q) ||
        topic.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, query]);

  const practicedCount = Object.keys(progressMap).length;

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
          <div className="sm:pl-10.5 pt-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                <Sparkles className="h-3.5 w-3.5 text-low-pointer" aria-hidden="true" />
                Practice Library ({STARTER_TOPICS.length} topics)
              </p>
              {practicedCount > 0 && (
                <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                  {practicedCount}/{STARTER_TOPICS.length} practiced
                </span>
              )}
            </div>

            {/* Category filter + search */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter topics by category">
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-low-pointer text-white'
                          : 'bg-surface border border-border text-text-secondary hover:bg-panel-muted hover:text-text'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:w-48">
                <label htmlFor="topic-search" className="sr-only">
                  Filter DSA topics
                </label>
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  id="topic-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter topics…"
                  className="h-9 w-full rounded-xl border border-border bg-surface pl-8 pr-3 text-xs text-text placeholder:text-text-secondary/75"
                />
              </div>
            </div>

            {filteredTopics.length === 0 ? (
              <p className="text-xs text-text-secondary py-2">
                No preset matches &ldquo;{query}&rdquo;—you can still ask it directly below!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {filteredTopics.map((topic) => {
                  const level = progressMap[topic.id];
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => onQuickTopic(topic.label)}
                      title={level ? `Best: ${level}` : undefined}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        topic.featured
                          ? 'border-low-pointer/40 bg-low-pointer/10 text-low-pointer hover:bg-low-pointer/15'
                          : 'border-border bg-surface text-text hover:bg-panel-muted'
                      }`}
                    >
                      {level === 'Demonstrated Understanding' && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-success"
                          aria-label="Demonstrated Understanding"
                        />
                      )}
                      {level === 'Developing' && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-warning"
                          aria-label="Developing"
                        />
                      )}
                      {level === 'Getting Started' && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-error"
                          aria-label="Getting Started"
                        />
                      )}
                      <span>{topic.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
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
