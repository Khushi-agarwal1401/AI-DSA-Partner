'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Compass, AlertTriangle, ArrowRight } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { UnderstandingLabel } from '@/lib/schema';
import { rise } from '@/lib/motion';

const LABEL_CONFIG: Record<
  UnderstandingLabel,
  {
    icon: typeof CheckCircle2;
    badgeClass: string;
    borderClass: string;
    headerBgClass: string;
    iconClass: string;
  }
> = {
  'Demonstrated Understanding': {
    icon: CheckCircle2,
    badgeClass: 'bg-success/10 text-success border-success/30',
    borderClass: 'border-success/35',
    headerBgClass: 'bg-success/10',
    iconClass: 'text-success',
  },
  Developing: {
    icon: Sparkles,
    badgeClass: 'bg-warning/10 text-warning border-warning/30',
    borderClass: 'border-warning/35',
    headerBgClass: 'bg-warning/10',
    iconClass: 'text-warning',
  },
  'Getting Started': {
    icon: Compass,
    badgeClass: 'bg-error/10 text-error border-error/30',
    borderClass: 'border-error/35',
    headerBgClass: 'bg-error/10',
    iconClass: 'text-error',
  },
};

export function AssessmentPanel() {
  const { assessment, phase } = useSessionStore();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const isFinished = phase === 'complete' || phase === 'revealed';

  useEffect(() => {
    if (isFinished && assessment) {
      headingRef.current?.focus();
    }
  }, [isFinished, assessment]);

  if (!assessment || !isFinished) {
    return null;
  }

  const config = LABEL_CONFIG[assessment.level];
  const Icon = config.icon;

  return (
    <motion.section
      aria-labelledby="assessment-heading"
      variants={rise}
      initial="hidden"
      animate="show"
      className={`rounded-2xl border bg-panel shadow-sm overflow-hidden ${config.borderClass}`}
    >
      <div className={`border-b border-border px-4 py-3.5 sm:px-5 ${config.headerBgClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Icon className={`h-5 w-5 shrink-0 ${config.iconClass}`} aria-hidden="true" />
            <div>
              <h2
                id="assessment-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-base font-bold text-text focus:outline-none"
              >
                Understanding Summary
              </h2>
              <p className="text-xs text-text-secondary">
                {phase === 'revealed'
                  ? 'Worked solution revealed'
                  : 'Solved without solution reveal'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${config.badgeClass}`}
          >
            {assessment.level}
          </span>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
        <div className="rounded-xl border border-border bg-surface p-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-1.5">
            Evidence
          </h3>
          <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">
            {assessment.evidence}
          </p>
        </div>

        <div className="rounded-xl border border-low-pointer/25 bg-low-pointer/5 p-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-low-pointer mb-1.5 flex items-center gap-1.5">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            Recommended Next Step
          </h3>
          <p className="text-sm text-text leading-relaxed">{assessment.nextStep}</p>
        </div>

        {assessment.misconceptions.length > 0 && (
          <div className="sm:col-span-2 rounded-xl border border-warning/30 bg-warning/10 p-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-warning mb-1.5 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Observed Misconceptions
            </h3>
            <ul className="flex flex-wrap gap-2">
              {assessment.misconceptions.map((m, i) => (
                <li
                  key={i}
                  className="rounded-full border border-warning/30 bg-surface px-3 py-1 text-xs font-medium text-text"
                >
                  {m.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.section>
  );
}
