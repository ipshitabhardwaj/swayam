import { create } from 'zustand';
import type { ConversationState, VoiceState, ActionObject, Message } from '../types';

interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  action?: ActionObject;
  timestamp: number;
}

interface VoiceStore extends VoiceState {
  sessionId: string | null;
  turns: ConversationTurn[];
  currentAction: ActionObject | null;
  messages: Message[];
  volume: number;
  waveformData: number[];

  setListening: (v: boolean) => void;
  setSpeaking: (v: boolean) => void;
  setProcessing: (v: boolean) => void;
  setSilenceDuration: (ms: number) => void;
  setThreshold: (ms: number) => void;
  setSpeechConfidence: (v: number) => void;
  setConversationState: (s: ConversationState) => void;
  setSessionId: (id: string) => void;
  addTurn: (turn: ConversationTurn) => void;
  setCurrentAction: (a: ActionObject | null) => void;
  addMessage: (m: Message) => void;
  setVolume: (v: number) => void;
  setWaveformData: (d: number[]) => void;
  reset: () => void;
}

export const useVoiceStore = create<VoiceStore>((set) => ({
  isListening: false,
  isSpeaking: false,
  isProcessing: false,
  silenceDurationMs: 0,
  thresholdMs: 4000,
  speechConfidence: 0,
  conversationState: 'idle',
  sessionId: null,
  turns: [],
  currentAction: null,
  messages: [],
  volume: 0,
  waveformData: [],

  setListening: (v) => set({ isListening: v }),
  setSpeaking: (v) => set({ isSpeaking: v }),
  setProcessing: (v) => set({ isProcessing: v }),
  setSilenceDuration: (ms) => set({ silenceDurationMs: ms }),
  setThreshold: (ms) => set({ thresholdMs: ms }),
  setSpeechConfidence: (v) => set({ speechConfidence: v }),
  setConversationState: (s) => set({ conversationState: s }),
  setSessionId: (id) => set({ sessionId: id }),
  addTurn: (turn) => set((state) => ({ turns: [...state.turns, turn] })),
  setCurrentAction: (a) => set({ currentAction: a }),
  addMessage: (m) => set((state) => ({ messages: [...state.messages, m] })),
  setVolume: (v) => set({ volume: v }),
  setWaveformData: (d) => set({ waveformData: d }),
  reset: () =>
    set({
      isListening: false,
      isSpeaking: false,
      isProcessing: false,
      silenceDurationMs: 0,
      conversationState: 'idle',
      turns: [],
      currentAction: null,
      volume: 0,
      waveformData: [],
    }),
}));
