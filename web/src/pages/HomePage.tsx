import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CalendarPlus,
  Check,
  CreditCard,
  GitBranch,
  Headset,
  MessageSquare,
  PhoneCall,
  Pill,
  Route as RouteIcon,
  Sparkles,
  Stethoscope,
  Stethoscope as ConsultIcon,
  Volume2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LanguageChipPanel } from '@/components/layout/LanguageSelector';
import { MicWaveformBar } from '@/components/voice/MicWaveformBar';
import { ChatView } from '@/components/chat/ChatView';
import { EmergencyBanner } from '@/components/emergency/EmergencyBanner';
import { HospitalMap } from '@/components/hospitals/HospitalMap';
import {
  MessageDoctorModal,
  type MessageDoctorTarget,
} from '@/components/doctors/MessageDoctorModal';
import { CATALOG_DOCTORS, CATALOG_HOSPITALS } from '@/data/hospitalCatalog';
import { useAiraVoiceCommander } from '@/hooks/useAiraVoiceCommander';
import { subscribePatientAppointments, type AppointmentRecord } from '@/services/appointments';
import { subscribePatientDoctorMessages, type DoctorMessageTicket } from '@/services/handoffs';
import { fetchHospitals } from '@/services/hospitals';
import { subscribePatientJourneys, type JourneyRecord } from '@/services/journeys';
import { getBrowserLlmConfig } from '@/services/llmBrowserAdapter';
import {
  formatTime12h,
  subscribeMedicineAlarms,
  type MedicineAlarmRecord,
} from '@/services/medicineAlarms';
import { useAuthStore } from '@/stores/authStore';
import { useVoiceControlStore } from '@/stores/voiceControlStore';
import type { DoctorSummary } from '@/types/chat';

