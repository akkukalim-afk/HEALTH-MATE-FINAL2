import type { DoctorRecord, SlotRecord } from '@/services/hospitals';
import type { DoctorSummary } from '@/types/chat';

export interface BookingFlowState {
  stage: 'awaiting_doctor' | 'awaiting_time' | 'confirmed';
  specialty: string;
  recommendedDoctorId: string;
  candidateDoctorIds: string[];
  selectedDoctorId?: string;
  selectedDoctorName?: string;
  reason?: string;
}

export interface BookedAppointmentQueryPayload {
  query: 'appointment booked';
  appointmentId: string;
  journeyId: string;
  token: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  hospitalId: string;
  hospitalName: string;
  slotId: string;
  slotLabel: string;
}

export interface SpokenSlotMatchResult {
  matchedSlot?: SlotRecord;
  exactMatch: boolean;
  hasTimeSignal: boolean;
  alternatives: SlotRecord[];
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
};

function toDateKey(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function extractSpokenHourMinute(message: string): {
  hour24: number;
  minute: number;
} | null {
  const lower = message.toLowerCase();

  // Explicit hh:mm or h.mm with optional am/pm
  const colonMatch = lower.match(/\b(\d{1,2})\s*[:.]\s*(\d{2})\s*(a\.?m\.?|p\.?m\.?|am|pm)?\b/);
  if (colonMatch) {
    let h = Number(colonMatch[1]);
    const m = Number(colonMatch[2]);
    const meridiem = colonMatch[3]?.replace(/\./g, '') || '';
    if (m >= 0 && m < 60 && h >= 0 && h <= 23) {
      if (meridiem === 'pm' && h < 12) h += 12;
      else if (meridiem === 'am' && h === 12) h = 0;
      else if (!meridiem && h >= 1 && h <= 6) h += 12;
      else if (!meridiem && /(evening|afternoon|night|pm|शाम|दोपहर|సాయంత్రం|సంజె|ಸಂಜೆ|மாலை|വൈകുന്നേരം)/i.test(lower) && h < 12) {
        h += 12;
      }
      return { hour24: h, minute: m };
    }
  }

  // Spoken word patterns like "four thirty", "ten thirty", "five pm", "at 4", "10 am"
  const numMeridiem = lower.match(/\b(\d{1,2})\s*(a\.?m\.?|p\.?m\.?|am|pm|o'?clock)\b/);
  if (numMeridiem) {
    let h = Number(numMeridiem[1]);
    const meridiem = numMeridiem[2]?.replace(/[.']/g, '') || '';
    if (h >= 1 && h <= 12) {
      if (meridiem === 'pm' && h < 12) h += 12;
      else if (meridiem === 'am' && h === 12) h = 0;
      else if (meridiem === 'oclock' && h >= 1 && h <= 6) h += 12;
      return { hour24: h, minute: 0 };
    }
  }

  // "at 5", "for 4", "5 evening", "10 morning", or multilingual hour markers ("4 గంటలకు", "10 बजे")
  const contextualHour = lower.match(
    /(?:\b(?:at|for|around|by|time)\s+(\d{1,2})\b|\b(\d{1,2})\s+(?:in the\s+)?(?:morning|afternoon|evening)|(\d{1,2})\s*(?:बजे|ಗಂಟೆಗೆ|மணிக்கு|గంటలకు|മണിക്ക്|वाजता|টায়|વાગ્યે|ਵਜੇ|بجے))/,
  );
  if (contextualHour) {
    let h = Number(contextualHour[1] || contextualHour[2] || contextualHour[3]);
    if (h >= 1 && h <= 23) {
      if (/(evening|afternoon|pm|शाम|दोपहर|సాయంత్రం|ಸಂಜೆ|மாலை|വൈകുന്നേരം)/i.test(lower) && h < 12) {
        h += 12;
      } else if (!/(morning|am|सुबह|ఉదయం|ಬೆಳಿಗ್ಗೆ|காலை|രാവിലെ)/i.test(lower) && h >= 1 && h <= 6) {
        h += 12;
      }
      return { hour24: h, minute: 0 };
    }
  }

  // Word numbers like "four thirty pm", "ten in the morning"
  for (const [word, val] of Object.entries(NUMBER_WORDS)) {
    const wordRx = new RegExp(
      `\\b${word}(?:\\s+(thirty|30|fifteen|half))?(?:\\s*(am|pm|in the morning|in the afternoon|in the evening))?\\b`,
    );
    const wm = lower.match(wordRx);
    if (wm && (wm[1] || wm[2] || new RegExp(`\\b(at|for|around)\\s+${word}\\b`).test(lower))) {
      let h = val;
      const m = wm[1] ? 30 : 0;
      const mod = wm[2] || '';
      if ((mod.includes('pm') || mod.includes('afternoon') || mod.includes('evening')) && h < 12) {
        h += 12;
      } else if (!mod.includes('am') && !mod.includes('morning') && h >= 1 && h <= 6) {
        h += 12;
      }
      return { hour24: h, minute: m };
    }
  }

  return null;
}

export function matchSpokenSlot(slots: SlotRecord[], message: string): SpokenSlotMatchResult {
  const openSlots = slots.filter((s) => s.status === 'open');
  const alternatives = openSlots.slice(0, 4);
  if (openSlots.length === 0) {
    return { exactMatch: false, hasTimeSignal: false, alternatives: [] };
  }

  const lower = message.toLowerCase();
  const wantsEarliest =
    /\b(earliest|first\s*available|soonest|next\s*(available\s*)?(slot|time)|any\s*time|whatever\s*is\s*open|asap)\b/i.test(
      lower,
    ) ||
    /सबसे पहले|जल्दी|पहला स्लॉट|మొదటి స్లాట్|త్వరగా|ಮೊದಲ ಸ್ಲಾಟ್|முதல் நேரம்|ആദ്യത്തെ സ്ലോട്ട്/.test(message);

  const now = new Date();
  const todayStr = toDateKey(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowStr = toDateKey(tomorrow);

  let targetDate: string | null = null;
  const isoMatch = lower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch) {
    targetDate = isoMatch[1]!;
  } else if (
    /\b(tomorrow|tmrw)\b/i.test(lower) ||
    /कल|उद्या|ನಾಳೆ|நாளை|రేపు|আগামীকাল|നാളെ|આવતીકાલે|ਕੱਲ੍ਹ|کل/.test(message)
  ) {
    targetDate = tomorrowStr;
  } else if (
    /\b(today|tonight|this\s*(morning|afternoon|evening))\b/i.test(lower) ||
    /आज|ఈరోజు|ಇಂದು|இன்று|ഇന്ന്|আজ|આજ|ਅੱਜ|آج/.test(message)
  ) {
    targetDate = todayStr;
  }

  const parsedHm = extractSpokenHourMinute(message);
  const partOfDay = /\b(morning)\b|सुबह|ఉదయం|ಬೆಳಿಗ್ಗೆ|காலை|രാവിലെ|સવારે|ਸਵੇਰੇ|صبح/i.test(
    message,
  )
    ? 'morning'
    : /\b(evening|tonight|night)\b|शाम|సాయంత్రం|ಸಂಜೆ|மாலை|വൈകുന്നേരം|સાંજે|ਸ਼ਾਮ|شام/i.test(
          message,
        )
      ? 'evening'
      : /\b(afternoon)\b|दोपहर|మధ్యాహ్నం|ಮಧ್ಯಾಹ್ನ|மதியம்|ഉച്ചക്ക്|બપોરે|ਦੁਪਹਿਰ|دوپہر/i.test(
            message,
          )
        ? 'afternoon'
        : null;

  const hasTimeSignal = Boolean(wantsEarliest || parsedHm || targetDate || partOfDay);
  if (!hasTimeSignal) {
    return { exactMatch: false, hasTimeSignal: false, alternatives };
  }

  const dateFiltered = targetDate ? openSlots.filter((s) => s.date === targetDate) : openSlots;

  if (wantsEarliest) {
    const picked = dateFiltered[0] || openSlots[0];
    return {
      matchedSlot: picked,
      exactMatch: true,
      hasTimeSignal: true,
      alternatives,
    };
  }

  if (parsedHm) {
    const targetHhmm = `${String(parsedHm.hour24).padStart(2, '0')}${String(parsedHm.minute).padStart(2, '0')}`;
    const exactOnDay = dateFiltered.find((s) => s.id.endsWith(`_${targetHhmm}`));
    if (exactOnDay) {
      return { matchedSlot: exactOnDay, exactMatch: true, hasTimeSignal: true, alternatives };
    }

    // Also accept same hour (e.g. "4" matching 4:00 or 4:30 if user gave no minutes)
    if (parsedHm.minute === 0) {
      const hourPrefix = `_${String(parsedHm.hour24).padStart(2, '0')}`;
      const sameHour = dateFiltered.find((s) => s.id.includes(hourPrefix));
      if (sameHour) {
        return { matchedSlot: sameHour, exactMatch: true, hasTimeSignal: true, alternatives };
      }
    }

    // If user didn't mention today/tomorrow and today's slot passed, check all upcoming days
    if (!targetDate) {
      const exactLaterDay = openSlots.find((s) => s.id.endsWith(`_${targetHhmm}`));
      if (exactLaterDay) {
        return { matchedSlot: exactLaterDay, exactMatch: true, hasTimeSignal: true, alternatives };
      }
    }

    const poolForAlt = dateFiltered.length > 0 ? dateFiltered : openSlots;
    return {
      exactMatch: false,
      hasTimeSignal: true,
      alternatives: poolForAlt.slice(0, 4),
    };
  }

  // Only part-of-day or date was spoken
  if (partOfDay) {
    const byPart = dateFiltered.filter((s) => {
      const tail = s.id.split('_')[1] || '0900';
      const hh = Number(tail.slice(0, 2));
      if (partOfDay === 'morning') return hh < 12;
      if (partOfDay === 'afternoon') return hh >= 12 && hh < 16;
      return hh >= 16;
    });
    if (byPart.length > 0) {
      return { matchedSlot: byPart[0], exactMatch: true, hasTimeSignal: true, alternatives };
    }
  }

  if (targetDate && dateFiltered.length > 0) {
    return { matchedSlot: dateFiltered[0], exactMatch: true, hasTimeSignal: true, alternatives };
  }

  return { exactMatch: false, hasTimeSignal: true, alternatives };
}

export function wantsAppointmentBooking(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    /\b(book\s*(an?\s*)?(appointment|visit|slot|consultation|doctor)|schedule\s*(an?\s*)?(appointment|visit)|make\s*(an?\s*)?appointment|want\s*to\s*book|need\s*(an?\s*)?appointment)\b/i.test(
      lower,
    ) ||
    /अपॉइंटमेंट|अ‍ॅपॉइंटमेंट|అపాయింట్‌మెంట్|ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್|நேரம் பதிவு|അപ്പോയിന്റ്‌മെന്റ്|অ্যাপয়েন্টমেন্ট|એપોઇન્ટમેન્ટ|ਅਪਾਇੰਟਮੈਂਟ|اپائنٹمنٹ/.test(
      message,
    )
  );
}

export function wantsBestDoctorRecommendation(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    /\b(recommend(\s*the)?\s*best|best\s*(doctor|one|specialist)|top\s*(doctor|one|rated)|you\s*(choose|pick|decide|recommend)|whichever\s*is\s*best|go\s*with\s*(your\s*)?(recommendation|best|top)|yes\s*,?\s*(please|book|recommend|go ahead)|any\s*good\s*doctor)\b/i.test(
      lower,
    ) ||
    /सर्वश्रेष्ठ|आप चुनें|सुझाव|అత్యుత్తమ|మీరే చెప్పండి|అవును|ಮೊದಲ|ಸಲಹೆ|சிறந்த|മികച്ച|बेस्ट/.test(
      message,
    )
  );
}

export function pickDoctorFromMessage(
  message: string,
  candidates: DoctorRecord[],
  allDoctors: DoctorRecord[],
): DoctorRecord | null {
  const lower = message.toLowerCase().replace(/\bdr\.?\s+/g, '');
  const searchPool = [...candidates, ...allDoctors.filter((d) => !candidates.some((c) => c.id === d.id))];

  for (const doc of searchPool) {
    const clean = doc.name.replace(/^dr\.?\s*/i, '').trim().toLowerCase();
    const parts = clean.split(/\s+/).filter((p) => p.length >= 3);
    if (lower.includes(clean)) return doc;
    const hitCount = parts.filter((p) => new RegExp(`\\b${p}\\b`, 'i').test(lower)).length;
    if (hitCount >= 2 || (hitCount === 1 && /\b(dr|doctor)\b/i.test(message))) {
      return doc;
    }
  }

  // Ordinal selections: "first", "1st", "second", "2nd", "third", "3rd", "number 1"
  if (/\b(first|1st|option\s*1|number\s*1)\b/i.test(lower) && candidates[0]) return candidates[0];
  if (/\b(second|2nd|option\s*2|number\s*2)\b/i.test(lower) && candidates[1]) return candidates[1];
  if (/\b(third|3rd|option\s*3|number\s*3)\b/i.test(lower) && candidates[2]) return candidates[2];

  if (wantsBestDoctorRecommendation(message) && candidates[0]) {
    return candidates[0];
  }

  return null;
}

export function getBestRecommendedDoctor(
  doctors: DoctorRecord[],
  specialty?: string | null,
  preferredLangName?: string,
  city?: string,
): { best: DoctorRecord; topThree: DoctorSummary[] } {
  const ranked = [...doctors]
    .map((d) => {
      let score = d.rating * 2;
      if (specialty && d.specialty.toLowerCase() === specialty.toLowerCase()) score += 25;
      if (
        preferredLangName &&
        d.languages.some((l) => l.toLowerCase().includes(preferredLangName.toLowerCase()))
      ) {
        score += 4;
      }
      if (city && d.city.toLowerCase() === city.toLowerCase()) score += 2;
      score += Math.min(2, d.experienceYears / 10);
      return { d, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0]?.d || doctors[0]!;
  const topThree: DoctorSummary[] = ranked.slice(0, 3).map(({ d }, idx) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    hospitalId: d.hospitalId,
    hospitalName: d.hospitalName,
    experienceYears: d.experienceYears,
    languages: d.languages,
    rating: d.rating,
    nextSlotLabel: d.nextAvailableLabel || 'Today 4:30 PM',
    isDemo: d.isDemo,
    reason: `${idx === 0 ? 'Top recommended • ' : ''}${d.specialty} • ★ ${d.rating.toFixed(1)}`,
  }));

  return { best, topThree };
}

export function buildAskDoctorOrBestPrompt(
  lang: string,
  firstName: string,
  best: DoctorRecord,
  candidates: DoctorSummary[],
): string {
  const names = candidates.map((d) => `${d.name} (${d.specialty})`).join(', ');
  const templates: Record<string, string> = {
    en: `I'd be glad to book an appointment for you by voice, ${firstName}! You can choose a doctor (${names}) — or would you like me to recommend the best doctor out there? My #1 recommendation is **${best.name}** (${best.specialty} at ${best.hospitalName}, ★ ${best.rating.toFixed(1)}, ${best.experienceYears} yrs experience).\n\nJust say the doctor's name or say "Recommend the best doctor", and tell me what time you are willing to book!`,
    hi: `${firstName}, मैं वॉइस से आपका अपॉइंटमेंट तुरंत बुक कर सकती हूँ! आप इन डॉक्टरों में से चुन सकते हैं (${names}) — या कहें तो मैं सबसे बेहतरीन डॉक्टर की सलाह दूँ? मेरी शीर्ष सिफारिश हैं **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)})।\n\nकृपया डॉक्टर का नाम बताएं या "सबसे अच्छे डॉक्टर चुनें" कहें, और बताएं कि आप किस समय अपॉइंटमेंट चाहते हैं?`,
    te: `${firstName}, నేను వాయిస్ ద్వారానే మీ అపాయింట్‌మెంట్ బుక్ చేస్తాను! మీరు వీరిలో ఒక డాక్టర్‌ను ఎంచుకోవచ్చు (${names}) — లేదా నన్ను బెస్ట్ డాక్టర్‌ను సూచించమంటారా? నా అగ్ర సిఫార్సు **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)})।\n\nడాక్టర్ పేరు చెప్పండి లేదా "బెస్ట్ డాక్టర్ చెప్పండి" అనండి, అలాగే ఏ సమయానికి బుక్ చేయాలో చెప్పండి!`,
    kn: `${firstName}, ನಾನು ಧ್ವನಿಯ ಮೂಲಕವೇ ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌మెంట్ ಬುಕ್ ಮಾಡುತ್ತೇನೆ! ನೀವು ಈ ವೈದ್ಯರಲ್ಲಿ ಒಬ್ಬರನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು (${names}) — ಅಥವಾ ಉತ್ತಮ ವೈದ್ಯರನ್ನು ನಾನೇ ಶಿಫಾರಸು ಮಾಡಲೇ? ನನ್ನ ಮೊದಲ ಶಿಫಾರಸು **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)}).\n\nವೈದ್ಯರ ಹೆಸರು ಹೇಳಿ ಅಥವಾ "ಬೆಸ್ಟ್ ವೈದ್ಯರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ" ಎನ್ನಿ, ಮತ್ತು ಯಾವ ಸಮಯಕ್ಕೆ ಬುಕ್ ಮಾಡಬೇಕೆಂದು ತಿಳಿಸಿ!`,
    ta: `${firstName}, குரல் மூலமாகவே உங்கள் மருத்துவ நேரத்தைப் பதிவு செய்கிறேன்! இவர்களில் ஒரு மருத்துவரைத் தேர்ந்தெடுக்கலாம் (${names}) — அல்லது சிறந்த மருத்துவரை நானே பரிந்துரைக்கட்டுமா? எனது முதன்மைப் பரிந்துரை **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)}).\n\nமருத்துவரின் பெயரைச் சொல்லுங்கள் அல்லது "சிறந்த மருத்துவரைப் பரிந்துரையுங்கள்" எனச் சொல்லி, எந்த நேரத்தில் பதிவு செய்ய வேண்டும் என்பதையும் கூறுங்கள்!`,
    ml: `${firstName}, വോയിസ് വഴി തന്നെ നിങ്ങളുടെ അപ്പോയിന്റ്‌മെന്റ് ബുക്ക് ചെയ്യാം! ഇവരിൽ ഒരു ഡോക്ടറെ തിരഞ്ഞെടുക്കാം (${names}) — അതോ ഏറ്റവും മികച്ച ഡോക്ടറെ ഞാൻ നിർദ്ദേശിക്കട്ടേ? എന്റെ ഒന്നാം നമ്പർ നിർദ്ദേശം **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)}) ആണ്.\n\nഡോക്ടറുടെ പേര് പറയുകയോ "മികച്ച ഡോക്ടറെ നിർദ്ദേശിക്കൂ" എന്ന് പറയുകയോ ചെയ്യൂ, ഏത് സമയത്താണ് വേണ്ടതെന്നും പറയൂ!`,
    mr: `${firstName}, मी आवाजाद्वारेच तुमची अपॉइंटमेंट बुक करते! तुम्ही या डॉक्टरांमधून निवडू शकता (${names}) — किंवा सर्वोत्तम डॉक्टर मी सुचवू का? माझी #1 शिफारस आहे **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)}).\n\nडॉक्टरांचे नाव सांगा किंवा "सर्वोत्तम डॉक्टर सुचवा" म्हणा आणि कोणत्या वेळी बुक करायचे तेही सांगा!`,
    bn: `${firstName}, আমি ভয়েসের মাধ্যমেই আপনার অ্যাপয়েন্টমেন্ট বুক করে দিচ্ছি! আপনি এই ডাক্তারদের মধ্য থেকে বেছে নিতে পারেন (${names}) — নাকি আমি সেরা ডাক্তারের পরামর্শ দেব? আমার শীর্ষ সুপারিশ হলেন **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)})।\n\nডাক্তারের নাম বলুন বা "সেরা ডাক্তার সাজেস্ট করুন" বলুন, এবং কোন সময়ে বুক করতে চান তা জানান!`,
    gu: `${firstName}, હું વૉઇસ દ્વારા જ તમારી એપોઇન્ટમેન્ટ બુક કરી આપીશ! તમે આ ડૉક્ટરોમાંથી પસંદ કરી શકો છો (${names}) — અથવા હું શ્રેષ્ઠ ડૉક્ટરની ભલામણ કરું? મારી ટોચની ભલામણ છે **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)}).\n\nકૃપા કરીને ડૉક્ટરનું નામ કહો અથવા "શ્રેષ્ઠ ડૉક્ટર પસંદ કરો" કહો અને કયા સમયે બુક કરવું છે તે જણાવો!`,
    pa: `${firstName}, ਮੈਂ ਆਵਾਜ਼ ਰਾਹੀਂ ਤੁਹਾਡੀ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰ ਸਕਦੀ ਹਾਂ! ਤੁਸੀਂ ਇਹਨਾਂ ਡਾਕਟਰਾਂ ਵਿੱਚੋਂ ਚੁਣ ਸਕਦੇ ਹੋ (${names}) — ਜਾਂ ਮੈਂ ਸਭ ਤੋਂ ਵਧੀਆ ਡਾਕਟਰ ਦੀ ਸਿਫ਼ਾਰਸ਼ ਕਰਾਂ? ਮੇਰੀ ਪਹਿਲੀ ਸਿਫ਼ਾਰਸ਼ ਹੈ **${best.name}** (${best.specialty}, ${best.hospitalName}, ★ ${best.rating.toFixed(1)})।\n\nਕਿਰਪਾ ਕਰਕੇ ਡਾਕਟਰ ਦਾ ਨਾਮ ਦੱਸੋ ਜਾਂ "ਸਭ ਤੋਂ ਵਧੀਆ ਡਾਕਟਰ ਚੁਣੋ" ਕਹੋ ਅਤੇ ਕਿਸ ਸਮੇਂ ਬੁੱਕ ਕਰਨਾ ਹੈ ਦੱਸੋ!`,
    ur: `${firstName}، میں آواز کے ذریعے آپ کی اپائنٹمنٹ بُک کر سکتی ہوں! آپ ان ڈاکٹروں میں سے انتخاب کر سکتے ہیں (${names}) — یا میں بہترین ڈاکٹر تجویز کروں؟ میری اول سفارش **${best.name}** (${best.specialty}، ${best.hospitalName}، ★ ${best.rating.toFixed(1)}) ہیں۔\n\nڈاکٹر کا نام بتائیں یا "بہترین ڈاکٹر تجویز کریں" کہیں، اور یہ بھی بتائیں کہ آپ کس وقت اپائنٹمنٹ لینا چاہتے ہیں!`,
  };
  return templates[lang] || templates.en!;
}

export function buildAskTimePrompt(
  lang: string,
  firstName: string,
  doctor: DoctorRecord,
  openSlotLabels: string[],
): string {
  const slotsStr = openSlotLabels.slice(0, 4).join(', ');
  const templates: Record<string, string> = {
    en: `Wonderful choice, ${firstName}! I have selected **${doctor.name}** (${doctor.specialty} at ${doctor.hospitalName}, ★ ${doctor.rating.toFixed(1)}).\n\nAt what time are you willing to book your appointment? Open slots include: ${slotsStr}. Just say your preferred day and time (for example, "Today 5:30 PM" or "Tomorrow 10 AM").`,
    hi: `बहुत बढ़िया चुनाव, ${firstName}! मैंने **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) को चुन लिया है।\n\nआप किस समय अपॉइंटमेंट बुक करना चाहेंगे? उपलब्ध स्लॉट: ${slotsStr}। बस अपना पसंदीदा दिन और समय बोलें!`,
    te: `చాలా మంచి ఎంపిక ${firstName}! నేను **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) గారిని ఎంచుకున్నాను.\n\nమీరు ఏ సమయానికి అపాయింట్‌మెంట్ బుక్ చేయాలనుకుంటున్నారు? అందుబాటులో ఉన్న సమయాలు: ${slotsStr}. మీకు వీలైన రోజు మరియు సమయాన్ని చెప్పండి!`,
    kn: `ಉತ್ತಮ ಆಯ್ಕೆ ${firstName}! ನಾನು **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) ಅವರನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದೇನೆ.\n\nನೀವು ಯಾವ ಸಮಯಕ್ಕೆ ಅಪಾಯಿಂಟ್‌మెంట్ ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೀರಿ? ಲಭ್ಯವಿರುವ ಸಮಯಗಳು: ${slotsStr}. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಮಯವನ್ನು ಹೇಳಿ!`,
    ta: `சிறந்த தேர்வு ${firstName}! **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) தேர்ந்தெடுக்கப்பட்டார்.\n\nஎந்த நேரத்தில் பதிவு செய்ய விரும்புகிறீர்கள்? உள்ள நேரங்கள்: ${slotsStr}. உங்கள் விருப்ப நேரத்தைச் சொல்லுங்கள்!`,
    ml: `മികച്ച തിരഞ്ഞെടുപ്പ് ${firstName}! **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) തിരഞ്ഞെടുത്തിട്ടുണ്ട്.\n\nഏത് സമയത്താണ് അപ്പോയിന്റ്‌മെന്റ് ബുക്ക് ചെയ്യാൻ ആഗ്രഹിക്കുന്നത്? ലഭ്യമായ സമയങ്ങൾ: ${slotsStr}. നിങ്ങളുടെ ഇഷ്ടസമയം പറയൂ!`,
    mr: `उत्तम निवड ${firstName}! मी **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) यांची निवड केली आहे.\n\nतुम्हाला कोणत्या वेळी अपॉइंटमेंट बुक करायची आहे? उपलब्ध वेळा: ${slotsStr}. कृपया तुमचा वेळ सांगा!`,
    bn: `দারুণ পছন্দ ${firstName}! আমি **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName})-কে বেছে নিয়েছি।\n\nআপনি কোন সময়ে অ্যাপয়েন্টমেন্ট বুক করতে ইচ্ছুক? উপলব্ধ সময়: ${slotsStr}। আপনার পছন্দের দিন ও সময় বলুন!`,
    gu: `સરસ પસંદગી ${firstName}! મેં **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) ની પસંદગી કરી છે.\n\nતમે કયા સમયે એપોઇન્ટમેન્ટ બુક કરવા માંગો છો? ઉપલબ્ધ સ્લોટ: ${slotsStr}. તમારો સમય જણાવો!`,
    pa: `ਵਧੀਆ ਚੋਣ ${firstName}! ਮੈਂ **${doctor.name}** (${doctor.specialty}, ${doctor.hospitalName}) ਨੂੰ ਚੁਣ ਲਿਆ ਹੈ।\n\nਤੁਸੀਂ ਕਿਸ ਸਮੇਂ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰਨੀ ਚਾਹੋਗੇ? ਉਪਲਬਧ ਸਮੇਂ: ${slotsStr}। ਆਪਣਾ ਸਮਾਂ ਦੱਸੋ!`,
    ur: `بہترین انتخاب ${firstName}! میں نے **${doctor.name}** (${doctor.specialty}، ${doctor.hospitalName}) کو منتخب کر لیا ہے۔\n\nآپ کس وقت اپائنٹمنٹ بُک کرنا چاہتے ہیں؟ دستیاب اوقات: ${slotsStr}۔ براہ کرم اپنا پسندیدہ وقت بتائیں!`,
  };
  return templates[lang] || templates.en!;
}

export function buildSlotUnavailablePrompt(
  lang: string,
  firstName: string,
  doctor: DoctorRecord,
  openSlotLabels: string[],
): string {
  const slotsStr = openSlotLabels.slice(0, 4).join(', ');
  const templates: Record<string, string> = {
    en: `${firstName}, that specific slot is not open for **${doctor.name}**. Available open times are: ${slotsStr}. Which one should I book for you?`,
    hi: `${firstName}, वह समय **${doctor.name}** के लिए उपलब्ध नहीं है। खुले स्लॉट हैं: ${slotsStr}। इनमें से कौन सा बुक करूँ?`,
    te: `${firstName}, ఆ సమయం **${doctor.name}** గారికి ఖాళీగా లేదు. అందుబాటులో ఉన్న సమయాలు: ${slotsStr}. వీటిలో ఏ సమయం బుక్ చేయమంటారు?`,
    kn: `${firstName}, ಆ ಸಮಯ **${doctor.name}** ಅವರಿಗೆ ಲಭ್ಯವಿಲ್ಲ. ಖಾಲಿ ಇರುವ ಸಮಯಗಳು: ${slotsStr}. ಯಾವುದನ್ನು ಬುಕ್ ಮಾಡಲಿ?`,
    ta: `${firstName}, அந்த நேரம் **${doctor.name}** அவர்களுக்குக் காலியாக இல்லை. உள்ள நேரங்கள்: ${slotsStr}. எதைப் பதிவு செய்யட்டும்?`,
    ml: `${firstName}, ആ സമയം **${doctor.name}**-ന് ലഭ്യമല്ല. ഒഴിവുള്ള സമയങ്ങൾ: ${slotsStr}. ഇതിൽ ഏതാണ് ബുക്ക് ചെയ്യേണ്ടത്?`,
    mr: `${firstName}, ती वेळ **${doctor.name}** साठी उपलब्ध नाही. रिकाम्या वेळा: ${slotsStr}. कोणती वेळ बुक करू?`,
    bn: `${firstName}, ওই সময়টি **${doctor.name}**-এর জন্য ফাঁকা নেই। খালি সময়: ${slotsStr}। কোনটি বুক করব?`,
    gu: `${firstName}, તે સમય **${doctor.name}** માટે ઉપલબ્ધ નથી. ખાલી સ્લોટ: ${slotsStr}. કયો બુક કરું?`,
    pa: `${firstName}, ਉਹ ਸਮਾਂ **${doctor.name}** ਲਈ ਖਾਲੀ ਨਹੀਂ ਹੈ। ਖਾਲੀ ਸਮੇਂ: ${slotsStr}। ਕਿਹੜਾ ਬੁੱਕ ਕਰਾਂ?`,
    ur: `${firstName}، وہ وقت **${doctor.name}** کے لیے دستیاب نہیں ہے۔ خالی اوقات: ${slotsStr}۔ ان میں سے کون سا بُک کروں؟`,
  };
  return templates[lang] || templates.en!;
}

export function buildAppointmentBookedReply(
  lang: string,
  firstName: string,
  doctor: DoctorRecord,
  slotLabel: string,
  token: string,
): string {
  const templates: Record<string, string> = {
    en: `Appointment booked! ${firstName}, your consultation with **${doctor.name}** (${doctor.specialty}) at **${doctor.hospitalName}** is confirmed for **${slotLabel}**.\n• Token Number: **${token}**\n• Query Generated: \`appointment booked\`\n\nYour live 12-stage hospital journey is now active under My Journey.`,
    hi: `Appointment booked! ${firstName}, **${doctor.name}** (${doctor.specialty}) के साथ **${doctor.hospitalName}** में आपका अपॉइंटमेंट **${slotLabel}** के लिए पक्का हो गया है।\n• टोकन नंबर: **${token}**\n• क्वेरी: \`appointment booked\`\n\nआपकी लाइव 12-चरणीय अस्पताल यात्रा "मेरी यात्रा" में शुरू हो गई है।`,
    te: `Appointment booked! ${firstName}, **${doctor.hospitalName}** లో **${doctor.name}** (${doctor.specialty}) గారితో మీ అపాయింట్‌మెంట్ **${slotLabel}** కు కన్ఫర్మ్ అయింది.\n• టోకెన్ నంబర్: **${token}**\n• Query: \`appointment booked\`\n\nమీ 12-దశల లైవ్ ఆసుపత్రి జర్నీ ఇప్పుడు ప్రారంభమైంది.`,
    kn: `Appointment booked! ${firstName}, **${doctor.hospitalName}** ನಲ್ಲಿ **${doctor.name}** (${doctor.specialty}) ಅವರೊಂದಿಗೆ **${slotLabel}** ಕ್ಕೆ ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ದೃಢಪಟ್ಟಿದೆ.\n• ಟೋಕನ್: **${token}**\n• Query: \`appointment booked\`\n\nನಿಮ್ಮ 12-ಹಂತದ ಆಸ್ಪತ್ರೆ ಪ್ರಯಾಣ ಆರಂಭವಾಗಿದೆ.`,
    ta: `Appointment booked! ${firstName}, **${doctor.hospitalName}**-ல் **${doctor.name}** (${doctor.specialty}) உடனான உங்கள் நேரம் **${slotLabel}**-க்கு உறுதி செய்யப்பட்டது.\n• டோக்கன்: **${token}**\n• Query: \`appointment booked\``,
    ml: `Appointment booked! ${firstName}, **${doctor.hospitalName}**-ൽ **${doctor.name}** (${doctor.specialty}) യുമായുള്ള നിങ്ങളുടെ അപ്പോയിന്റ്‌മെന്റ് **${slotLabel}**-ലേക്ക് ഉറപ്പിച്ചു.\n• ടോക്കൺ: **${token}**\n• Query: \`appointment booked\``,
    mr: `Appointment booked! ${firstName}, **${doctor.hospitalName}** येथे **${doctor.name}** (${doctor.specialty}) यांच्यासोबत **${slotLabel}** ची अपॉइंटमेंट पक्की झाली आहे.\n• टोकन: **${token}**\n• Query: \`appointment booked\``,
    bn: `Appointment booked! ${firstName}, **${doctor.hospitalName}**-এ **${doctor.name}** (${doctor.specialty})-এর সাথে **${slotLabel}**-এ আপনার অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে।\n• টोकেন: **${token}**\n• Query: \`appointment booked\``,
    gu: `Appointment booked! ${firstName}, **${doctor.hospitalName}** ખાતે **${doctor.name}** (${doctor.specialty}) સાથે **${slotLabel}** માટે તમારી એપોઇન્ટમેન્ટ કન્ફર્મ થઈ ગઈ છે.\n• ટોકન: **${token}**\n• Query: \`appointment booked\``,
    pa: `Appointment booked! ${firstName}, **${doctor.hospitalName}** ਵਿਖੇ **${doctor.name}** (${doctor.specialty}) ਨਾਲ **${slotLabel}** ਲਈ ਤੁਹਾਡੀ ਅਪਾਇੰਟਮੈਂਟ ਪੱਕੀ ਹੋ ਗਈ ਹੈ।\n• ਟੋਕਨ: **${token}**\n• Query: \`appointment booked\``,
    ur: `Appointment booked! ${firstName}، **${doctor.hospitalName}** میں **${doctor.name}** (${doctor.specialty}) کے ساتھ **${slotLabel}** کے لیے آپ کی اپائنٹمنٹ کنفرم ہو گئی ہے۔\n• ٹوکن: **${token}**\n• Query: \`appointment booked\``,
  };
  return templates[lang] || templates.en!;
}
