import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mic, Send, Sparkles, Square, Volume2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AiraMascot } from '@/components/brand/AiraMascot';
import { ChatView } from '@/components/chat/ChatView';
import { EmergencyBanner } from '@/components/emergency/EmergencyBanner';
import { useAiraVoiceCommander } from '@/hooks/useAiraVoiceCommander';

export function GlobalVoiceDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const aira = useAiraVoiceCommander(false);

  const isHomePage = pathname === '/home';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setDraft('');
    void aira.handleSendMessage(clean, false);
  };

  return (
    <>
      {aira.activeEmergency && (
        <EmergencyBanner
          escalation={aira.activeEmergency.escalation}
          message={aira.activeEmergency.message}
          onDismiss={() => aira.setActiveEmergency(null)}
        />
      )}

      {!isHomePage && (
        <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-3">
          {aira.dockOpen && (
            <div className="w-[92vw] max-w-md rounded-3xl border border-white/90 bg-white/92 backdrop-blur-xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary to-primary-light text-white">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4" />
                  <div>
                    <div className="font-display text-sm font-bold leading-tight">
                      Hospital Receptionist
                    </div>
                    <div className="text-[11px] text-lavender-100">
                      {aira.lastExecutedAction || 'Ask anything or control any screen by voice'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => aira.setDockOpen(false)}
                  aria-label="Close voice assistant drawer"
                  className="rounded-full p-1 hover:bg-white/20 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto p-3">
                {aira.messages.length === 0 ? (
                  <div className="rounded-2xl bg-lavender-50 p-3.5 text-xs text-primary-dark space-y-2">
                    <p className="font-semibold">{t('home.greeting')}</p>
                    <p className="text-slate-600">
                      Try saying: &ldquo;Book an appointment&rdquo;, &ldquo;Set a medicine alarm for
                      Metformin at 8:30 AM&rdquo;, or &ldquo;Open My Journey&rdquo;.
                    </p>
                  </div>
                ) : (
                  <ChatView
                    messages={aira.messages.slice(-6)}
                    isThinking={aira.isThinking}
                    isSpeaking={aira.tts.isSpeaking}
                    onReplayVoice={(txt, l) => aira.tts.speak(txt, l === aira.currentCode ? aira.currentMeta.speechCode : `${l}-IN`)}
                    onStopVoice={aira.tts.stop}
                    onQuickReply={(chip) => {
                      const lower = chip.toLowerCase();
                      if (lower.includes('view appointments')) navigate('/appointments');
                      else if (lower === 'know my journey') navigate('/journey');
                      else void aira.handleSendMessage(chip);
                    }}
                    onSelectDoctor={(doc) => {
                      aira.setDockOpen(false);
                      navigate(`/appointments?doctorId=${doc.id}`);
                    }}
                    onFeedback={aira.submitFeedback}
                    onForgetConversation={() => void aira.handleForgetConversation()}
                    satisfaction={aira.satisfaction}
                  />
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-lavender-100 bg-white px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={aira.stt.toggle}
                  aria-label={aira.stt.isListening ? 'Stop listening' : 'Speak to Hospital Receptionist'}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow transition ${
                    aira.stt.isListening ? 'bg-rose-500 animate-pulse' : 'bg-primary'
                  }`}
                >
                  {aira.stt.isListening ? (
                    <Square className="h-3.5 w-3.5 fill-white" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask Receptionist or command app..."
                  className="flex-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send voice assistant query"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-lavender-100 text-primary hover:bg-primary hover:text-white transition"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          <div className="flex items-center gap-2">
            {aira.tts.isSpeaking && (
              <button
                type="button"
                onClick={aira.tts.stop}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 shadow-lg"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Speaking... Tap to stop</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => aira.setDockOpen(!aira.dockOpen)}
              aria-label="Toggle Hospital Receptionist Voice"
              className="group flex items-center gap-2 rounded-full border border-white/90 bg-white/95 pl-2 pr-4 py-1.5 shadow-xl hover:border-primary transition"
            >
              <AiraMascot
                size="sm"
                variant="nurse"
                mood={aira.stt.isListening ? 'listening' : 'happy'}
                className="!w-10 !h-10"
              />
              <div className="text-left leading-tight">
                <div className="text-xs font-bold text-primary-dark">Hospital Receptionist</div>
                <div className="text-[10px] text-primary font-medium">
                  {aira.stt.isListening ? 'Listening...' : 'Control App / Ask'}
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
