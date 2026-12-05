'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronDown, ChevronUp, CheckSquare, Lightbulb } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { rise, easeOut } from '@/lib/motion';

interface ConceptCardProps {
  defaultExpanded?: boolean;
  inDialog?: boolean;
}

export function ConceptCard({ defaultExpanded = true, inDialog = false }: ConceptCardProps) {
  const { packTitle, conceptCard, problem } = useSessionStore();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <motion.section
      aria-labelledby={inDialog ? undefined : 'concept-card-heading'}
      className={
        inDialog
          ? 'space-y-4'
          : 'rounded-2xl border border-border bg-panel p-4 shadow-xs sm:p-5'
      }
      variants={inDialog ? undefined : rise}
      initial={inDialog ? false : 'hidden'}
      animate={inDialog ? false : 'show'}
    >
      {!inDialog && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-low-pointer/10 text-low-pointer">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="concept-card-heading" className="text-base font-semibold text-text">
                {packTitle} Concept Card
              </h2>
              <p className="text-xs text-text-secondary">
                {conceptCard?.objective ?? 'Core rules & reference'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-panel-muted hover:text-text"
            aria-label={isExpanded ? 'Collapse concept card' : 'Expand concept card'}
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      <motion.div
        initial={false}
        animate={{
          opacity: isExpanded || inDialog ? 1 : 0,
          height: isExpanded || inDialog ? 'auto' : 0,
        }}
        transition={easeOut}
        className="overflow-hidden"
      >
        {(isExpanded || inDialog) && (
          <div className={`${inDialog ? '' : 'mt-4 '}space-y-3.5 text-sm`}>
            {!conceptCard ? (
              <div className="space-y-2.5 animate-pulse">
                <div className="h-14 rounded-xl bg-panel-muted" />
                <div className="h-20 rounded-xl bg-panel-muted" />
              </div>
            ) : (
              <>
                {inDialog && (
                  <p className="text-xs font-medium text-text-secondary">
                    {conceptCard.objective}
                  </p>
                )}

                {conceptCard.notes.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Concept Notes
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-text-secondary leading-relaxed">
                      {conceptCard.notes.map((note, idx) => {
                        const colonIdx = note.indexOf(':');
                        const hasPrefix = colonIdx > 0 && colonIdx < 24;
                        return (
                          <li
                            key={idx}
                            className="rounded-lg bg-panel-muted/55 px-3 py-2 text-text"
                          >
                            {hasPrefix ? (
                              <>
                                <span className="font-semibold text-low-pointer">
                                  {note.slice(0, colonIdx + 1)}
                                </span>
                                <span className="text-text-secondary">
                                  {note.slice(colonIdx + 1)}
                                </span>
                              </>
                            ) : (
                              <span>{note}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {conceptCard.importantPoints.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                      Key Takeaways
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-xs text-text-secondary leading-relaxed">
                      {conceptCard.importantPoints.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {problem && problem.requiredElements.length > 0 && (
                  <div className="rounded-xl border border-border bg-surface p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2 flex items-center gap-1.5">
                      <CheckSquare className="h-3.5 w-3.5 text-mid-pointer" aria-hidden="true" />
                      Include in Your Explanation
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-xs text-text-secondary leading-relaxed">
                      {problem.requiredElements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </motion.div>
    </motion.section>
  );
}
