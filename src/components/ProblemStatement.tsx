'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  CheckCircle2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
} from 'lucide-react';
import { useSessionStore } from '@/lib/store';
import { rise, spring } from '@/lib/motion';

function formatStepSummary(step: Record<string, unknown>): string {
  return Object.entries(step)
    .map(([key, value]) => {
      const formatted = Array.isArray(value)
        ? `[${value.join(', ')}]`
        : typeof value === 'object' && value !== null
        ? JSON.stringify(value)
        : String(value);
      return `${key}: ${formatted}`;
    })
    .join(' · ');
}

function PointerTag({ kind }: { kind: 'low' | 'mid' | 'high' }) {
  const colorClass =
    kind === 'low'
      ? 'bg-low-pointer text-white'
      : kind === 'mid'
      ? 'bg-mid-pointer text-white'
      : 'bg-high-pointer text-white';

  return (
    <motion.span
      layoutId={`pointer-${kind}`}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-tight shadow-xs ${colorClass}`}
    >
      {kind}
    </motion.span>
  );
}

export function ProblemStatement() {
  const { packTitle, problem, phase, foundIndex, assessment } = useSessionStore();
  const isFinished = phase === 'complete' || phase === 'revealed';
  const referenceSteps = isFinished ? assessment?.referenceSteps ?? [] : [];

  const [stepIndex, setStepIndex] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  // Reset stepper when starting a new run or finishing
  useEffect(() => {
    setStepIndex(0);
    setIsReplaying(false);
  }, [phase, referenceSteps.length]);

  useEffect(() => {
    if (!isReplaying || referenceSteps.length === 0) return;
    if (stepIndex >= referenceSteps.length - 1) {
      setIsReplaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, referenceSteps.length - 1));
    }, 850);
    return () => window.clearTimeout(timer);
  }, [isReplaying, stepIndex, referenceSteps.length]);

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

  // Derive visual pointers ONLY after run ends from the unlocked Trace Stepper
  const activeStep =
    isFinished && referenceSteps.length > 0 ? referenceSteps[stepIndex] : null;
  const activePointers: { low: number | null; mid: number | null; high: number | null } = {
    low:
      activeStep && typeof activeStep.low === 'number'
        ? activeStep.low
        : activeStep && typeof activeStep.left === 'number'
        ? activeStep.left
        : null,
    mid:
      activeStep && typeof activeStep.mid === 'number'
        ? activeStep.mid
        : activeStep && typeof activeStep.index === 'number'
        ? activeStep.index
        : null,
    high:
      activeStep && typeof activeStep.high === 'number'
        ? activeStep.high
        : activeStep && typeof activeStep.right === 'number'
        ? activeStep.right
        : null,
  };

  const hasRangeBounds =
    activePointers.low !== null && activePointers.high !== null;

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
          {rawInput && typeof rawInput.start === 'string' && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-low-pointer/25 bg-low-pointer/10 px-3 py-1">
              <span className="text-xs font-medium text-text-secondary">Start</span>
              <span className="font-mono text-sm font-bold text-low-pointer">
                {rawInput.start}
              </span>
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
          {/* 1. Indexed Array / Sequence — never pre-fills pointers during active turns */}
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
                const cellKinds = (['low', 'mid', 'high'] as const).filter(
                  (k) => activePointers[k] === index
                );
                const inRange =
                  !hasRangeBounds ||
                  (index >= activePointers.low! && index <= activePointers.high!);

                return (
                  <motion.div
                    key={index}
                    animate={{
                      opacity: inRange ? 1 : 0.4,
                      scale: isTargetFound ? 1.06 : inRange ? 1 : 0.96,
                    }}
                    transition={spring}
                    aria-label={`Index ${index}, value ${value}${
                      cellKinds.length ? `, ${cellKinds.join(' and ')}` : ''
                    }${isTargetFound ? ', target found' : ''}`}
                    className={`relative flex flex-col items-center justify-center rounded-xl border py-2 px-0.5 sm:px-1 transition-colors ${
                      arrayValues.length > 10 ? 'min-w-9 sm:min-w-10 flex-1 max-w-14' : ''
                    } ${
                      isTargetFound
                        ? 'border-success bg-success/15 text-success shadow-xs'
                        : cellKinds.includes('mid')
                        ? 'border-mid-pointer bg-mid-pointer/10 text-text'
                        : 'border-border bg-surface text-text'
                    }`}
                  >
                    <span className="font-mono text-sm sm:text-base font-semibold leading-none">
                      {String(value)}
                    </span>
                    <span className="mt-1.5 font-mono text-[11px] leading-none text-text-secondary">
                      {index}
                    </span>

                    {cellKinds.length > 0 && (
                      <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                        {cellKinds.map((kind) => (
                          <PointerTag key={kind} kind={kind} />
                        ))}
                      </div>
                    )}

                    {isTargetFound && <span className="sr-only">Found at index {index}</span>}
                  </motion.div>
                );
              })}
            </div>
          ) : expressions && expressions.length > 0 ? (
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

          {/* Task banner OR post-run Interactive Trace Stepper */}
          {isFinished && referenceSteps.length > 0 ? (
            <div className="mt-3.5 rounded-xl border border-border bg-surface p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Trace Replay ({stepIndex + 1}/{referenceSteps.length})
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsReplaying(false);
                      setStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={stepIndex === 0}
                    aria-label="Previous step"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-panel text-text-secondary transition-colors hover:bg-panel-muted hover:text-text disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStepIndex(0);
                      setIsReplaying(true);
                    }}
                    aria-label="Auto replay trace"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-panel px-2.5 text-xs font-medium text-text transition-colors hover:bg-panel-muted"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsReplaying(false);
                      setStepIndex((prev) => Math.min(referenceSteps.length - 1, prev + 1));
                    }}
                    disabled={stepIndex >= referenceSteps.length - 1}
                    aria-label="Next step"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-panel text-text-secondary transition-colors hover:bg-panel-muted hover:text-text disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="font-mono text-xs text-text-secondary leading-relaxed">
                {formatStepSummary(referenceSteps[stepIndex])}
              </p>
            </div>
          ) : (
            <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5">
              {isFinished ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  <p className="text-xs sm:text-sm text-text">
                    {foundIndex !== null && targetValue !== undefined ? (
                      <>
                        Target{' '}
                        <span className="font-mono font-semibold">{String(targetValue)}</span>{' '}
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
          )}
        </>
      )}
    </motion.section>
  );
}
