'use client';

import { create } from 'zustand';
import { Phase, UnderstandingLabel, ChatResponse } from '@/lib/schema';
import { getPackProgressMap, recordPackProgress, type ProgressMap } from '@/lib/progress';
import type {
  ConceptCardData,
  DsaChatResponse,
  PackSummary,
  ProblemData,
} from '@/lib/tutorClient';

export type TutorActionType = ChatResponse['tutor']['action'];
export type TutorMode = 'lobby' | 'pack' | 'general';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  action?: TutorActionType;
  isFallback?: boolean;
  timestamp: number;
}

export interface PendingRetry {
  message: string;
  turnNumber: number;
  action?: 'reveal';
  errorMessage: string;
}

export interface SessionState {
  mode: TutorMode;
  sessionToken: string | null;
  packId: string | null;
  packTitle: string;
  visualizer: string;
  availablePacks: PackSummary[];
  conceptCard: ConceptCardData | null;
  problem: ProblemData | null;
  phase: Phase;
  turn: number;
  hintsUsed: number;
  clarificationUsed: boolean;
  pointers: { low: number | null; mid: number | null; high: number | null };
  foundIndex: number | null;
  label: UnderstandingLabel | null;
  messages: Message[];
  status: 'idle' | 'sending' | 'error';
  assessment: ChatResponse['assessment'];
  pendingRetry: PendingRetry | null;
  progressMap: ProgressMap;
}

interface SessionStore extends SessionState {
  setSession: (
    token: string,
    state: Partial<SessionState>,
    initialMessages?: Message[]
  ) => void;
  applyChatResponse: (response: ChatResponse) => void;
  applyGeneralDsaResponse: (response: DsaChatResponse) => void;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  setStatus: (status: SessionState['status']) => void;
  setPendingRetry: (pending: PendingRetry | null) => void;
  optimisticAddUserMessage: (content: string) => void;
  enterLobby: () => void;
  refreshProgress: () => void;
  reset: () => void;
  startNewRun: (packId?: string, preserveHistory?: boolean) => Promise<void>;
}

function createLobbyWelcomeMessage(): Message {
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content:
      'Hi! I\'m your AI Socratic DSA Tutor. Type "Binary Search" (or pick a topic below) to open its Practice Problem & Concept Card on the side, or ask any Data Structures & Algorithms question to reason through it step by step.',
    timestamp: Date.now(),
  };
}

function buildPackWelcomeMessage(packTitle: string, problem: ProblemData | null): Message {
  const details = problem
    ? `${problem.display} ${problem.task}`.trim()
    : 'Explain your step-by-step reasoning in your own words.';
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: `Opened ${packTitle}! Check the Practice Problem and Concept Card on the side.\n\n${details}`,
    timestamp: Date.now(),
  };
}

