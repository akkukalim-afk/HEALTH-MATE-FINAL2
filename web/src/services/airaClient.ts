import { httpsCallable } from 'firebase/functions';
import { addDoc, collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db, functions, shouldUseCloudFunctions } from '@/lib/firebase';
import { appendConversationMessage } from '@/services/conversations';
import { fetchDoctors, fetchDoctorSlots, fetchHospitals, type DoctorRecord } from '@/services/hospitals';
import {
  detectDoctorByName,
  EMERGENCY_PATTERNS,
  generateGroundedAiraReply,
  inferSpecialtyFromText,
  SPOKEN_LANGUAGE_NAMES,
  type PatientBillingSummary,
  type PatientReportSummary,
  type RecentChatTurn,
} from '@/services/airaResponder';
import { bookAppointmentCall, type AppointmentRecord } from '@/services/appointments';
import {
  detectWholeAppCommand,
  type AppControlAction,
} from '@/services/appController';
import type { JourneyRecord } from '@/services/journeys';
import { callBrowserGeminiLlm } from '@/services/llmBrowserAdapter';
import {
  type BookedAppointmentQueryPayload,
  type BookingFlowState,
  buildAppointmentBookedReply,
  buildAskDoctorOrBestPrompt,
  buildAskTimePrompt,
  buildSlotUnavailablePrompt,
  extractSpokenHourMinute,
  getBestRecommendedDoctor,
  matchSpokenSlot,
  pickDoctorFromMessage,
  wantsAppointmentBooking,
  wantsBestDoctorRecommendation,
} from '@/services/voiceBooking';
import type { DoctorSummary, EscalationPayload, UiHint } from '@/types/chat';

export interface AiraChatRequest {
  message: string;
  language: string;
  conversationId?: string;
  channel?: 'web' | 'telephony' | 'whatsapp';
  recentTurns?: RecentChatTurn[];
}

