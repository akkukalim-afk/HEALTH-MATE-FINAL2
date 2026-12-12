import { formatTime12h, createMedicineAlarm } from '@/services/medicineAlarms';
import { advanceJourneyStageCall, checkInJourneyCall, type JourneyRecord } from '@/services/journeys';
import { extractSpokenHourMinute } from '@/services/voiceBooking';

export type AppRouteTarget =
  | '/home'
  | '/doctors'
  | '/appointments'
  | '/journey'
  | '/reports'
  | '/billing'
  | '/medicines'
  | '/medicine-alarms'
  | '/settings'
  | '/staff'
  | '/admin';

export interface AppControlAction {
  type:
    | 'navigate'
    | 'create_medicine_alarm'
    | 'check_in_journey'
    | 'advance_journey'
    | 'toggle_hands_free'
    | 'toggle_voice'
    | 'search_app';
  route?: AppRouteTarget;
  medicineName?: string;
  timeOfDay?: string; // HH:mm
  notes?: string;
  enabled?: boolean;
  query?: string;
}

export interface DetectedAppCommandResult {
  action: AppControlAction;
  reply: string;
  intent: string;
}

const ROUTE_RULES: Array<{ route: AppRouteTarget; label: string; regex: RegExp }> = [
  {
    route: '/medicine-alarms',
    label: 'Medicine Alarm Cabinet',
    regex:
      /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+|my\s+)?(medicine\s*alarm(s)?|pill\s*alarm(s)?|alarm\s*cabinet)\b/i,
  },
  {
    route: '/appointments',
    label: 'Appointments',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+|my\s+)?(appointments?|bookings?)\b/i,
  },
  {
    route: '/doctors',
    label: 'Hospitals & Doctors',
    regex:
      /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+)?(hospitals?|doctors?|doctor\s*directory|hospital\s*map|specialists?)\b/i,
  },
  {
    route: '/journey',
    label: 'My Journey',
    regex:
      /\b(open|go\s*to|show|take\s*me\s*to|view|track)\s+(the\s+|my\s+)?(journey|hospital\s*journey|timeline)\b/i,
  },
  {
    route: '/reports',
    label: 'Reports',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+|my\s+)?(reports?|lab\s*reports?)\b/i,
  },
  {
    route: '/billing',
    label: 'Billing',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+|my\s+)?(billing|bills?|invoices?|payments?)\b/i,
  },
  {
    route: '/medicines',
    label: 'Medicine Information',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+)?(medicine\s*info(rmation)?|medicines\s*page)\b/i,
  },
  {
    route: '/settings',
    label: 'Settings',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+|my\s+)?(settings?|preferences?|profile|account\s*settings?)\b/i,
  },
  {
    route: '/staff',
    label: 'Staff Handoff Console',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+)?(staff\s*(desk|console)?|escalations?)\b/i,
  },
  {
    route: '/admin',
    label: 'Admin Analytics',
    regex: /\b(open|go\s*to|show|take\s*me\s*to|view)\s+(the\s+)?(admin(\s*dashboard|\s*analytics)?|analytics)\b/i,
  },
  {
    route: '/home',
    label: 'Overview Dashboard',
    regex: /\b(open|go\s*to|back\s*to|show|take\s*me\s*to)\s+(the\s+)?(home|overview|dashboard|main\s*screen)\b/i,
  },
];

