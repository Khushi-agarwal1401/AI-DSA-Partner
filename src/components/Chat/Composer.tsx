'use client';

import { useState, useRef, useEffect, KeyboardEvent, FormEvent } from 'react';
import { Send, X, RotateCw, AlertCircle, ListChecks } from 'lucide-react';
import { useSessionStore } from '@/lib/store';

interface ComposerProps {
  onSubmit: (message: string) => void;
  onRetry?: () => void;
}

export function Composer({ onSubmit, onRetry }: ComposerProps) {
  const { status, phase, pendingRetry, packTitle, mode } = useSessionStore();
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const prevStatusRef = useRef(status);

  const isComplete = mode === 'pack' && (phase === 'complete' || phase === 'revealed');
  const isSending = status === 'sending';
  const isError = status === 'error' && Boolean(pendingRetry);

  // Keep focus in composer after each tutor reply while run is open
  useEffect(() => {
    if (prevStatusRef.current === 'sending' && status === 'idle' && !isComplete) {
      textareaRef.current?.focus();
    }
    prevStatusRef.current = status;
  }, [status, isComplete]);

  useEffect(() => {
    if (!isComplete) {
      textareaRef.current?.focus();
    }
  }, [isComplete]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending || isComplete) return;
    if (message.length > 1000) return;

    const value = message;
    setMessage('');
    onSubmit(value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // IME-safe check (standard isComposing + Safari keyCode 229 fallback)
      if (e.nativeEvent.isComposing || e.keyCode === 229) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  };

  const handleClear = () => {
    setMessage('');
    textareaRef.current?.focus();
  };

  const handleInsertOutline = () => {
    setMessage('Initial state:\nStep 1:\nStep 2:\nFinal answer:');
    textareaRef.current?.focus();
  };

  const overLimit = message.length > 1000;

  return (
    <div className="space-y-2.5">
      {isError && pendingRetry && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3.5 py-2.5 text-sm text-text"
        >
          <div className="flex items-center gap-2 text-warning">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{pendingRetry.errorMessage}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-warning px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry Turn
            </button>
          )}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="w-full">
        <label htmlFor="chat-input" className="sr-only">
          Your {packTitle} reasoning
        </label>

        <div
          className={`rounded-2xl border bg-surface transition-colors focus-within:ring-2 focus-within:ring-low-pointer/30 ${
            overLimit
              ? 'border-error focus-within:border-error focus-within:ring-error/30'
              : isError
              ? 'border-warning focus-within:border-warning focus-within:ring-warning/30'
              : 'border-border-strong focus-within:border-low-pointer'
          }`}
        >
          <textarea
            id="chat-input"
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending || isComplete}
            maxLength={1050}
            aria-describedby="composer-help"
            placeholder={
              isComplete
                ? 'Run finished. Start a new run to practice again.'
                : mode === 'lobby'
                ? 'Type a topic (e.g. "Binary Search", "Two pointers", "BFS") or ask any DSA question…'
                : mode === 'general'
                ? `Answer the tutor's question, ask for a hint, or ask another DSA question…`
                : `Explain your ${packTitle.toLowerCase()} reasoning step by step in your own words…`
            }
            className="auto-size-textarea resize-none bg-transparent px-4 pt-3.5 pb-2 font-sans text-base text-text placeholder:text-text-secondary/75 focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            rows={3}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-3 py-2">
            <p
              id="composer-help"
              className={`text-xs ${overLimit ? 'font-semibold text-error' : 'text-text-secondary'}`}
            >
              <span className="font-mono">{message.length}/1000</span>
              <span className="hidden sm:inline"> · Enter to send · Shift+Enter for new line</span>
            </p>

            <div className="flex items-center gap-1.5">
              {mode === 'pack' && message.length === 0 && !isSending && !isComplete && (
                <button
                  type="button"
                  onClick={handleInsertOutline}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-panel-muted/60 px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-panel-muted hover:text-text"
                >
                  <ListChecks className="h-3.5 w-3.5 text-low-pointer" aria-hidden="true" />
                  <span className="hidden sm:inline">Trace Outline</span>
                </button>
              )}

              {message.length > 0 && !isSending && !isComplete && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-panel-muted hover:text-text"
                  aria-label="Clear draft message"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="submit"
                disabled={!message.trim() || isSending || isComplete || overLimit}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-low-pointer px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Send message"
              >
                <span>Send</span>
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