export interface AiraChatResponse {
  conversationId: string;
  reply: string;
  intent: string;
  entities: Record<string, unknown>;
  quickReplies: string[];
  doctors?: DoctorSummary[];
  uiHints: UiHint[];
  escalation?: EscalationPayload;
  handoffId?: string;
  switchLanguage?: string;
  appAction?: AppControlAction;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

async function fetchUserCollection<T>(collectionName: string, uid?: string): Promise<T[]> {
  if (!uid) return [];
  try {
    const snap = await getDocs(
      query(collection(db, collectionName), where('patientId', '==', uid), limit(10)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch {
    return [];
  }
}

function getLatestBookingFlow(recentTurns?: RecentChatTurn[]): BookingFlowState | null {
  if (!recentTurns || recentTurns.length === 0) return null;
  for (let i = recentTurns.length - 1; i >= 0; i -= 1) {
    const turn = recentTurns[i];
    if (turn?.role === 'assistant' && turn.entities?.bookingFlow) {
      const flow = turn.entities.bookingFlow as BookingFlowState;
      if (flow.stage === 'awaiting_doctor' || flow.stage === 'awaiting_time') {
        return flow;
      }
      return null;
    }
  }
  return null;
}

function isAbortOrOtherIntent(message: string): boolean {
  const lower = message.trim().toLowerCase();
  return (
    /^(cancel\s*(booking|this)|never\s*mind|stop|forget|bye|goodbye)\b/i.test(lower) ||
    /\b(thank\s*you|thanks|billing|invoice|report|medicine\s*alarm)\b/i.test(lower)
  );
}

async function finalizeAtomicBooking(params: {
  doctor: DoctorRecord;
  slotId: string;
  reason: string;
  lang: string;
  firstName: string;
  convId: string;
  flowState: BookingFlowState;
}): Promise<AiraChatResponse> {
  const { doctor, slotId, reason, lang, firstName, convId, flowState } = params;
  const booked = await bookAppointmentCall({
    doctorId: doctor.id,
    slotId,
    reason,
  });

  const bookedPayload: BookedAppointmentQueryPayload = {
    query: 'appointment booked',
    appointmentId: booked.appointmentId,
    journeyId: booked.journeyId,
    token: booked.token,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    hospitalId: doctor.hospitalId,
    hospitalName: doctor.hospitalName,
    slotId,
    slotLabel: booked.slotLabel,
  };

  return {
    conversationId: convId,
    reply: buildAppointmentBookedReply(lang, firstName, doctor, booked.slotLabel, booked.token),
    intent: 'book_appointment',
    entities: {
      query: 'appointment booked',
      bookedAppointment: bookedPayload,
      bookingFlow: {
        ...flowState,
        stage: 'confirmed',
        selectedDoctorId: doctor.id,
        selectedDoctorName: doctor.name,
      },
    },
    quickReplies: ['Know My Journey', 'View Appointments'],
    uiHints: [{ type: 'slot_picker', payload: bookedPayload }],
  };
}

async function tryVoiceBookingOrchestration(params: {
  message: string;
  lang: string;
  convId: string;
  firstName: string;
  city: string;
  doctors: DoctorRecord[];
  recentTurns?: RecentChatTurn[];
  uid?: string;
}): Promise<AiraChatResponse | null> {
  const { message, lang, convId, firstName, city, doctors, recentTurns, uid } = params;
  if (!uid || doctors.length === 0) return null;
  if (EMERGENCY_PATTERNS.some((rx) => rx.test(message))) return null;

  const activeFlow = getLatestBookingFlow(recentTurns);
  const startsBooking = wantsAppointmentBooking(message);

  if (!activeFlow && !startsBooking) return null;
  if (activeFlow && !startsBooking && isAbortOrOtherIntent(message)) return null;

  const langName = SPOKEN_LANGUAGE_NAMES[lang] || 'English';

  // Case 1: Starting a new appointment booking conversation
  if (startsBooking || !activeFlow) {
    const recentSymptomText = (recentTurns || [])
      .slice(-4)
      .filter((t) => t.role === 'user')
      .map((t) => t.text)
      .join(' ');
    const specialty =
      inferSpecialtyFromText(message) || inferSpecialtyFromText(recentSymptomText) || 'General Medicine';

    const { best, topThree } = getBestRecommendedDoctor(doctors, specialty, langName, city);
    const namedDocs = detectDoctorByName(message, doctors);
    const preselectedDoc =
      namedDocs[0] || (wantsBestDoctorRecommendation(message) ? best : null);

    const flowBase: BookingFlowState = {
      stage: 'awaiting_doctor',
      specialty,
      recommendedDoctorId: best.id,
      candidateDoctorIds: topThree.map((d) => d.id),
      reason: `${specialty} voice booking`,
    };

    if (!preselectedDoc) {
      return {
        conversationId: convId,
        reply: buildAskDoctorOrBestPrompt(lang, firstName, best, topThree),
        intent: 'book_appointment',
        entities: { specialty, bookingFlow: flowBase },
        doctors: topThree,
        quickReplies: ['Recommend the best doctor', best.name, 'Tomorrow 10:00 AM'],
        uiHints: [{ type: 'doctor_suggestions', payload: { specialty, doctors: topThree } }],
      };
    }

    // Doctor was already named or best requested in first sentence -> fetch open slots
    const slots = await fetchDoctorSlots(preselectedDoc.id);
    const openSlots = slots.filter((s) => s.status === 'open');
    const slotMatch = matchSpokenSlot(slots, message);
    const openLabels = openSlots.slice(0, 4).map((s) => s.label);

    if (slotMatch.hasTimeSignal && slotMatch.matchedSlot) {
      try {
        return await finalizeAtomicBooking({
          doctor: preselectedDoc,
          slotId: slotMatch.matchedSlot.id,
          reason: flowBase.reason || specialty,
          lang,
          firstName,
          convId,
          flowState: flowBase,
        });
      } catch {
        // Fall through to asking open slots cleanly if race happened
      }
    }

    const nextFlow: BookingFlowState = {
      ...flowBase,
      stage: 'awaiting_time',
      selectedDoctorId: preselectedDoc.id,
      selectedDoctorName: preselectedDoc.name,
    };
    return {
      conversationId: convId,
      reply:
        slotMatch.hasTimeSignal && !slotMatch.matchedSlot
          ? buildSlotUnavailablePrompt(lang, firstName, preselectedDoc, openLabels)
          : buildAskTimePrompt(lang, firstName, preselectedDoc, openLabels),
      intent: 'book_appointment',
      entities: { specialty, doctorName: preselectedDoc.name, bookingFlow: nextFlow },
      quickReplies: openLabels.slice(0, 3),
      uiHints: [{ type: 'quick_replies', payload: openLabels.slice(0, 3) }],
    };
  }

  // Case 2: Patient is responding to "choose doctor or recommend best doctor"
  if (activeFlow.stage === 'awaiting_doctor') {
    const candidates = activeFlow.candidateDoctorIds
      .map((id) => doctors.find((d) => d.id === id))
      .filter((d): d is DoctorRecord => Boolean(d));
    const fallbackBest =
      doctors.find((d) => d.id === activeFlow.recommendedDoctorId) || candidates[0] || doctors[0]!;

    let chosenDoc = pickDoctorFromMessage(message, candidates, doctors);
    const hasSpokenTime =
      Boolean(extractSpokenHourMinute(message)) ||
      /\b(tomorrow|today|morning|afternoon|evening|earliest|first available)\b|कल|రేపు|ನಾಳೆ|நாளை|നാളെ/i.test(
        message,
      );

    // If patient jumped straight to giving a time (e.g. "Tomorrow 10 AM"), use top recommended doctor
    if (!chosenDoc && hasSpokenTime) {
      chosenDoc = fallbackBest;
    }

    if (!chosenDoc) {
      const topThree = getBestRecommendedDoctor(doctors, activeFlow.specialty, langName, city).topThree;
      return {
        conversationId: convId,
        reply: buildAskDoctorOrBestPrompt(lang, firstName, fallbackBest, topThree),
        intent: 'book_appointment',
        entities: { bookingFlow: activeFlow },
        doctors: topThree,
        quickReplies: ['Recommend the best doctor', fallbackBest.name],
        uiHints: [{ type: 'doctor_suggestions', payload: { doctors: topThree } }],
      };
    }

    const slots = await fetchDoctorSlots(chosenDoc.id);
    const openSlots = slots.filter((s) => s.status === 'open');
    const openLabels = openSlots.slice(0, 4).map((s) => s.label);
    const slotMatch = matchSpokenSlot(slots, message);

    if (slotMatch.hasTimeSignal && slotMatch.matchedSlot) {
      try {
        return await finalizeAtomicBooking({
          doctor: chosenDoc,
          slotId: slotMatch.matchedSlot.id,
          reason: activeFlow.reason || chosenDoc.specialty,
          lang,
          firstName,
          convId,
          flowState: activeFlow,
        });
      } catch {
        // Ask for alternative slot
      }
    }

    const nextFlow: BookingFlowState = {
      ...activeFlow,
      stage: 'awaiting_time',
      selectedDoctorId: chosenDoc.id,
      selectedDoctorName: chosenDoc.name,
    };
    return {
      conversationId: convId,
      reply:
        slotMatch.hasTimeSignal && !slotMatch.matchedSlot
          ? buildSlotUnavailablePrompt(lang, firstName, chosenDoc, openLabels)
          : buildAskTimePrompt(lang, firstName, chosenDoc, openLabels),
      intent: 'book_appointment',
      entities: { doctorName: chosenDoc.name, bookingFlow: nextFlow },
      quickReplies: openLabels.slice(0, 3),
      uiHints: [{ type: 'quick_replies', payload: openLabels.slice(0, 3) }],
    };
  }

  // Case 3: Patient is answering "at what time are you willing to book?"
  if (activeFlow.stage === 'awaiting_time') {
    const switchedDoc = detectDoctorByName(message, doctors)[0];
    const targetDoc =
      switchedDoc ||
      doctors.find((d) => d.id === activeFlow.selectedDoctorId) ||
      doctors.find((d) => d.id === activeFlow.recommendedDoctorId) ||
      doctors[0]!;

    const slots = await fetchDoctorSlots(targetDoc.id);
    const openSlots = slots.filter((s) => s.status === 'open');
    const openLabels = openSlots.slice(0, 4).map((s) => s.label);
    const slotMatch = matchSpokenSlot(slots, message);

    if (slotMatch.hasTimeSignal && slotMatch.matchedSlot) {
      try {
        return await finalizeAtomicBooking({
          doctor: targetDoc,
          slotId: slotMatch.matchedSlot.id,
          reason: activeFlow.reason || targetDoc.specialty,
          lang,
          firstName,
          convId,
          flowState: activeFlow,
        });
      } catch {
        return {
          conversationId: convId,
          reply: buildSlotUnavailablePrompt(lang, firstName, targetDoc, openLabels),
          intent: 'book_appointment',
          entities: { bookingFlow: activeFlow },
          quickReplies: openLabels.slice(0, 3),
          uiHints: [{ type: 'quick_replies', payload: openLabels.slice(0, 3) }],
        };
      }
    }

    return {
      conversationId: convId,
      reply: slotMatch.hasTimeSignal
        ? buildSlotUnavailablePrompt(lang, firstName, targetDoc, openLabels)
        : buildAskTimePrompt(lang, firstName, targetDoc, openLabels),
      intent: 'book_appointment',
      entities: { bookingFlow: { ...activeFlow, selectedDoctorId: targetDoc.id } },
      quickReplies: openLabels.slice(0, 3),
      uiHints: [{ type: 'quick_replies', payload: openLabels.slice(0, 3) }],
    };
  }

  return null;
}

async function sparkHostingFallback(
  payload: AiraChatRequest,
  patientMeta?: { name?: string; city?: string; uid?: string },
): Promise<AiraChatResponse> {
  const uid = patientMeta?.uid;
  const convId = payload.conversationId || `conv-${Date.now()}`;
  const lang = payload.language || 'en';

  let fullName = patientMeta?.name || 'Friend';
  let city = patientMeta?.city || 'Bengaluru';
  let age: number | undefined;
  let allergies: string | undefined;
  let conditions: string | undefined;

  if (uid) {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data();
        fullName = String(data.fullName || fullName);
        city = String(data.city || city);
        if (typeof data.age === 'number') age = data.age;
        if (typeof data.allergies === 'string' && data.allergies.trim()) allergies = data.allergies.trim();
        if (typeof data.conditions === 'string' && data.conditions.trim()) conditions = data.conditions.trim();
      }
    } catch {
      // keep passed metadata
    }
  }

  const firstName = fullName.split(' ')[0] || 'Friend';

  const [hospitals, doctors, appointments, journeys, billing, reports] = await Promise.all([
    fetchHospitals(),
    fetchDoctors(),
    fetchUserCollection<AppointmentRecord>('appointments', uid),
    fetchUserCollection<JourneyRecord>('journeys', uid),
    fetchUserCollection<PatientBillingSummary>('billing', uid),
    fetchUserCollection<PatientReportSummary>('reports', uid),
  ]);

  let responsePayload: AiraChatResponse | null = null;
  const isEmergency = EMERGENCY_PATTERNS.some((rx) => rx.test(payload.message));
  const activeBookingFlow = getLatestBookingFlow(payload.recentTurns);
  const directAppCommand =
    !isEmergency && !activeBookingFlow
      ? detectWholeAppCommand(payload.message, firstName)
      : null;

  if (directAppCommand) {
    responsePayload = {
      conversationId: convId,
      reply: directAppCommand.reply,
      intent: directAppCommand.intent,
      entities: { appAction: directAppCommand.action },
      quickReplies: [],
      uiHints: [],
      appAction: directAppCommand.action,
    };
  }

  // 1. Multi-turn voice appointment booking engine (always checks emergencies first inside)
  const bookingResult = responsePayload
    ? null
    : await tryVoiceBookingOrchestration({
        message: payload.message,
        lang,
        convId,
        firstName,
        city,
        doctors,
        recentTurns: payload.recentTurns,
        uid,
      });

  if (bookingResult) {
    responsePayload = bookingResult;
  } else if (!responsePayload) {
    // 2. If user configured a live Gemini LLM token in Settings and message isn't a red-flag emergency
    const llmRes = !isEmergency
      ? await callBrowserGeminiLlm({
          message: payload.message,
          language: lang,
          patientName: fullName,
          city,
          age,
          allergies,
          conditions,
          hospitals,
          doctors,
          appointments,
          journeys,
          recentTurns: payload.recentTurns,
        })
      : null;

    if (llmRes) {
      const { best, topThree } = getBestRecommendedDoctor(
        doctors,
        llmRes.specialty,
        SPOKEN_LANGUAGE_NAMES[lang] || 'English',
        city,
      );
      const selectedDoc =
        (llmRes.selectedDoctorName ? detectDoctorByName(llmRes.selectedDoctorName, doctors)[0] : null) ||
        (llmRes.recommendBestDoctor ? best : null);

      if (llmRes.executeBooking && selectedDoc && llmRes.preferredTimeText && uid) {
        const slots = await fetchDoctorSlots(selectedDoc.id);
        const slotMatch = matchSpokenSlot(slots, llmRes.preferredTimeText);
        if (slotMatch.matchedSlot) {
          try {
            responsePayload = await finalizeAtomicBooking({
              doctor: selectedDoc,
              slotId: slotMatch.matchedSlot.id,
              reason: llmRes.specialty || selectedDoc.specialty,
              lang,
              firstName,
              convId,
              flowState: {
                stage: 'confirmed',
                specialty: selectedDoc.specialty,
                recommendedDoctorId: best.id,
                candidateDoctorIds: topThree.map((d) => d.id),
                selectedDoctorId: selectedDoc.id,
                selectedDoctorName: selectedDoc.name,
              },
            });
          } catch {
            // Fall through cleanly
          }
        }
      }

      if (!responsePayload) {
        const doctorsOut = llmRes.needsDoctors ? topThree : undefined;
        let handoffId: string | undefined;
        if (llmRes.needsHandoff && uid) {
          try {
            const now = new Date().toISOString();
            const ref = await addDoc(collection(db, 'handoffs'), {
              patientId: uid,
              patientName: fullName,
              reason: 'Receptionist LLM handoff',
              priority: 'normal',
              status: 'open',
              summary: `Receptionist LLM turn: "${payload.message.slice(0, 180)}"`,
              messages: [{ sender: 'patient', text: payload.message, ts: now }],
              createdAt: now,
              updatedAt: now,
            });
            handoffId = ref.id;
          } catch {
            // ignore
          }
        }

        const bookingFlow: BookingFlowState | undefined =
          llmRes.intent === 'book_appointment'
            ? {
                stage: selectedDoc ? 'awaiting_time' : 'awaiting_doctor',
                specialty: llmRes.specialty || selectedDoc?.specialty || 'General Medicine',
                recommendedDoctorId: best.id,
                candidateDoctorIds: topThree.map((d) => d.id),
                selectedDoctorId: selectedDoc?.id,
                selectedDoctorName: selectedDoc?.name,
              }
            : undefined;

        responsePayload = {
          conversationId: convId,
          reply: llmRes.reply,
          intent: llmRes.intent || 'smalltalk',
          entities: {
            llmModel: 'gemini-2.5-flash',
            ...(llmRes.specialty ? { specialty: llmRes.specialty } : {}),
            ...(bookingFlow ? { bookingFlow } : {}),
            ...(llmRes.appAction ? { appAction: llmRes.appAction } : {}),
          },
          quickReplies: Array.isArray(llmRes.quickReplies) ? llmRes.quickReplies.slice(0, 4) : [],
          doctors: doctorsOut,
          uiHints: doctorsOut ? [{ type: 'doctor_suggestions', payload: { doctors: doctorsOut } }] : [],
          handoffId,
          appAction: llmRes.appAction,
        };
      }
    }
  }

  // 3. Deterministic grounded fallback (always succeeds offline / zero-config)
  if (!responsePayload) {
    const result = generateGroundedAiraReply({
      message: payload.message,
      language: lang,
      conversationId: convId,
      patientName: fullName,
      city,
      age,
      allergies,
      conditions,
      hospitals,
      doctors,
      appointments: [...appointments].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
      journeys: [...journeys].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')),
      billing,
      reports,
      recentTurns: payload.recentTurns,
    });

    let createdHandoffId: string | undefined;
    if (result.needsHandoff && uid) {
      try {
        const now = new Date().toISOString();
        const handoffRef = await addDoc(collection(db, 'handoffs'), {
          patientId: uid,
          patientName: fullName,
          reason: result.handoffReason || 'Patient requested assistance',
          priority: result.handoffPriority || 'normal',
          status: 'open',
          summary: `Receptionist ${result.intent} handoff: "${payload.message.slice(0, 180)}"`,
          messages: [{ sender: 'patient', text: payload.message, ts: now }],
          createdAt: now,
          updatedAt: now,
        });
        createdHandoffId = handoffRef.id;
      } catch {
        // handoff persistence optional on error
      }
    }

    responsePayload = {
      conversationId: result.conversationId,
      reply: result.reply,
      intent: result.intent,
      entities: result.entities,
      quickReplies: result.quickReplies,
      doctors: result.doctors,
      uiHints: result.uiHints,
      escalation: result.escalation,
      handoffId: createdHandoffId,
      switchLanguage: result.switchLanguage,
    };
  }

  if (payload.conversationId) {
    try {
      await appendConversationMessage(payload.conversationId, {
        role: 'user',
        text: payload.message.trim(),
        language: lang,
        intent: responsePayload.intent,
      });
      await appendConversationMessage(
        payload.conversationId,
        stripUndefined({
          role: 'assistant',
          text: responsePayload.reply,
          language: responsePayload.switchLanguage || lang,
          intent: responsePayload.intent,
          entities: responsePayload.entities,
          doctors: responsePayload.doctors,
          quickReplies: responsePayload.quickReplies,
          escalation: responsePayload.escalation,
        }),
      );
    } catch {
      // ignore if offline
    }
  }

  return responsePayload;
}

export async function callAiraChat(
  payload: AiraChatRequest,
  patientMeta?: { name?: string; city?: string; uid?: string },
): Promise<AiraChatResponse> {
  if (shouldUseCloudFunctions()) {
    try {
      const fn = httpsCallable<AiraChatRequest, AiraChatResponse>(functions, 'airaChat');
      const res = await fn(payload);
      return res.data;
    } catch (err) {
      if (import.meta.env.VITE_USE_EMULATORS === 'true') throw err;
    }
  }

  return sparkHostingFallback(payload, patientMeta);
}