function KpiSparkline({ color, id }: { color: string; id: string }) {
  return (
    <svg viewBox="0 0 110 42" className="w-24 h-10 shrink-0" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path
        d="M4 36 C 20 34, 28 24, 42 26 C 56 28, 66 14, 80 18 C 92 22, 98 8, 106 6 L 106 40 L 4 40 Z"
        fill={`url(#${id})`}
      />
      <path
        d="M4 36 C 20 34, 28 24, 42 26 C 56 28, 66 14, 80 18 C 92 22, 98 8, 106 6"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function initialsFromName(name: string): string {
  const clean = name.replace(/^dr\.?\s*/i, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HM';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { firebaseUser, profile } = useAuthStore();
  const { globalSearchQuery } = useVoiceControlStore();
  const aira = useAiraVoiceCommander(true);

  const { data: hospitals = CATALOG_HOSPITALS } = useQuery({
    queryKey: ['hospitals'],
    queryFn: fetchHospitals,
    initialData: CATALOG_HOSPITALS,
  });

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [journeys, setJourneys] = useState<JourneyRecord[]>([]);
  const [alarms, setAlarms] = useState<MedicineAlarmRecord[]>([]);
  const [handoffs, setHandoffs] = useState<DoctorMessageTicket[]>([]);
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [autoExpandText, setAutoExpandText] = useState(false);
  const [messageTarget, setMessageTarget] = useState<MessageDoctorTarget | null>(null);

  const llmConfig = getBrowserLlmConfig();

  useEffect(() => {
    if (!firebaseUser) return;
    const u1 = subscribePatientAppointments(firebaseUser.uid, setAppointments);
    const u2 = subscribePatientJourneys(firebaseUser.uid, setJourneys);
    const u3 = subscribeMedicineAlarms(firebaseUser.uid, setAlarms);
    const u4 = subscribePatientDoctorMessages(firebaseUser.uid, setHandoffs);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [firebaseUser]);

  useEffect(() => {
    if (aira.messages.length > 0) {
      setShowChatPanel(true);
    }
  }, [aira.messages.length]);

  useEffect(() => {
    if (aira.stt.voiceError) {
      setAutoExpandText(true);
    }
  }, [aira.stt.voiceError]);

  const filteredAppointments = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return appointments.slice(0, 4);
    return appointments
      .filter(
        (a) =>
          a.doctorName.toLowerCase().includes(q) ||
          a.specialty.toLowerCase().includes(q) ||
          a.hospitalName.toLowerCase().includes(q) ||
          a.slotLabel.toLowerCase().includes(q),
      )
      .slice(0, 4);
  }, [appointments, globalSearchQuery]);

  const activeJourney = journeys.find((j) => j.status === 'active') || journeys[0] || null;

  const journeyStepperItems = useMemo(() => {
    const idx = activeJourney?.currentStageIndex ?? 3;
    return [
      { key: 'registration', label: 'Registration', done: idx >= 0 || appointments.length > 0, active: !activeJourney && appointments.length === 0 },
      { key: 'verification', label: 'Triage & Verified', done: idx >= 1, active: idx === 1 },
      { key: 'appointment', label: 'Appointment', done: idx >= 2, active: idx === 2 },
      { key: 'checkin', label: 'Check-In', done: idx >= 5, active: idx >= 3 && idx <= 4 },
      { key: 'consultation', label: 'Consultation', done: idx >= 6, active: idx === 5 },
    ];
  }, [activeJourney, appointments.length]);

  const liveConversationsPreview = useMemo(() => {
    const userMsgs = aira.messages.filter((m) => m.role === 'user');
    if (userMsgs.length > 0) {
      return userMsgs
        .slice(-3)
        .reverse()
        .map((m) => ({
          id: m.id,
          initials: initialsFromName(profile?.fullName || 'Patient'),
          name: profile?.fullName || 'Patient Session',
          topic: m.text.slice(0, 56),
          status: 'Live',
        }));
    }
    return [
      {
        id: 'sample-1',
        initials: 'AI',
        name: 'Hospital Receptionist',
        topic: 'Say "Book an appointment" for guided doctor & time booking',
        status: 'Ready',
      },
      {
        id: 'sample-2',
        initials: 'RX',
        name: 'Medicine Alarm Assistant',
        topic: 'Say "Set a medicine alarm for Metformin at 8:30 AM"',
        status: 'Ready',
      },
      {
        id: 'sample-3',
        initials: 'MP',
        name: 'App Navigator',
        topic: 'Say "Open My Journey" or switch any of 11 languages',
        status: 'Ready',
      },
    ];
  }, [aira.messages, profile?.fullName]);

  const alertQueue = useMemo(() => {
    const items: Array<{ id: string; code: string; title: string; subtitle: string; level: 'Urgent' | 'Pending'; to: string }> = [];
    handoffs
      .filter((h) => h.status !== 'resolved')
      .slice(0, 2)
      .forEach((h, i) => {
        items.push({
          id: h.id,
          code: `HD-${101 + i}`,
          title: h.reason,
          subtitle: h.summary.slice(0, 62),
          level: h.priority === 'urgent' ? 'Urgent' : 'Pending',
          to: '/staff',
        });
      });
    alarms
      .filter((a) => a.enabled)
      .slice(0, 3)
      .forEach((a, i) => {
        items.push({
          id: a.id,
          code: `RX-${201 + i}`,
          title: `${a.medicineName} • Daily Alarm`,
          subtitle: `Scheduled daily at ${formatTime12h(a.timeOfDay)}${a.notes ? ` (${a.notes})` : ''}`,
          level: 'Pending',
          to: '/medicine-alarms',
        });
      });
    return items.slice(0, 3);
  }, [alarms, handoffs]);

  const quickActions = [
    {
      id: 'book',
      label: t('home.quickActions.book'),
      icon: CalendarPlus,
      onClick: () => void aira.handleSendMessage(t('home.quickActions.book')),
    },
    {
      id: 'find-doctor',
      label: t('home.quickActions.findDoctor'),
      icon: Stethoscope,
      onClick: () => void aira.handleSendMessage(t('home.quickActions.findDoctor')),
    },
    {
      id: 'journey',
      label: t('home.quickActions.journey'),
      icon: RouteIcon,
      onClick: () => navigate('/journey'),
    },
    {
      id: 'billing',
      label: t('home.quickActions.billing'),
      icon: CreditCard,
      onClick: () => void aira.handleSendMessage(t('home.quickActions.billing')),
    },
    {
      id: 'medicine',
      label: t('home.quickActions.medicine'),
      icon: Pill,
      onClick: () => void aira.handleSendMessage(t('home.quickActions.medicine')),
    },
    {
      id: 'talk-doctor',
      label: t('home.quickActions.talkDoctor'),
      icon: PhoneCall,
      onClick: () => void aira.handleSendMessage(t('home.quickActions.talkDoctor')),
    },
  ];

  const handleSelectDoctor = (doctor: DoctorSummary) => {
    navigate(`/appointments?doctorId=${doctor.id}`);
  };

  return (
    <DashboardLayout>
      {aira.activeEmergency && (
        <EmergencyBanner
          escalation={aira.activeEmergency.escalation}
          message={aira.activeEmergency.message}
          onDismiss={() => aira.setActiveEmergency(null)}
        />
      )}

      <div className="space-y-5">
        {/* Page Title Banner matching Staff Desk / Care Desk reference */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary-dark">
              WebPilot Health <span className="text-primary-light">Care Desk</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Hospital operations, voice appointments, patient communications, and live journeys — all in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-lavender-200 px-3 py-1 text-xs font-semibold text-primary-dark shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>{llmConfig.enabled ? 'Gemini 2.5 Flash • Active' : 'Hospital Receptionist • Ready'}</span>
            </span>

            <button
              type="button"
              onClick={() => aira.tts.speak(t('home.greeting'), aira.currentMeta.speechCode)}
              aria-label="Hear receptionist greeting"
              className="inline-flex items-center gap-1.5 rounded-full border border-lavender-300 bg-white/90 px-3 py-1 text-xs font-semibold text-primary-dark hover:border-primary transition shadow-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary" />
              <span>Speak greeting</span>
            </button>
          </div>
        </motion.section>

        {/* Row 1: 3 KPI Sparkline Cards matching reference mockup */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="hm-glass-card rounded-card p-5 text-left flex items-center justify-between gap-3 hover:border-primary/40 transition"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lavender-100 text-primary">
                  <Calendar className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-600">Appointments</span>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-primary-dark">
                {appointments.filter((a) => a.status === 'confirmed').length}
              </div>
              <div className="text-[11px] font-semibold text-emerald-600">
                ↑ {appointments.length} total bookings
              </div>
            </div>
            <KpiSparkline color="#7C3AED" id="kpi-appts" />
          </button>

          <button
            type="button"
            onClick={() => aira.stt.toggle()}
            className="hm-glass-card rounded-card p-5 text-left flex items-center justify-between gap-3 hover:border-emerald-300 transition"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <PhoneCall className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-600">Voice & Chat Turns</span>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-primary-dark">
                {aira.messages.length}
              </div>
              <div className="text-[11px] font-semibold text-emerald-600">
                ↑ {aira.handsFreeVoice ? 'Hands-Free Voice On' : 'Tap to speak'}
              </div>
            </div>
            <KpiSparkline color="#10B981" id="kpi-voice" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/medicine-alarms')}
            className="hm-glass-card rounded-card p-5 text-left flex items-center justify-between gap-3 hover:border-rose-300 transition"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-slate-600">Alarms & Escalations</span>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-primary-dark">
                {alarms.filter((a) => a.enabled).length + handoffs.filter((h) => h.status !== 'resolved').length}
              </div>
              <div className="text-[11px] font-semibold text-rose-600">
                {alarms.filter((a) => a.enabled).length} medicine alarms • {handoffs.filter((h) => h.status !== 'resolved').length} tickets
              </div>
            </div>
            <KpiSparkline color="#F43F5E" id="kpi-alerts" />
          </button>
        </section>

        {/* Multilingual Bar + Live AIRA Voice Assistant Console */}
        <LanguageChipPanel />

        {aira.lastExecutedAction && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2 text-xs font-semibold text-emerald-800">
            <span>Receptionist executed: {aira.lastExecutedAction}</span>
            <Check className="h-4 w-4 text-emerald-600" />
          </div>
        )}

        {showChatPanel && aira.messages.length > 0 ? (
          <ChatView
            messages={aira.messages}
            isThinking={aira.isThinking}
            isSpeaking={aira.tts.isSpeaking}
            onReplayVoice={(text, lang) => {
              const speechCode = lang === aira.currentCode ? aira.currentMeta.speechCode : `${lang}-IN`;
              aira.tts.speak(text, speechCode);
            }}
            onStopVoice={aira.tts.stop}
            onQuickReply={(reply) => {
              const lower = reply.toLowerCase();
              if (lower.includes('view appointments')) {
                navigate('/appointments');
              } else if (lower === 'know my journey' || lower === 'view my journey') {
                navigate('/journey');
              } else if (lower === 'get billing details') {
                navigate('/billing');
              } else if (lower === 'back to home') {
                setShowChatPanel(false);
              } else {
                void aira.handleSendMessage(reply);
              }
            }}
            onSelectDoctor={handleSelectDoctor}
            onMessageDoctor={(doc) =>
              setMessageTarget({
                id: doc.id,
                name: doc.name,
                specialty: doc.specialty,
                hospitalId: doc.hospitalId,
                hospitalName: doc.hospitalName,
              })
            }
            onFeedback={aira.submitFeedback}
            onForgetConversation={() => void aira.handleForgetConversation()}
            onBackToCards={() => setShowChatPanel(false)}
            satisfaction={aira.satisfaction}
          />
        ) : (
          <section className="hm-glass-card rounded-card-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-base sm:text-lg font-semibold text-primary-dark">
                  {t('home.greeting')}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Speak naturally in any language — your hospital receptionist can book appointments, control any screen, set medicine alarms, or recommend doctors.
                </p>
              </div>
              {aira.messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowChatPanel(true)}
                  className="rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white transition"
                >
                  Resume chat ({aira.messages.length})
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={action.onClick}
                    className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-lavender-200 bg-white/85 p-3 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-primary"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white transition">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-medium text-xs text-primary-dark leading-snug">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {aira.stt.voiceError && (
          <div className="max-w-xl mx-auto rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800">
            {aira.stt.voiceError}
          </div>
        )}

        <section className="py-1">
          <MicWaveformBar
            isListening={aira.stt.isListening}
            isTranscribing={aira.stt.isTranscribing}
            isSpeaking={aira.tts.isSpeaking}
            voiceEnabled={aira.voiceEnabled}
            onToggleVoiceEnabled={() => {
              if (aira.voiceEnabled) aira.tts.stop();
              aira.setVoiceEnabled(!aira.voiceEnabled);
            }}
            handsFreeVoice={aira.handsFreeVoice}
            onToggleHandsFreeVoice={() => aira.setHandsFreeVoice(!aira.handsFreeVoice)}
            autoExpandText={autoExpandText}
            transcript={
              aira.stt.interimTranscript || (aira.stt.isListening ? 'Listening — speak now...' : undefined)
            }
            audioLevel={aira.stt.audioLevel}
            onToggleMic={aira.stt.toggle}
            onSendText={(text) => void aira.handleSendMessage(text, false)}
          />
        </section>

        {/* Row 2: Recent Appointments (Left) + Live Conversations (Right) matching reference */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 hm-glass-card rounded-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
                  <CalendarCheck2 className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-primary-dark">
                    Recent Appointments
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest visits booked by voice or slot picker.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/appointments')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-lavender-300 bg-white/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  No appointments booked yet. Say <span className="font-semibold text-primary-dark">&ldquo;Book an appointment&rdquo;</span> or pick a top specialist!
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/appointments?doctorId=${CATALOG_DOCTORS[0]?.id}`)}
                  className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-light"
                >
                  Quick Book
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-lavender-100 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Doctor</th>
                      <th className="py-2 pr-3 font-medium">Department</th>
                      <th className="py-2 pr-3 font-medium">Date & Time</th>
                      <th className="py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lavender-100/80">
                    {filteredAppointments.map((appt) => (
                      <tr key={appt.id} className="hover:bg-lavender-50/50 transition">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender-100 text-[11px] font-bold text-primary-dark">
                              {initialsFromName(appt.doctorName)}
                            </span>
                            <span className="font-semibold text-primary-dark">{appt.doctorName}</span>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">{appt.specialty}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{appt.slotLabel}</td>
                        <td className="py-2.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              appt.status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : appt.status === 'cancelled'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            <span>
                              {appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 hm-glass-card rounded-card p-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
                <MessageSquare className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-primary-dark">
                  Live Conversations
                </h2>
                <p className="text-xs text-slate-500">
                  Active voice & text interactions with your receptionist.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {liveConversationsPreview.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => {
                    if (aira.messages.length > 0) setShowChatPanel(true);
                    else aira.stt.start();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setShowChatPanel(true);
                  }}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-lavender-100 bg-white/80 p-3 hover:border-primary/40 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lavender-100 text-xs font-bold text-primary-dark">
                      {conv.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-primary-dark truncate">{conv.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{conv.topic}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{conv.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Row 3: Patient Journey Status Stepper (Left) + Alerts & Escalation Queue (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 hm-glass-card rounded-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
                  <GitBranch className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-primary-dark">
                    Patient Journey Status
                  </h2>
                  <p className="text-xs text-slate-500">
                    {activeJourney
                      ? `${activeJourney.doctorName} (${activeJourney.token}) • Current: ${activeJourney.currentStage}`
                      : 'Progress from registration through consultation & follow-up.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/journey')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>Open timeline</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1 items-center pt-1">
              {journeyStepperItems.map((step, idx) => (
                <div key={step.key} className="flex items-center justify-center gap-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate('/journey')}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl px-1.5 py-2 transition min-w-0 flex-1 ${
                      step.active
                        ? 'bg-primary-soft border border-primary/35 shadow-sm'
                        : 'hover:bg-white/70'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${
                        step.done
                          ? 'bg-emerald-500 text-white'
                          : step.active
                            ? 'bg-primary text-white'
                            : 'bg-white border border-lavender-300 text-slate-600'
                      }`}
                    >
                      {step.done ? (
                        <Check className="h-4 w-4" />
                      ) : step.key === 'consultation' ? (
                        <ConsultIcon className="h-4 w-4" />
                      ) : (
                        <Calendar className="h-4 w-4" />
                      )}
                    </span>
                    <span className="text-[11px] font-semibold text-primary-dark text-center leading-tight truncate w-full">
                      {step.label}
                    </span>
                  </button>
                  {idx < journeyStepperItems.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-slate-300 shrink-0 hidden sm:block" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 hm-glass-card rounded-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
                  <Headset className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-primary-dark">
                    Escalation & Alert Queue
                  </h2>
                  <p className="text-xs text-slate-500">
                    Medicine reminders & care desk handoffs.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/medicine-alarms')}
                className="text-xs font-semibold text-primary hover:underline"
              >
                + Alarm
              </button>
            </div>

            {alertQueue.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-lavender-300 bg-white/70 p-4 text-xs text-slate-600">
                No urgent escalations or pending medicine alarms. Set a daily alarm by voice or open Medicine Alarm.
              </div>
            ) : (
              <div className="space-y-2.5">
                {alertQueue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.to)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-lavender-100 bg-white/80 p-3 text-left hover:border-primary/40 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          item.level === 'Urgent'
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        <AlertTriangle className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-primary-dark truncate">
                          {item.code} • {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                        item.level === 'Urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.level}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Partner Hospitals Interactive Map */}
        <HospitalMap
          hospitals={hospitals}
          onViewDoctors={(hosp) => navigate(`/doctors?hospitalId=${hosp.id}`)}
        />
      </div>

      {messageTarget && (
        <MessageDoctorModal doctor={messageTarget} onClose={() => setMessageTarget(null)} />
      )}
    </DashboardLayout>
  );
}
