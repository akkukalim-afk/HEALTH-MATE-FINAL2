import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguageSwitcher } from '@/hooks/useLanguageSwitcher';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { getLanguageMeta } from '@/i18n/languages';
import { callAiraChat } from '@/services/airaClient';
import { executeAppControlAction } from '@/services/appController';
import {
  createNewConversation,
  forgetConversation,
  getOrCreateActiveConversation,
  setMessageFeedback,
  subscribeConversationMessages,
} from '@/services/conversations';
import { subscribePatientJourneys, type JourneyRecord } from '@/services/journeys';
import { useAuthStore } from '@/stores/authStore';
import { useVoiceControlStore } from '@/stores/voiceControlStore';

export function useAiraVoiceCommander(autoGreet = false) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { firebaseUser, profile } = useAuthStore();
  const { currentCode, currentMeta, changeLanguage } = useLanguageSwitcher();

  const {
    conversationId,
    messages,
    isThinking,
    handsFreeVoice,
    voiceEnabled,
    dockOpen,
    activeEmergency,
    satisfaction,
    lastExecutedAction,
    setConversationId,
    setMessages,
    setIsThinking,
    setHandsFreeVoice,
    setVoiceEnabled,
    setDockOpen,
    setGlobalSearchQuery,
    setActiveEmergency,
    setSatisfaction,
    setLastExecutedAction,
  } = useVoiceControlStore();

  const journeysRef = useRef<JourneyRecord[]>([]);
  const greetedRef = useRef(false);
  const relistenTimerRef = useRef<number | null>(null);
  const startListeningRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (profile?.voiceEnabled !== undefined) {
      setVoiceEnabled(profile.voiceEnabled);
    }
  }, [profile?.voiceEnabled, setVoiceEnabled]);

  const tts = useSpeechSynthesis({
    enabled: voiceEnabled,
    rate: profile?.voiceSpeed ?? 1,
    pitch: profile?.voicePitch ?? 1.07,
    preferredVoiceName: profile?.preferredVoiceName,
  });

  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = subscribePatientJourneys(firebaseUser.uid, (items) => {
      journeysRef.current = items;
    });
    return () => unsub();
  }, [firebaseUser]);

  useEffect(() => {
    if (!firebaseUser || conversationId) return;
    let cancelled = false;
    void getOrCreateActiveConversation(firebaseUser.uid, currentCode).then((id) => {
      if (!cancelled) setConversationId(id);
    });
    return () => {
      cancelled = true;
    };
  }, [firebaseUser, conversationId, currentCode, setConversationId]);

  useEffect(() => {
    if (!conversationId) return;
    const unsub = subscribeConversationMessages(conversationId, (items) => {
      setMessages(items);
    });
    return () => unsub();
  }, [conversationId, setMessages]);

  useEffect(() => {
    if (!autoGreet || greetedRef.current || !voiceEnabled) return;
    const handleFirstGesture = (e: PointerEvent) => {
      greetedRef.current = true;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button[data-mic-button="true"]')) return;
      tts.speak(t('home.greeting'), currentMeta.speechCode);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    return () => window.removeEventListener('pointerdown', handleFirstGesture);
  }, [autoGreet, currentMeta.speechCode, t, tts, voiceEnabled]);

  useEffect(() => {
    return () => {
      if (relistenTimerRef.current !== null) {
        window.clearTimeout(relistenTimerRef.current);
      }
    };
  }, []);

  const handleSendMessage = useCallback(
    async (rawText: string, viaVoice = false) => {
      const text = rawText.trim();
      if (!text || !firebaseUser) return;
      if (relistenTimerRef.current !== null) {
        window.clearTimeout(relistenTimerRef.current);
        relistenTimerRef.current = null;
      }

      const lower = text.toLowerCase();
      if (lower.includes('forget my last conversation')) {
        if (conversationId) {
          await forgetConversation(conversationId);
          const freshId = await createNewConversation(firebaseUser.uid, currentCode);
          setConversationId(freshId);
          setMessages([]);
        }
        return;
      }

      if (lower.includes('delete my data')) {
        navigate('/settings');
        return;
      }

      let activeId = conversationId;
      if (!activeId) {
        activeId = await createNewConversation(firebaseUser.uid, currentCode);
        setConversationId(activeId);
      }

      setIsThinking(true);
      try {
        const result = await callAiraChat(
          {
            message: text,
            language: currentCode,
            conversationId: activeId,
            channel: 'web',
            recentTurns: messages.slice(-6).map((m) => ({
              role: m.role,
              text: m.text,
              intent: m.intent,
              entities: m.entities,
            })),
          },
          {
            name: profile?.fullName,
            city: profile?.city,
            uid: firebaseUser.uid,
          },
        );

        const targetLang =
          result.switchLanguage ||
          (typeof result.entities?.switchLanguage === 'string'
            ? result.entities.switchLanguage
            : undefined);
        if (targetLang && targetLang !== currentCode) {
          void changeLanguage(targetLang);
        }

        if (result.conversationId !== activeId) {
          setConversationId(result.conversationId);
        }

        if (result.appAction) {
          await executeAppControlAction(result.appAction, {
            uid: firebaseUser.uid,
            activeJourneys: journeysRef.current,
            navigate,
            setHandsFreeVoice,
            setVoiceEnabled,
            setGlobalSearchQuery,
            setLastExecutedAction,
          });
        }

        if (result.escalation?.isEmergency) {
          setActiveEmergency({
            escalation: result.escalation,
            message: result.reply,
          });
        }

        const spokenLangMeta = targetLang
          ? getLanguageMeta(targetLang).speechCode
          : currentMeta.speechCode;
        const shouldAutoListenNext =
          viaVoice &&
          handsFreeVoice &&
          voiceEnabled &&
          result.appAction?.type !== 'toggle_voice' &&
          result.appAction?.type !== 'toggle_hands_free' &&
          !result.escalation?.isEmergency &&
          result.intent !== 'emergency' &&
          result.entities?.socialType !== 'farewell';

        tts.speak(result.reply, spokenLangMeta, {
          onEnd: () => {
            if (!shouldAutoListenNext) return;
            relistenTimerRef.current = window.setTimeout(() => {
              relistenTimerRef.current = null;
              startListeningRef.current();
            }, 420);
          },
        });
      } finally {
        setIsThinking(false);
      }
    },
    [
      changeLanguage,
      conversationId,
      currentCode,
      currentMeta.speechCode,
      firebaseUser,
      handsFreeVoice,
      messages,
      navigate,
      profile?.city,
      profile?.fullName,
      setActiveEmergency,
      setConversationId,
      setGlobalSearchQuery,
      setHandsFreeVoice,
      setIsThinking,
      setLastExecutedAction,
      setMessages,
      setVoiceEnabled,
      tts,
      voiceEnabled,
    ],
  );

  const stt = useSpeechRecognition({
    speechLang: currentMeta.speechCode,
    languageCode: currentCode,
    onBeforeStart: () => {
      greetedRef.current = true;
      if (relistenTimerRef.current !== null) {
        window.clearTimeout(relistenTimerRef.current);
        relistenTimerRef.current = null;
      }
      tts.stop();
    },
    onFallbackNeeded: () => {
      // Keep voice loop safe on browsers blocking microphone
    },
    onFinalTranscript: (transcript) => {
      void handleSendMessage(transcript, true);
    },
  });

  startListeningRef.current = stt.start;

  const handleForgetConversation = useCallback(async () => {
    if (!firebaseUser || !conversationId) return;
    tts.stop();
    await forgetConversation(conversationId);
    const nextId = await createNewConversation(firebaseUser.uid, currentCode);
    setConversationId(nextId);
    setMessages([]);
  }, [conversationId, currentCode, firebaseUser, setConversationId, setMessages, tts]);

  const submitFeedback = useCallback(
    (rating: 'up' | 'down') => {
      setSatisfaction(rating);
      if (conversationId) void setMessageFeedback(conversationId, rating);
    },
    [conversationId, setSatisfaction],
  );

  return {
    conversationId,
    messages,
    isThinking,
    handsFreeVoice,
    setHandsFreeVoice,
    voiceEnabled,
    setVoiceEnabled,
    dockOpen,
    setDockOpen,
    activeEmergency,
    setActiveEmergency,
    satisfaction,
    lastExecutedAction,
    tts,
    stt,
    currentCode,
    currentMeta,
    handleSendMessage,
    handleForgetConversation,
    submitFeedback,
  };
}
