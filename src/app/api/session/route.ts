import { NextRequest, NextResponse } from 'next/server';
import { createSession } from '@/lib/server/pipeline';
import { getActivePack, getAllPacks, getEnabledPacks, getPackById } from '@/lib/packs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const requestedPackId =
      body && typeof body === 'object' && typeof body.packId === 'string'
        ? body.packId.trim()
        : undefined;

    const enabledPacks = getEnabledPacks();
    const allPacks = getAllPacks();
    const pack =
      (requestedPackId ? getPackById(requestedPackId) : undefined) ?? getActivePack();

    const { token, state } = await createSession(pack.id);
    const rawInput =
      pack.problem.input && typeof pack.problem.input === 'object'
        ? (pack.problem.input as Record<string, unknown>)
        : {};

    return NextResponse.json({
      token,
      state: {
        phase: state.phase,
        turn: state.turn,
        hintsUsed: state.hintsUsed,
        clarificationUsed: state.clarificationUsed,
        pointers: state.pointers,
        foundIndex: state.foundIndex,
        label: state.label,
      },
      packId: pack.id,
      packTitle: pack.title,
      visualizer: pack.visualizer ?? 'none',
      availablePacks: enabledPacks.map((p) => ({ id: p.id, title: p.title })),
      allPacks: allPacks.map((p) => ({ id: p.id, title: p.title })),
      conceptCard: pack.conceptCard,
      problem: {
        input: pack.problem.input,
        array: Array.isArray(rawInput.array) ? (rawInput.array as number[]) : undefined,
        target:
          typeof rawInput.target === 'number' || typeof rawInput.target === 'string'
            ? rawInput.target
            : undefined,
        display: pack.problem.display,
        task: pack.problem.task,
        requiredElements: pack.problem.requiredElements,
      },
    });
  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