export function detectWholeAppCommand(
  message: string,
  firstName: string,
): DetectedAppCommandResult | null {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // 1. Voice-triggered Daily Medicine Alarm creation:
  // e.g. "Set a medicine alarm for Metformin at 8:30 AM after breakfast"
  // e.g. "Remind me to take Paracetamol at 9 PM"
  const alarmTrigger =
    /(?:set|create|add)\s+(?:a\s+)?(?:daily\s+)?(?:medicine\s*alarm|pill\s*alarm|reminder)\s*(?:for)?\s+([a-z0-9\s.-]{2,35}?)(?:\s+at\s+|\s+for\s+|$)|(?:remind\s+me\s+to\s+take)\s+([a-z0-9\s.-]{2,35}?)(?:\s+at\s+|\s+around\s+|\s+every|\s*$)/i.exec(
      trimmed,
    );
  const parsedTime = extractSpokenHourMinute(trimmed);
  if (alarmTrigger && parsedTime) {
    const rawMed = (alarmTrigger[1] || alarmTrigger[2] || '').trim();
    const cleanedMed = rawMed
      .replace(/\b(tablet|tablets|pill|medicine|daily|every day)\b/gi, '')
      .trim();
    const medicineName =
      cleanedMed.length >= 2
        ? cleanedMed.replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Daily Medicine';
    const hhmm = `${String(parsedTime.hour24).padStart(2, '0')}:${String(parsedTime.minute).padStart(2, '0')}`;
    const mealNoteMatch = trimmed.match(/\b(after breakfast|before breakfast|after lunch|after dinner|before sleep|empty stomach)\b/i);

    return {
      action: {
        type: 'create_medicine_alarm',
        medicineName,
        timeOfDay: hhmm,
        notes: mealNoteMatch?.[1] || 'Set via Receptionist voice command',
        route: '/medicine-alarms',
      },
      intent: 'medicine_info',
      reply: `Done, ${firstName}! I've created a daily Medicine Alarm for **${medicineName}** at **${formatTime12h(hhmm)}**${
        mealNoteMatch?.[1] ? ` (${mealNoteMatch[1]})` : ''
      }. You'll get a chime + voice alert every day at that exact time.`,
    };
  }

  // 2. Journey check-in / advance via voice
  if (/\b(i['’]?ve arrived|i have arrived|check\s*me\s*in|mark\s*checked\s*in)\b/i.test(lower)) {
    return {
      action: { type: 'check_in_journey', route: '/journey' },
      intent: 'journey_status',
      reply: `${firstName}, checking you in right now and updating your live hospital journey to **Consultation**!`,
    };
  }

  if (/\b(simulate\s*next\s*stage|advance\s*(my\s*)?journey(\s*stage)?|next\s*journey\s*stage)\b/i.test(lower)) {
    return {
      action: { type: 'advance_journey', route: '/journey' },
      intent: 'journey_status',
      reply: `${firstName}, advancing your live hospital journey to the next stage now.`,
    };
  }

  // 3. Hands-free / voice playback controls
  if (/\b(turn\s*off|disable|stop)\s+(hands[- ]?free|auto[- ]?listen)\b/i.test(lower)) {
    return {
      action: { type: 'toggle_hands_free', enabled: false },
      intent: 'smalltalk',
      reply: `Hands-free auto-listening is now turned off, ${firstName}. Tap the microphone anytime you want to speak.`,
    };
  }
  if (/\b(turn\s*on|enable|start)\s+(hands[- ]?free|auto[- ]?listen)\b/i.test(lower)) {
    return {
      action: { type: 'toggle_hands_free', enabled: true },
      intent: 'smalltalk',
      reply: `Hands-free voice loop is now enabled, ${firstName}! I will listen automatically after I speak.`,
    };
  }
  if (/\b(mute\s*(aira|voice)|turn\s*off\s*voice)\b/i.test(lower)) {
    return {
      action: { type: 'toggle_voice', enabled: false },
      intent: 'smalltalk',
      reply: `Voice output is muted, ${firstName}. Tap "Voice On" anytime to hear me again.`,
    };
  }
  if (/\b(unmute|enable\s*voice|turn\s*on\s*voice)\b/i.test(lower)) {
    return {
      action: { type: 'toggle_voice', enabled: true },
      intent: 'smalltalk',
      reply: `Voice output is back on, ${firstName}!`,
    };
  }

  // 4. Whole-app Search command ("search Apollo Hospital", "search Dr Vikram")
  const searchMatch = trimmed.match(/^(?:search|filter|lookup)\s+(?:for\s+)?(.{3,60})$/i);
  if (searchMatch && !/\bdoctor\b$/i.test(searchMatch[1]!.trim())) {
    const q = searchMatch[1]!.trim();
    return {
      action: { type: 'search_app', query: q, route: '/doctors' },
      intent: 'find_doctor',
      reply: `Searching WebPilot Health for "${q}" across hospitals, specialists, and appointments now.`,
    };
  }

  // 5. Explicit App Route Navigation ("open billing", "go to appointments", etc.)
  for (const rule of ROUTE_RULES) {
    if (rule.regex.test(trimmed)) {
      return {
        action: { type: 'navigate', route: rule.route },
        intent: 'smalltalk',
        reply: `Opening **${rule.label}** for you right now, ${firstName}.`,
      };
    }
  }

  return null;
}

export async function executeAppControlAction(
  action: AppControlAction,
  deps: {
    uid?: string;
    activeJourneys: JourneyRecord[];
    navigate: (to: string) => void;
    setHandsFreeVoice: (v: boolean) => void;
    setVoiceEnabled: (v: boolean) => void;
    setGlobalSearchQuery: (q: string) => void;
    setLastExecutedAction: (label: string | null) => void;
  },
): Promise<string | null> {
  switch (action.type) {
    case 'navigate':
      if (action.route) {
        deps.navigate(action.route);
        deps.setLastExecutedAction(`Navigated to ${action.route}`);
      }
      return null;

    case 'create_medicine_alarm':
      if (deps.uid && action.medicineName && action.timeOfDay) {
        await createMedicineAlarm({
          uid: deps.uid,
          medicineName: action.medicineName,
          timeOfDay: action.timeOfDay,
          notes: action.notes,
        });
        deps.setLastExecutedAction(
          `Alarm set: ${action.medicineName} at ${formatTime12h(action.timeOfDay)}`,
        );
      }
      return null;

    case 'check_in_journey': {
      const target = deps.activeJourneys.find((j) => j.status === 'active') || deps.activeJourneys[0];
      if (!target) return 'You have no active journey to check in yet.';
      await checkInJourneyCall(target.id);
      deps.setLastExecutedAction(`Checked in: Consultation (${target.token})`);
      deps.navigate('/journey');
      return null;
    }

    case 'advance_journey': {
      const target = deps.activeJourneys.find((j) => j.status === 'active') || deps.activeJourneys[0];
      if (!target) return 'You have no active journey to advance yet.';
      const res = await advanceJourneyStageCall(target.id, false);
      deps.setLastExecutedAction(`Journey moved to ${res.currentStage}`);
      deps.navigate('/journey');
      return null;
    }

    case 'toggle_hands_free':
      deps.setHandsFreeVoice(Boolean(action.enabled));
      deps.setLastExecutedAction(`Hands-Free Voice ${action.enabled ? 'On' : 'Off'}`);
      return null;

    case 'toggle_voice':
      deps.setVoiceEnabled(Boolean(action.enabled));
      deps.setLastExecutedAction(`Receptionist Voice ${action.enabled ? 'Unmuted' : 'Muted'}`);
      return null;

    case 'search_app':
      if (action.query) {
        deps.setGlobalSearchQuery(action.query);
        deps.setLastExecutedAction(`Filtered app for "${action.query}"`);
        if (action.route) deps.navigate(action.route);
      }
      return null;

    default:
      return null;
  }
}
