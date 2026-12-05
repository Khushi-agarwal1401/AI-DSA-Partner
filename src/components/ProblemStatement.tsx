'use client';

import { motion } from 'framer-motion';
import { Target, CheckCircle2, ArrowRight } from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { rise, spring } from '@/lib/motion';

export function ProblemStatement() {
  const { packTitle, problem, phase, foundIndex } = useSessionStore();
  const isFinished = phase === 'complete' || phase === 'revealed';

  const rawInput =
    problem?.input && typeof problem.input === 'object'
      ? (problem.input as Record<string, unknown>)
      : null;

  const expressions =
    rawInput && Array.isArray(rawInput.expressions)
      ? (rawInput.expressions as string[])
      : null;

  const linkedNodes =
    rawInput && Array.isArray(rawInput.nodes)
      ? (rawInput.nodes as string[])
      : null;

  const graphEdges =
    rawInput && Array.isArray(rawInput.edges)
      ? (rawInput.edges as string[])
      : null;

  const operations =
    rawInput && Array.isArray(rawInput.operations)
      ? (rawInput.operations as string[])
      : null;

  const startNode =
    rawInput && typeof rawInput.start === 'string' ? rawInput.start : undefined;

  const arrayValues: (number | string)[] | null = Array.isArray(problem?.array)
    ? problem.array
    : rawInput && Array.isArray(rawInput.items)
    ? (rawInput.items as (number | string)[])
    : rawInput && typeof rawInput.expression === 'string'
    ? rawInput.expression.split('')
    : rawInput && typeof rawInput.text === 'string'
    ? rawInput.text.split('')
    : null;

  const targetValue =
    problem?.target !== undefined
      ? problem.target
      : rawInput && (typeof rawInput.target === 'number' || typeof rawInput.target === 'string')
      ? rawInput.target
      : undefined;

  return (
    <motion.section
      aria-labelledby="practice-problem-heading"
      className="rounded-2xl border border-border bg-panel p-4 shadow-xs sm:p-5"
      variants={rise}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-error/10 text-error">
            <Target className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="practice-problem-heading" className="text-base font-semibold text-text">
              Practice Problem
            </h2>
            <p className="text-xs text-text-secondary">{packTitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {startNode && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-low-pointer/25 bg-low-pointer/10 px-3 py-1">
              <span className="text-xs font-medium text-text-secondary">Start</span>
              <span className="font-mono text-sm font-bold text-low-pointer">{startNode}</span>
            </div>
          )}
          {targetValue !== undefined && (
            <div className="inline-flex items-center gap-2 rounded-full border border-error/25 bg-error/10 px-3 py-1">
              <span className="text-xs font-medium text-text-secondary">Target</span>
              <span className="font-mono text-sm font-bold text-error">
                {String(targetValue)}
              </span>
            </div>
          )}
        </div>
      </div>

      {!problem ? (
        <div className="h-24 rounded-xl bg-panel-muted animate-pulse" />
      ) : (
        <>
          {/* 1. Indexed Array / Sequence */}
          {arrayValues && arrayValues.length > 0 ? (
            <div
              className={
                arrayValues.length <= 10
                  ? 'grid gap-1 sm:gap-1.5'
                  : 'flex flex-wrap justify-center gap-1.5 sm:gap-2'
              }
              style={
                arrayValues.length <= 10
                  ? { gridTemplateColumns: `repeat(${arrayValues.length}, minmax(0, 1fr))` }
                  : undefined
              }
              role="group"
              aria-label={problem.display}
            >
              {arrayValues.map((value, index) => {
                const isTargetFound = isFinished && foundIndex === index;
                return (
                  <motion.div
                    key={index}
                    animate={{ scale: isTargetFound ? 1.06 : 1 }}
                    transition={spring}
                    aria-label={`Index ${index}, value ${value}${isTargetFound ? ', target found' : ''}`}
                    className={`relative flex flex-col items-center justify-center rounded-xl border py-2 px-0.5 sm:px-1 transition-colors ${
                      arrayValues.length > 10 ? 'min-w-9 sm:min-w-10 flex-1 max-w-14' : ''
                    } ${
                      isTargetFound
                        ? 'border-success bg-success/15 text-success shadow-xs'
                        : 'border-border bg-surface text-text'
                    }`}
                  >
                    <span className="font-mono text-sm sm:text-base font-semibold leading-none">
                      {String(value)}
                    </span>
                    <span className="mt-1.5 font-mono text-[11px] leading-none text-text-secondary">
                      {index}
                    </span>
                    {isTargetFound && <span className="sr-only">Found at index {index}</span>}
                  </motion.div>
                );
              })}
            </div>
          ) : expressions && expressions.length > 0 ? (
            /* 2. Multi-expression Stack strings */
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={problem.display}>
              {expressions.map((expr, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2.5"
                >
                  <span className="text-xs font-medium text-text-secondary">
                    String {idx + 1}
                  </span>
                  <code className="font-mono text-base font-semibold tracking-wider text-text">
                    {expr}
                  </code>
                </div>
              ))}
            </div>
          ) : linkedNodes && linkedNodes.length > 0 ? (
            /* 3. Linked List Nodes */
            <div
              className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border bg-surface p-3"
              role="group"
              aria-label={problem.display}
            >
              {linkedNodes.map((node, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex min-w-10 items-center justify-center rounded-lg border px-2.5 py-1.5 font-mono text-sm font-semibold ${
                      node === 'null'
                        ? 'border-dashed border-border-strong bg-panel-muted text-text-secondary'
                        : 'border-border bg-panel text-text'
                    }`}
                  >
                    {node}
                  </span>
                  {idx < linkedNodes.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          ) : graphEdges && graphEdges.length > 0 ? (
            /* 4. Graph Edges */
            <div
              className="flex flex-wrap justify-center gap-2 rounded-xl border border-border bg-surface p-3"
              role="group"
              aria-label={problem.display}
            >
              {graphEdges.map((edge, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-border bg-panel px-2.5 py-1 font-mono text-sm font-semibold text-text"
                >
                  {edge}
                </span>
              ))}
            </div>
          ) : operations && operations.length > 0 ? (
            /* 5. Queue / Sequential Operations */
            <div
              className="flex flex-wrap justify-center gap-2 rounded-xl border border-border bg-surface p-3"
              role="group"
              aria-label={problem.display}
            >
              {operations.map((op, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-panel px-2.5 py-1 font-mono text-xs sm:text-sm font-semibold text-text"
                >
                  <span className="text-[11px] font-normal text-text-secondary">{idx + 1}.</span>
                  {op}
                </span>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface p-3.5">
              <p className="font-mono text-sm text-text leading-relaxed">{problem.display}</p>
            </div>
          )}

          <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5">
            {isFinished ? (
              <>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-text">
                  {foundIndex !== null && targetValue !== undefined ? (
                    <>
                      Target <span className="font-mono font-semibold">{String(targetValue)}</span>{' '}
                      resolved at index{' '}
                      <span className="font-mono font-semibold text-success">{foundIndex}</span>.
                    </>
                  ) : foundIndex !== null ? (
                    <>
                      Solution verified at index{' '}
                      <span className="font-mono font-semibold text-success">{foundIndex}</span>.
                    </>
                  ) : (
                    <>Run complete — review the worked trace and summary.</>
                  )}
                </p>
              </>
            ) : (
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {problem.task}
              </p>
            )}
          </div>
        </>
      )}
    </motion.section>
  );
}
