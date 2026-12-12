import { create } from 'zustand';
import type { ChatMessage, EscalationPayload } from '@/types/chat';

interface VoiceControlState {
  conversationId: string | null;
  messages: ChatMessage[];
  isThinking: boolean;
  handsFreeVoice: boolean;
  voiceEnabled: boolean;
  dockOpen: boolean;
  globalSearchQuery: string;
  activeEmergency: { escalation: EscalationPayload; message: string } | null;
  satisfaction: 'up' | 'down' | null;
  lastExecutedAction: string | null;

  setConversationId: (id: string | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setIsThinking: (thinking: boolean) => void;
  setHandsFreeVoice: (enabled: boolean) => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setDockOpen: (open: boolean) => void;
  setGlobalSearchQuery: (q: string) => void;
  setActiveEmergency: (payload: { escalation: EscalationPayload; message: string } | null) => void;
  setSatisfaction: (rating: 'up' | 'down' | null) => void;
  setLastExecutedAction: (action: string | null) => void;
}

export const useVoiceControlStore = create<VoiceControlState>((set) => ({
  conversationId: null,
  messages: [],
  isThinking: false,
  handsFreeVoice: true,
  voiceEnabled: true,
  dockOpen: false,
  globalSearchQuery: '',
  activeEmergency: null,
  satisfaction: null,
  lastExecutedAction: null,

  setConversationId: (conversationId) => set({ conversationId }),
  setMessages: (messages) => set({ messages }),
  setIsThinking: (isThinking) => set({ isThinking }),
  setHandsFreeVoice: (handsFreeVoice) => set({ handsFreeVoice }),
  setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
  setDockOpen: (dockOpen) => set({ dockOpen }),
  setGlobalSearchQuery: (globalSearchQuery) => set({ globalSearchQuery }),
  setActiveEmergency: (activeEmergency) => set({ activeEmergency }),
  setSatisfaction: (satisfaction) => set({ satisfaction }),
  setLastExecutedAction: (lastExecutedAction) => set({ lastExecutedAction }),
}));