const initialState: SessionState = {
  mode: 'lobby',
  sessionToken: null,
  packId: null,
  packTitle: 'DSA Socratic Tutor',
  visualizer: 'none',
  availablePacks: [],
  conceptCard: null,
  problem: null,
  phase: 'awaiting',
  turn: 0,
  hintsUsed: 0,
  clarificationUsed: false,
  pointers: { low: null, mid: null, high: null },
  foundIndex: null,
  label: null,
  messages: [createLobbyWelcomeMessage()],
  status: 'idle',
  assessment: null,
  pendingRetry: null,
  progressMap: {},
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  ...initialState,

  setSession: (token, state, initialMessages) => {
    const packTitle = state.packTitle ?? 'DSA Socratic Tutor';
    const problem = state.problem ?? null;
    set({
      mode: 'pack',
      sessionToken: token,
      packId: state.packId ?? null,
      packTitle,
      visualizer: state.visualizer ?? 'none',
      availablePacks: state.availablePacks ?? [],
      conceptCard: state.conceptCard ?? null,
      problem,
      phase: state.phase ?? 'awaiting',
      turn: state.turn ?? 0,
      hintsUsed: state.hintsUsed ?? 0,
      clarificationUsed: state.clarificationUsed ?? false,
      pointers: state.pointers ?? { low: null, mid: null, high: null },
      foundIndex: state.foundIndex ?? null,
      label: state.label ?? null,
      messages: initialMessages ?? [buildPackWelcomeMessage(packTitle, problem)],
      status: 'idle',
      assessment: null,
      pendingRetry: null,
    });
  },

  applyChatResponse: (response) =>
    set((prev) => {
      const nextProgress = response.assessment
        ? recordPackProgress(prev.packId, response.assessment.level)
        : prev.progressMap;

      return {
        sessionToken: response.token,
        phase: response.state.phase,
        turn: response.state.turn,
        hintsUsed: response.state.hintsUsed,
        clarificationUsed: response.state.clarificationUsed,
        pointers: response.state.pointers,
        foundIndex: response.state.foundIndex,
        label: response.state.label,
        assessment: response.assessment,
        progressMap: nextProgress,
        status: 'idle',
        pendingRetry: null,
        messages: [
          ...prev.messages,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: response.tutor.text,
            action: response.tutor.action,
            isFallback: response.tutor.isFallback,
            timestamp: Date.now(),
          },
        ],
      };
    }),

  applyGeneralDsaResponse: (response) =>
    set((prev) => ({
      mode: 'general',
      packId: null,
      packTitle: response.topic || prev.packTitle,
      conceptCard: response.conceptCard ?? prev.conceptCard,
      problem: response.problem ?? prev.problem,
      status: 'idle',
      pendingRetry: null,
      messages: [
        ...prev.messages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: response.reply,
          action: response.action,
          isFallback: response.isFallback,
          timestamp: Date.now(),
        },
      ],
    })),

  addMessage: (message) =>
    set((prev) => ({
      messages: [
        ...prev.messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        },
      ],
    })),

  setStatus: (status) => set({ status }),

  setPendingRetry: (pendingRetry) => set({ pendingRetry }),

  optimisticAddUserMessage: (content) =>
    set((prev) => ({
      messages: [
        ...prev.messages,
        {
          id: `optimistic-${Date.now()}`,
          role: 'user',
          content,
          timestamp: Date.now(),
        },
      ],
      status: 'sending',
      pendingRetry: null,
    })),

  enterLobby: () =>
    set({
      ...initialState,
      progressMap: getPackProgressMap(),
      messages: [createLobbyWelcomeMessage()],
    }),

  refreshProgress: () =>
    set({
      progressMap: getPackProgressMap(),
    }),

  reset: () =>
    set({
      ...initialState,
      progressMap: getPackProgressMap(),
      messages: [createLobbyWelcomeMessage()],
    }),

  startNewRun: async (packId, preserveHistory = false) => {
    const targetPackId = packId ?? get().packId ?? undefined;
    set({ status: 'sending', pendingRetry: null });
    try {
      const { startNewRun } = await import('@/lib/tutorClient');
      const data = await startNewRun(targetPackId);
      const welcome = buildPackWelcomeMessage(
        data.packTitle ?? data.packId,
        data.problem
      );
      const nextMessages = preserveHistory
        ? [...get().messages, welcome]
        : [welcome];

      useSessionStore.getState().setSession(
        data.token,
        {
          ...data.state,
          packId: data.packId,
          packTitle: data.packTitle ?? data.packId,
          visualizer: data.visualizer ?? 'none',
          availablePacks: data.availablePacks ?? [],
          conceptCard: data.conceptCard,
          problem: data.problem,
        },
        nextMessages
      );
    } catch (error) {
      set({
        status: 'error',
        pendingRetry: {
          message: '',
          turnNumber: 0,
          errorMessage:
            error instanceof Error ? error.message : 'Unable to start a new run.',
        },
      });
    }
  },
}));
