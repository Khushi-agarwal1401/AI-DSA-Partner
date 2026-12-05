'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, Bot, User } from 'lucide-react';
import { Message, TutorActionType } from '@/lib/store';
import { rise } from '@/lib/motion';

interface MessageBubbleProps {
  message: Message;
}

const ACTION_BADGE: Record<
  TutorActionType,
  { label: string; className: string }
> = {
  clarify: {
    label: 'Clarification',
    className: 'bg-panel-muted text-text-secondary border-border',
  },
  hint: {
    label: 'Socratic Hint',
    className: 'bg-low-pointer/10 text-low-pointer border-low-pointer/25',
  },
  summary: {
    label: 'Summary',
    className: 'bg-success/10 text-success border-success/25',
  },
  answer: {
    label: 'Worked Solution',
    className: 'bg-high-pointer/10 text-high-pointer border-high-pointer/25',
  },
  reject: {
    label: 'Redirect',
    className: 'bg-warning/10 text-warning border-warning/25',
  },
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isFallback = Boolean(message.isFallback);
  const badge = !isUser && message.action ? ACTION_BADGE[message.action] : null;

  return (
    <motion.div
      className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      variants={rise}
      initial="hidden"
      animate="show"
    >
      <div
        aria-hidden="true"
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
          isUser
            ? 'border-low-pointer bg-low-pointer text-white'
            : isFallback
            ? 'border-fallback-border bg-fallback-bg text-warning'
            : 'border-border bg-surface text-low-pointer'
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div
        className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'rounded-tr-sm bg-low-pointer text-white'
            : isFallback
            ? 'rounded-tl-sm border border-fallback-border bg-fallback-bg text-text'
            : 'rounded-tl-sm border border-border bg-surface text-text'
        }`}
      >
        {!isUser && (isFallback || badge) && (
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            {isFallback && (
              <span className="inline-flex items-center gap-1 rounded-full border border-fallback-border/60 bg-surface/80 px-2 py-0.5 text-[11px] font-semibold text-warning">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                Rule-Based Fallback (AI Unavailable)
              </span>
            )}
            {badge && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
              >
                {badge.label}
              </span>
            )}
          </div>
        )}

        <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
          {message.content}
        </p>
      </div>
    </motion.div>
  );
}
