import { findMatchingMedicines, MEDICINES_CATALOG } from '@/data/medicinesCatalog';
import {
  getLocalizedPrecautionBundle,
  getMultilingualSocialPack,
} from '@/data/multilingualSupport';
import type { DoctorRecord, HospitalRecord } from '@/services/hospitals';
import { getTemplatesForLanguage, type AiraIntent } from '@/services/multilingualAira';
import type { AppointmentRecord } from '@/services/appointments';
import type { JourneyRecord } from '@/services/journeys';
import type { DoctorSummary, EscalationPayload, UiHint } from '@/types/chat';

export interface PatientBillingSummary {
  id: string;
  invoiceNumber: string;
  hospitalName: string;
  items: Array<{ label: string; amount: number; explanation?: string }>;
  total: number;
  insuranceStatus: string;
  status: 'unpaid' | 'paid';
  paymentRef?: string;
}

export interface PatientReportSummary {
  id: string;
  title: string;
  category: string;
  hospitalName: string;
  status: string;
  date: string;
}

export interface RecentChatTurn {
  role: 'user' | 'assistant' | 'system' | 'staff';
  text: string;
  intent?: string;
  entities?: Record<string, unknown>;
}

export interface AiraResponderContext {
  message: string;
  language: string;
  conversationId: string;
  patientName: string;
  city: string;
  age?: number;
  allergies?: string;
  conditions?: string;
  hospitals: HospitalRecord[];
  doctors: DoctorRecord[];
  appointments: AppointmentRecord[];
  journeys: JourneyRecord[];
  billing: PatientBillingSummary[];
  reports: PatientReportSummary[];
  recentTurns?: RecentChatTurn[];
  handoffId?: string;
}

export interface AiraResponderResult {
  conversationId: string;
  reply: string;
  intent: AiraIntent;
  entities: Record<string, unknown>;
  quickReplies: string[];
  doctors?: DoctorSummary[];
  uiHints: UiHint[];
  escalation?: EscalationPayload;
  handoffId?: string;
  needsHandoff?: boolean;
  handoffReason?: string;
  handoffPriority?: 'urgent' | 'high' | 'normal';
  switchLanguage?: string;
}

const LANGUAGE_SWITCH_NAMES: Record<string, { code: string; label: string }> = {
  english: { code: 'en', label: 'English' },
  hindi: { code: 'hi', label: 'हिन्दी' },
  हिन्दी: { code: 'hi', label: 'हिन्दी' },
  हिंदी: { code: 'hi', label: 'हिन्दी' },
  kannada: { code: 'kn', label: 'ಕನ್ನಡ' },
  ಕನ್ನಡ: { code: 'kn', label: 'ಕನ್ನಡ' },
  tamil: { code: 'ta', label: 'தமிழ்' },
  தமிழ்: { code: 'ta', label: 'தமிழ்' },
  telugu: { code: 'te', label: 'తెలుగు' },
  తెలుగు: { code: 'te', label: 'తెలుగు' },
  marathi: { code: 'mr', label: 'मराठी' },
  मराठी: { code: 'mr', label: 'मराठी' },
  bengali: { code: 'bn', label: 'বাংলা' },
  bangla: { code: 'bn', label: 'বাংলা' },
  বাংলা: { code: 'bn', label: 'বাংলা' },
  malayalam: { code: 'ml', label: 'മലയാളം' },
  മലയാളം: { code: 'ml', label: 'മലയാളം' },
  gujarati: { code: 'gu', label: 'ગુજરાતી' },
  ગુજરાતી: { code: 'gu', label: 'ગુજરાતી' },
  punjabi: { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  ਪੰਜਾਬੀ: { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  urdu: { code: 'ur', label: 'اردو' },
  اردو: { code: 'ur', label: 'اردو' },
};

const SPOKEN_LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
  mr: 'Marathi',
  bn: 'Bengali',
  ml: 'Malayalam',
  gu: 'Gujarati',
  pa: 'Punjabi',
  ur: 'Urdu',
};

export const EMERGENCY_PATTERNS: RegExp[] = [
  /\b(severe\s+)?chest\s*(pain|tightness|pressure)\b/i,
  /\b(heart\s*attack|cardiac\s*arrest)\b/i,
  /\b(difficulty\s*breathing|can'?t\s*breathe|cannot\s*breathe|short(ness)?\s*of\s*breath|choking)\b/i,
  /\b(face\s*droop|arm\s*weakness|slurred\s*speech|stroke|paralysis)\b/i,
  /\b(severe|heavy|uncontrolled)\s*bleeding\b/i,
  /\b(unconscious|passed\s*out|fainted|seizure|fits|convulsion)\b/i,
  /\b(poison|poisoning|overdose|anaphylaxis|severe\s*allergic\s*reaction)\b/i,
  /\b(suicidal|suicide|kill\s*myself|end\s*my\s*life|want\s*to\s*die|self[- ]?harm)\b/i,
  /\b(severe\s*burn|severe\s*head\s*injury|infant\s*(high\s*)?fever)\b/i,
  /pregnancy\s*(bleeding|severe\s*pain)/i,
  /सीने में (तेज )?दर्द|सांस लेने में तकलीफ|बेहोश|आत्महत्या|जहर|दिल का दौरा|seene me(in)? (tez )?dard|saans nahi/i,
  /ಎದೆ ನೋವು|ಉಸಿರಾಟದ ತೊಂದರೆ|ಪ್ರಜ್ಞೆ ತಪ್ಪಿ|ಆತ್ಮಹತ್ಯೆ/i,
  /மார்பு வலி|மூச்சுத் திணறல்|மயக்கம்|தற்கொலை/i,
  /ఛాతీ నొప్పి|శ్వాస తీసుకోవడంలో ఇబ్బంది|స్పృహ కోల్పో|ఆత్మహత్య/i,
  /छातीत (तीव्र )?दुखणे|श्वास घेण्यास त्रास|बेशुद्ध|आत्महत्या/i,
  /বুকে (তীব্র )?ব্যথা|শ্বাসকষ্ট|অজ্ঞান|আত্মহত্যা/i,
  /നെഞ്ചുവേദന|ശ്വാസതടസ്സം|ശ്വാസം മുട്ടൽ|ബോധക്കേട്|ആത്മഹത്യ/i,
  /છાતીમાં (તીવ્ર )?દુખાવો|શ્વાસ લેવામાં તકલીફ|બેભાન|આત્મહત્યા/i,
  /ਛਾਤੀ ਵਿੱਚ ਦਰਦ|ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼|ਬੇਹੋਸ਼|ਖੁਦਕੁਸ਼ੀ/i,
  /سینے میں (شدید )?درد|سانس لینے میں دشواری|بے ہوش|خودکشی/i,
];

const SELF_HARM_REGEX =
  /\b(suicidal|suicide|kill\s*myself|end\s*my\s*life|want\s*to\s*die|self[- ]?harm)\b|आत्महत्या|ಆತ್ಮಹತ್ಯೆ|தற்கொலை|ఆత్మహత్య|আত্মহত্যা|ആത്മഹത്യ|આત્મહત્યા|ਖੁਦਕੁਸ਼ੀ|خودکشی/i;

const SYMPTOM_SPECIALTY_RULES: Array<{ specialty: string; regex: RegExp }> = [
  {
    specialty: 'Cardiology',
    regex:
      /\b(chest|heart|bp|blood\s*pressure|hypertension|palpitation|racing\s*heart|irregular\s*heartbeat)\b|दिल|सीने|हृदय|छातीत|रक्तदाब|হৃদপিণ্ড|বুক ধড়ফড়|হৃদ্‌রোগ|ഹൃദയം|നെഞ്ച്|രക്തസമ്മർദ്ദം|હૃદય|છાતી|બ્લડ પ્રેશર|ਦਿਲ|ਛਾਤੀ|دل|سینے|بلڈ پریشر|ಹೃದಯ|ಎದೆ|இதயம்|மார்பு|గుండె|ఛాతీ|dil ki dhadkan/i,
  },
  {
    specialty: 'Neurology',
    regex:
      /\b(headache|migraine|dizzy|dizziness|vertigo|numbness|tingling|tremor|memory\s*loss|nerve)\b|सिर\s*दर्द|माइग्रेन|चक्कर|डोकेदुखी|मायग्रेन|মাথাব্যথা|মাথা ঘোরা|തലവേദന|മൈഗ്രേൻ|തലകറക്കം|માથાનો દુખાવો|ચક્કર|ਸਿਰ\s*ਦਰਦ|ਚੱਕਰ|سر\s*درد|چکر|ತಲೆನೋವು|தலைவலி|తలనొప్పి|sir\s*dard|chakkar/i,
  },
  {
    specialty: 'Pulmonology',
    regex:
      /\b(cough|wheezing|asthma|bronchitis|phlegm|sputum|sinus\s*chest|breathless|lungs?)\b|खांसी|अस्थमा|कफ|खोकला|दमा|काশি|হাঁপানি|ശ്വാസകോശം|ചുമ|ആസ്ത്മ|ઉધરસ|અસ્થમા|ਖੰਘ|ਦਮਾ|کھانسی|دمہ|بلغم|ಕೆಮ್ಮು|இருமல்|దగ్గు|ఆయాసం|khansi|khasi/i,
  },
  {
    specialty: 'Orthopaedics',
    regex:
      /\b(joint|knee|back\s*pain|neck\s*pain|shoulder|bone|fracture|sprain|swollen\s*ankle|arthritis|spine)\b|हड्डी|कमर|घुटने|जोड़ों|सांधे|गुडघे|पाठदुखी|হাড়|কোমর|হাঁটু|ജോയിന്റ്|കാൽമുട്ട്|നടുവേദന|હાડકાં|કમર|ઘૂંટણ|ਹੱਡੀ|ਕਮਰ|ਗੋਡੇ|ہڈی|کمر|گھٹنے|جوڑوں|ಮೂಳೆ|ಸೊಂಟ|ಎಲುಬು|ಮಂಡಿ|எலும்பு|மூட்டு|முழங்கால்|ఎముక|కీళ్ల|మోకాలు|వెన్నునొప్పి|kamar\s*dard|ghutne/i,
  },
  {
    specialty: 'ENT',
    regex:
      /\b(ear|hearing|throat|sore\s*throat|tonsil|sinus|nosebleed|blocked\s*nose|hoarse|sneezing)\b|गला|कान|नाक|टॉन्सिल|घसा|গলা|কান|নাক|തൊണ്ട|ചെവി|മൂക്ക്|ગળું|કાન|નાક|ਗਲਾ|ਕੰਨ|ਨੱਕ|گلا|کان|ناک|ಕಿವಿ|ಗಂಟಲು|மூಗು|காது|தொண்டை|చెవి|గొంతు|ముక్కు|gala\s*kharab|kaan\s*dard/i,
  },
  {
    specialty: 'Dermatology',
    regex:
      /\b(skin|rash|itch|itching|acne|pimple|eczema|hives|fungal|hair\s*fall|dandruff|psoriasis)\b|त्वचा|खुजली|दाने|चर्म|खाज|पुरळ|ত্বক|চুলকানি|ফুসকুড়ি|ചർമ്മം|ചൊറിച്ചിൽ|തിണർപ്പ്|ત્વચા|ખંજવાળ|ફોલ્લી|ਚਮੜੀ|ਖੁਜਲੀ|ਦਾਣੇ|جلد|خارش|دانے|ಚರ್ಮ|ತುರಿಕೆ|தோல்|அரிப்பு|చర్మం|దురద|దద్దుర్లు|khujli/i,
  },
  {
    specialty: 'Gastroenterology',
    regex:
      /\b(stomach|abdomen|abdominal|acidity|gas|gastric|bloating|ulcer|diarrhoea|diarrhea|constipation|nausea|vomiting|liver|jaundice|indigestion)\b|पेट|एसिडिटी|गैस|उल्टी|दस्त|पोट|मळमळ|जुलाब|পেট|অম্বল|গ্যাস|বমি|വയറ്|അസിഡിറ്റി|ഛർദ്ദി|വയറിളക്കം|પેટ|એસિડિટી|ઉલટી|ਪੇਟ|ਐਸਿਡਿਟੀ|ਉਲਟੀ|پیٹ|تیزابیت|گیس|الٹی|دست|ಹೊಟ್ಟೆ|ವಾಂತಿ|வயிறு|கடுப்பு|వాంతి|కడుపు|వాంతులు|గ్యాస్|pet\s*dard|ulti/i,
  },
  {
    specialty: 'Ophthalmology',
    regex:
      /\b(eye|vision|blurry|red\s*eye|watering\s*eyes?|cataract|spectacles)\b|आंख|आँख|दृष्टि|डोळे|চোখ|দৃষ্টি|കണ്ണ്|കാഴ്ച|આંખ|દ્રષ્ટિ|ਅੱਖ|ਨਜ਼ਰ|آنکھ|نظر|بینائی|ಕಣ್ಣು|கண்|பார்வை|కన్ను|కళ్ళు|ankh|aankh/i,
  },
  {
    specialty: 'Paediatrics',
    regex:
      /\b(child|baby|infant|toddler|kid|paediatric|pediatric|newborn|vaccination)\b|बच्चा|बच्चे|शिशु|मुलगा|मुलगी|बाळ|শিশু|বাচ্চা|കുട്ടി|കുഞ്ഞ്|ശിശു|બાળક|શિશુ|ਬੱਚਾ|ਬੱਚੇ|بچہ|شیر خوار|ಮಗು|ಕುழந்தை|పిల్లలు|బిడ్డ|bachcha/i,
  },
  {
    specialty: 'Gynaecology',
    regex:
      /\b(period|menstrual|pcos|pcod|pregnancy|pregnant|prenatal|gynaec|gynec|pelvic|irregular\s*cycle)\b|गर्भ|पीरियड|मासिक|गर्भारपण|पाळी|গর্ভ|পিরিয়ড|ঋতুস্রাব|ഗർഭം|ആർത്തവം|ગર્ભ|માસિક|ਗਰਭ|ਮਾਹਵਾਰੀ|حمل|ماہواری|ಗರ್ಭ|ಕர்ப்பம்|கர்ப்பம்|మహిళ|గర్భం|పీరియడ్స్/i,
  },
  {
    specialty: 'Psychiatry',
    regex:
      /\b(anxiety|panic|stress|insomnia|sleep\s*issue|can'?t\s*sleep|depression|depressed|sadness|burnout)\b|तनाव|चिंता|नींद|डिप्रेशन|ताण|निद्रानाश|উদ্বেগ|মানসিক চাপ|ঘুম|বিষণ্ণতা|ഉത്കണ്ഠ|സമ്മർദ്ദം|ഉറക്കമില്ലായ്മ|વિષાદ|ચિંતા|ઊંઘ|ਤਣਾਅ|ਚਿੰਤਾ|ਨੀਂਦ|تناؤ|پریشانی|نیند|ڈپریشن|ಆತಂಕ|ನಿದ್ರೆ|ಮನಸ್ಸು|மன அழுத்தம்|தூக்கம்|ఆందోళన|నిద్రలేమి|ఒత్తిడి|neend/i,
  },
  {
    specialty: 'General Medicine',
    regex:
      /\b(fever|chills|cold|flu|weakness|fatigue|body\s*ache|diabetes|thyroid|sugar|infection|viral|tired|malaise)\b|बुखार|जुकाम|कमजोरी|थकान|ज्वर|ताप|सर्दी|अशक्तपणा|জ্বর|সর্দি|দুর্বলতা|ক্লান্তি|പനി|ജലദോഷം|ക്ഷീണം|തളർച്ച|તાવ|શરદી|નબળાઈ|થાક|ਬੁਖਾਰ|ਜ਼ੁਕਾਮ|ਕਮਜ਼ੋਰੀ|ਥਕਾਵਟ|بخار|زکام|کمزوری|تھکان|ಜ್ವರ|ಶೀತ|ಸುಸ್ತು|காய்ச்சல்|சளி|சோர்வு|జ్వరం|జలుబు|నీరసం|అలసట|bukhar|zukam|kamzori/i,
  },
];

const SPECIALTY_NAMES: Array<{ specialty: string; regex: RegExp }> = [
  { specialty: 'Cardiology', regex: /\b(cardiolog(y|ist)|heart\s*(doctor|specialist))\b/i },
  { specialty: 'Neurology', regex: /\b(neurolog(y|ist)|brain\s*(doctor|specialist)|migraine\s*doctor)\b/i },
  { specialty: 'Pulmonology', regex: /\b(pulmonolog(y|ist)|lung\s*(doctor|specialist)|chest\s*specialist)\b/i },
  { specialty: 'Orthopaedics', regex: /\b(orthop(a)?edic(s)?|bone\s*(doctor|specialist)|joint\s*doctor)\b/i },
  { specialty: 'ENT', regex: /\b(ent|ear\s*nose\s*throat)\b/i },
  { specialty: 'Dermatology', regex: /\b(dermatolog(y|ist)|skin\s*(doctor|specialist))\b/i },
  { specialty: 'Gastroenterology', regex: /\b(gastro(enterolog(y|ist))?|stomach\s*doctor)\b/i },
  { specialty: 'Ophthalmology', regex: /\b(ophthalmolog(y|ist)|eye\s*(doctor|specialist))\b/i },
  { specialty: 'Paediatrics', regex: /\b(p(a)?ediatric(s|ian)|child\s*(doctor|specialist))\b/i },
  { specialty: 'Gynaecology', regex: /\b(gyn(a)?ecolog(y|ist)|obgyn|women'?s?\s*doctor)\b/i },
  { specialty: 'Psychiatry', regex: /\b(psychiatr(y|ist)|mental\s*health|therapist|counsellor)\b/i },
  { specialty: 'General Medicine', regex: /\b(general\s*(medicine|physician)|physician|family\s*doctor)\b/i },
];

export { SPOKEN_LANGUAGE_NAMES };

function toDoctorSummary(d: DoctorRecord, reason?: string): DoctorSummary {
  return {
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    hospitalId: d.hospitalId,
    hospitalName: d.hospitalName,
    experienceYears: d.experienceYears,
    languages: d.languages,
    rating: d.rating,
    nextSlotLabel: d.nextAvailableLabel || 'Today 4:30 PM',
    isDemo: Boolean(d.isDemo),
    reason: reason || `${d.specialty}; speaks ${d.languages.join(', ')}; ${d.nextAvailableLabel || 'Today'}`,
  };
}

function detectLanguageSwitch(message: string): { code: string; label: string } | null {
  const lower = message.trim().toLowerCase();
  if (!/(speak|talk|reply|answer|switch|change|use|language|में|मध्ये|ನಲ್ಲಿ|ல|లో|তে|ൽ|માં|ਵਿੱਚ|میں)/i.test(lower)) {
    return null;
  }
  for (const [key, val] of Object.entries(LANGUAGE_SWITCH_NAMES)) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|\\s)${escaped}(\\s|$|[?!.,])`, 'i').test(lower) || lower.includes(key)) {
      return val;
    }
  }
  return null;
}


function detectRequestedDoctorLanguage(message: string): string | null {
  const lower = message.toLowerCase();
  for (const name of Object.values(SPOKEN_LANGUAGE_NAMES)) {
    if (new RegExp(`\\b${name.toLowerCase()}\\b`).test(lower)) {
      return name;
    }
  }
  return null;
}


function detectHospitalMatches(message: string, hospitals: HospitalRecord[]): HospitalRecord[] {
  const q = message.toLowerCase();
  const aliasPairs: Array<{ token: RegExp; hospitalIdPart: string }> = [
    { token: /\bst\.?\s*john'?s?\b|\bjohn\s*nagar\b|\bkoramangala\b/i, hospitalIdPart: 'stjohns' },
    { token: /\bmanipal.*(old\s*airport|hal)\b|\bold\s*airport\b/i, hospitalIdPart: 'manipal-oldairport' },
    { token: /\bmanipal.*hebbal\b|\bbellary\b/i, hospitalIdPart: 'manipal-hebbal' },
    { token: /\bjayadeva\b|\bjayanagar\b/i, hospitalIdPart: 'jayadeva' },
    { token: /\bnimhans\b|\bwilson\s*garden\b|\blakkasandra\b/i, hospitalIdPart: 'nimhans' },
    { token: /\bnarayana\b|\bbommasandra\b/i, hospitalIdPart: 'narayana' },
    { token: /\bapollo\b/i, hospitalIdPart: 'apollo' },
    { token: /\bfortis\b|\bbilekahalli\b/i, hospitalIdPart: 'fortis' },
    { token: /\baster(\s*cmi)?\b|\bsahakar\s*nagar\b/i, hospitalIdPart: 'aster' },
    { token: /\bsakra\b|\bbellandur\b|\bdevarabeesanahalli\b|\bouter\s*ring\b/i, hospitalIdPart: 'sakra' },
  ];

  const matchedIds = new Set<string>();
  for (const h of hospitals) {
    if (q.includes(h.name.toLowerCase())) matchedIds.add(h.id);
    for (const pair of aliasPairs) {
      if (pair.token.test(q) && h.id.includes(pair.hospitalIdPart)) {
        matchedIds.add(h.id);
      }
    }
  }

  // Broad matches like "Manipal Hospital" or "Bannerghatta" or "Hebbal" or "Hosur Road"
  if (matchedIds.size === 0) {
    for (const h of hospitals) {
      const tokens = `${h.name} ${h.address}`
        .toLowerCase()
        .split(/[\s,]+/)
        .filter((w) => w.length >= 5 && !['hospital', 'hospitals', 'bengaluru', 'karnataka', 'medical', 'college', 'health', 'institute'].includes(w));
      if (tokens.some((tok) => new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(q))) {
        matchedIds.add(h.id);
      }
    }
  }

  return hospitals.filter((h) => matchedIds.has(h.id));
}

export function detectDoctorByName(message: string, doctors: DoctorRecord[]): DoctorRecord[] {
  const q = message.toLowerCase().replace(/\bdr\.?\s+/g, '');
  const matches: Array<{ doc: DoctorRecord; score: number }> = [];

  for (const doc of doctors) {
    const cleanName = doc.name.replace(/^dr\.?\s*/i, '').trim().toLowerCase();
    const parts = cleanName.split(/\s+/).filter((p) => p.length >= 3);
    if (q.includes(cleanName)) {
      matches.push({ doc, score: 10 });
      continue;
    }
    const partHits = parts.filter((part) => new RegExp(`\\b${part}\\b`, 'i').test(q)).length;
    if (partHits >= 1 && (parts.length === 1 || partHits >= 2 || /\b(dr\.?|doctor)\b/i.test(message))) {
      matches.push({ doc, score: partHits + (parts.length > 1 ? 2 : 0) });
    }
  }

  return matches.sort((a, b) => b.score - a.score).map((m) => m.doc);
}

export function inferSpecialtyFromText(text: string): string | null {
  for (const rule of SPECIALTY_NAMES) {
    if (rule.regex.test(text)) return rule.specialty;
  }
  for (const rule of SYMPTOM_SPECIALTY_RULES) {
    if (rule.regex.test(text)) return rule.specialty;
  }
  return null;
}


function localizeNonDiagnosis(lang: string): string {
  const map: Record<string, string> = {
    en: 'This is guidance on which specialist to see, not a diagnosis.',
    hi: 'यह केवल विशेषज्ञ चुनने का मार्गदर्शन है, चिकित्सा निदान नहीं।',
    kn: 'ಇದು ಯಾವ ತಜ್ಞರನ್ನು ನೋಡಬೇಕು ಎಂಬ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ, ರೋಗನಿರ್ಣಯವಲ್ಲ.',
    ta: 'இது எந்த மருத்துவரைப் பார்க்க வேண்டும் என்பதற்கான வழிகாட்டுதல் மட்டுமே, நோயறிதல் அல்ல.',
    te: 'ఇది ఏ నిపుణుడిని కలవాలో మార్గదర్శకత్వం మాత్రమే, వైద్య నిర్ధారణ కాదు.',
    mr: 'हे फक्त योग्य तज्ज्ञ निवडण्यासाठी मार्गदर्शन आहे, वैद्यकीय निदान नाही.',
    bn: 'এটি কেবল সঠিক বিশেষজ্ঞ বেছে নেওয়ার নির্দেশনা, কোনো চিকিৎসা নির্ণয় নয়।',
    ml: 'ഇത് ശരിയായ ഡോക്ടറെ തിരഞ്ഞെടുക്കാനുള്ള മാർഗ്ഗനിർദ്ദേശം മാത്രമാണ്, രോഗനിർണയമല്ല.',
    gu: 'આ માત્ર યોગ્ય નિષ્ણાત માટેનું માર્ગદર્શન છે, તબીબી નિદાન નથી.',
    pa: 'ਇਹ ਸਿਰਫ਼ ਸਹੀ ਮਾਹਿਰ ਚੁਣਨ ਲਈ ਮਾਰਗਦਰਸ਼ਨ ਹੈ, ਡਾਕਟਰੀ ਨਿਦਾਨ ਨਹੀਂ।',
    ur: 'یہ صرف درست ماہر منتخب کرنے کی رہنمائی ہے، طبی تشخیص نہیں۔',
  };
  return map[lang] || map.en!;
}

function rankDoctors(
  doctors: DoctorRecord[],
  opts: {
    specialty?: string | null;
    hospitalId?: string;
    preferredLangName?: string;
    city?: string;
  },
): DoctorSummary[] {
  return [...doctors]
    .map((d) => {
      let score = d.rating;
      if (opts.specialty && d.specialty.toLowerCase() === opts.specialty.toLowerCase()) score += 20;
      if (opts.hospitalId && d.hospitalId === opts.hospitalId) score += 12;
      if (
        opts.preferredLangName &&
        d.languages.some((l) => l.toLowerCase().includes(opts.preferredLangName!.toLowerCase()))
      ) {
        score += 5;
      }
      if (opts.city && d.city.toLowerCase() === opts.city.toLowerCase()) score += 2;
      return { d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ d }) => toDoctorSummary(d));
}

function handleNaturalSocialTurn(
  msg: string,
  lang: string,
  firstName: string,
  hospitalCount: number,
  doctorCount: number,
): AiraResponderResult | null {
  const lower = msg.trim().toLowerCase();
  const tpl = getTemplatesForLanguage(lang);
  const pack = getMultilingualSocialPack(lang);

  if (
    /\b(thank\s*(you|u)|thanks|thx|tysm|appreciate|grateful)\b/i.test(lower) ||
    /धन्यवाद|शुक्रिया|ಧನ್ಯವಾದ|நன்றி|ధన్యవాదాలు|आभार|ধন্যবাদ|നന്ദി|આભાર|ਧੰਨਵਾਦ|شکریہ/.test(msg)
  ) {
    return {
      conversationId: '',
      reply: pack.thankYou(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'gratitude' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  if (
    /\b(how are you|how r u|how's it going|how are things|are you okay|kaise ho|kaise hain|hegiddira|ela unnaru|kemon acho|sukhamano|kem cho|kiven ho)\b/i.test(
      lower,
    ) ||
    /आप कैसे हैं|कैसे हो|तुम्ही कसे आहात|कसे आहात|ಹೇಗಿದ್ದೀರಿ|எப்படி இருக்கிறீர்கள்|మీరు ఎలా ఉన్నారు|మీరు ఎలా ఉన్నార|কেমন আছেন|কেমন আছো|എങ്ങനെയുണ്ട്|സുഖമാണോ|કેમ છો|ਕਿਵੇਂ ਹੋ|کیسے ہیں|خیریت/.test(
      msg,
    )
  ) {
    return {
      conversationId: '',
      reply: pack.checkIn(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'check_in' },
      quickReplies: [pack.precautionChip, ...tpl.quickReplies.slice(0, 2)],
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  if (
    /\b(bye|goodbye|see you|take care|good\s*night|alvida|khuda\s*hafiz)\b/i.test(lower) ||
    /अलविदा|शुभ रात्रि|अपना ख्याल रखें|लवकर भेटू|पुन्हा भेटू|ಹೋಗಿ ಬರುತ್ತೇನೆ|போய் வருகிறேன்|వెళ్తున్నాను|আসি|ভালো থাকবেন|പിന്നെ കാണാം|വിട|આવજો|ਫਿਰ ਮਿਲਾਂਗੇ|خدا حافظ|اللہ حافظ/.test(
      msg,
    )
  ) {
    return {
      conversationId: '',
      reply: pack.farewell(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'farewell' },
      quickReplies: [],
      uiHints: [],
    };
  }

  if (
    /^(good\s*(morning|afternoon|evening))\b/i.test(lower) ||
    /सुप्रभात|शुभ दोपहर|शुभ संध्या|शुभ सकाळ|शुभ संध्याकाळ|ಶುಭೋದಯ|ಶುಭ ಸಂಜೆ|காலை வணக்கம்|மாலை வணக்கம்|శుభోదయం|శుభ సాయంత్రం|সুপ্রভাত|শুভ সন্ধ্যা|സുപ്രഭാതം|ശുഭസന്ധ്യ|સુપ્રભાત|શુભ સાંજ|ਸ਼ੁਭ ਸਵੇਰ|ਸ਼ੁਭ ਸ਼ਾਮ|صبح بخیر|شام بخیر/.test(
      msg,
    )
  ) {
    const isMorning = /morning|सुप्रभात|शुभ सकाळ|ಶುಭೋದಯ|காலை|శుభోదయం|সুপ্রভাত|സുപ്രഭാതം|સુપ્રભાત|ਸ਼ੁਭ ਸਵੇਰ|صبح بخیر/i.test(
      msg,
    );
    const isEvening = /evening|संध्या|संध्याकाळ|ಸಂಜೆ|மாலை|సాయంత్రం|সন্ধ্যা|ശുഭസന്ധ്യ|સાંજ|ਸ਼ਾਮ|شام بخیر/i.test(
      msg,
    );
    const reply = isMorning
      ? pack.goodMorning(firstName)
      : isEvening
        ? pack.goodEvening(firstName)
        : pack.goodAfternoon(firstName);
    return {
      conversationId: '',
      reply,
      intent: 'smalltalk',
      entities: { socialType: 'greeting' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  if (
    /^(ok|okay|k|alright|got it|cool|great|awesome|nice|perfect|understood|fine|super|theek hai|accha|sari|sare)\b[!.]*$/i.test(
      lower,
    ) ||
    /^(ठीक है|अच्छा|बहुत बढ़िया|सही है|होय|ठीक आहे|छान|ಸರಿ|ಚೆನ್ನಾಗಿದೆ|சரி|நல்லது|సరే|బాగుంది|ঠিক আছে|ভালো|ശരി|നന്നായി|ઠીક છે|સારું|ਠੀਕ ਹੈ|ਵਧੀਆ|ٹھیک ہے|اچھا)$/.test(
      msg.trim(),
    )
  ) {
    return {
      conversationId: '',
      reply: pack.ack(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'ack' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  if (
    /\b(you are (awesome|amazing|smart|helpful|cute|great|the best)|good job|well done|love you)\b/i.test(
      lower,
    ) ||
    /तुम बहुत अच्छी हो|खूप छान|ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ|ரொம்ப நல்லா|చాలా బాగుంది|অসাধারণ|വളരെ നന്നായി|ખૂબ સરસ|ਬਹੁਤ ਵਧੀਆ|بہت خوب/.test(
      msg,
    )
  ) {
    return {
      conversationId: '',
      reply: pack.compliment(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'compliment' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  if (
    /\b(who are you|what can you do|how do you work|are you human|are you ai|help me)\b/i.test(
      lower,
    ) ||
    /आप कौन हैं|आप क्या कर सकती|तुम कौन हो|तुम्ही कोण आहात|काय करू शकता|ನೀವು ಯಾರು|ಏನು ಮಾಡಬಲ್ಲಿರಿ|நீங்கள் யார்|என்ன செய்ய முடியும்|మీరు ఎవరు|ఏం చేయగలరు|আপনি কে|কী করতে পারেন|നിങ്ങൾ ആരാണ്|എന്തൊക്കെ ചെയ്യാൻ|તમે કોણ છો|શું કરી શકો|ਤੁਸੀਂ ਕੌਣ ਹੋ|ਕੀ ਕਰ ਸਕਦੇ|آپ کون ہیں|کیا کر سکتی/.test(
      msg,
    )
  ) {
    return {
      conversationId: '',
      reply: pack.capabilities(firstName, hospitalCount, doctorCount),
      intent: 'smalltalk',
      entities: { socialType: 'capabilities' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  if (
    /\b(worried|scared|afraid|nervous|anxious|stressed|overwhelmed|panicking|sad|lonely|dar lag raha|tension)\b/i.test(
      lower,
    ) ||
    /चिंता|डर|घबराहट|तनाव|आतंक|काळजी वाट|भीती|घाबर|ಆತಂಕ|ಭಯ|பயம்|கவலை|భయం|ఆందోళన|ভয়|দুশ্চিন্তা|പേടി|ഭയം|വിഷമം|ચિંતા|ડર|ਚਿੰਤਾ|ਡਰ|پریشان|خوف|گھبراہٹ/.test(
      msg,
    )
  ) {
    return {
      conversationId: '',
      reply: pack.reassurance(firstName),
      intent: 'smalltalk',
      entities: { socialType: 'reassurance' },
      quickReplies: [pack.precautionChip, ...tpl.quickReplies.slice(1)],
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  return null;
}


function getSymptomComfortGuidance(specialty: string, message: string, lang: string): string {
  const pack = getMultilingualSocialPack(lang);
  const lower = message.toLowerCase();
  if (/fever|bukhar|temperature|viral|cold|flu|बुखार|ताप|ಜ್ವರ|காய்ச்சல்|జ్వరం|জ্বর|പനി|તાવ|ਬੁਖਾਰ|بخار/i.test(lower)) {
    return pack.comfortFever;
  }
  if (/cough|throat|sinus|sneez|khansi|खांसी|खोकला|ಕೆಮ್ಮು|இருமல்|దగ్గు|কাশি|ചുമ|ઉધરસ|ਖੰਘ|کھانسی/i.test(lower)) {
    return pack.comfortCough;
  }
  if (/stomach|acidity|gas|gastric|nausea|vomit|diarrh|पेट|पोट|ಹೊಟ್ಟೆ|வயிறு|కడుపు|পেট|വയറ്|પેટ|ਪੇਟ|پیٹ/i.test(lower)) {
    return pack.comfortStomach;
  }
  if (/headache|migraine|dizzy|vertigo|सिर|डोकेदुखी|ತಲೆನೋವು|தலைவலி|తలనొప్పి|মাথা|തലവേദന|માથ|ਸਿਰ|سر/i.test(lower)) {
    return pack.comfortHeadache;
  }
  if (/joint|knee|back|sprain|neck|घुटने|कमर|गुडघे|ಮಂಡಿ|ಸೊಂಟ|மூட்டு|మోకాలు|হাঁটু|കാൽമുട്ട്|ઘૂંટણ|ਗੋਡੇ|گھٹنے/i.test(lower)) {
    return pack.comfortJoint;
  }
  return pack.comfortDefault(specialty);
}

function resolveRecentHospital(
  recentTurns: RecentChatTurn[] | undefined,
  hospitals: HospitalRecord[],
): HospitalRecord | null {
  if (!recentTurns || recentTurns.length === 0) return null;
  for (let i = recentTurns.length - 1; i >= 0; i -= 1) {
    const matches = detectHospitalMatches(recentTurns[i]!.text, hospitals);
    if (matches.length === 1) return matches[0]!;
  }
  return null;
}


function resolveRecentMedicine(recentTurns: RecentChatTurn[] | undefined) {
  if (!recentTurns || recentTurns.length === 0) return null;
  for (let i = recentTurns.length - 1; i >= 0; i -= 1) {
    const meds = findMatchingMedicines(recentTurns[i]!.text);
    if (meds.length > 0) return meds[0]!;
  }
  return null;
}


function buildProblemPrecautionsReply(
  specialty: string,
  firstName: string,
  city: string,
  doctors: DoctorSummary[],
  lang: string,
): { reply: string; doctors: DoctorSummary[] } {
  const pack = getMultilingualSocialPack(lang);
  const bundle = getLocalizedPrecautionBundle(lang, specialty);
  const numberedList = bundle.items.map((item, idx) => `${idx + 1}. ${item}`).join('\n');

  return {
    reply: `${pack.precautionsHeader(firstName, bundle.label)}\n${numberedList}\n\n${pack.precautionsFooter(doctors.length, specialty)} (${city})\n\n${localizeNonDiagnosis(lang)}`,
    doctors,
  };
}

export function generateGroundedAiraReply(ctx: AiraResponderContext): AiraResponderResult {
  const msg = ctx.message.trim();
  const lower = msg.toLowerCase();
  const lang = ctx.language || 'en';
  const tpl = getTemplatesForLanguage(lang);
  const firstName = ctx.patientName.split(' ')[0] || 'Friend';
  const targetLangName = SPOKEN_LANGUAGE_NAMES[lang] || 'English';

  // 1. Deterministic red-flag emergency safety check (always first)
  if (EMERGENCY_PATTERNS.some((rx) => rx.test(msg))) {
    const isSelfHarm = SELF_HARM_REGEX.test(msg);
    const nearest = ctx.hospitals.find((h) => h.emergency24x7) || ctx.hospitals[0];
    const escalation: EscalationPayload = {
      isEmergency: true,
      isSelfHarm,
      reason: isSelfHarm
        ? 'Self-harm or suicidal ideation detected'
        : 'Red-flag emergency symptoms detected',
      helpline: isSelfHarm ? '14416' : '112',
      nearestHospital: nearest
        ? {
            name: nearest.name,
            address: nearest.address,
            phone: nearest.phone,
          }
        : {
            name: "St. John's Medical College Hospital",
            address: 'Sarjapur Road, Koramangala, Bengaluru',
            phone: '+91 80 2206 5000',
          },
    };
    return {
      conversationId: ctx.conversationId,
      reply: isSelfHarm ? tpl.selfHarm : tpl.emergency,
      intent: 'emergency',
      entities: { nearestHospital: escalation.nearestHospital?.name },
      quickReplies: [],
      uiHints: [{ type: 'emergency', payload: escalation }],
      escalation,
      needsHandoff: true,
      handoffReason: escalation.reason,
      handoffPriority: 'urgent',
    };
  }

  // 2. Language switch request in conversation
  const switchLang = detectLanguageSwitch(msg);
  if (switchLang) {
    const targetTpl = getTemplatesForLanguage(switchLang.code);
    return {
      conversationId: ctx.conversationId,
      reply: targetTpl.smalltalk(firstName),
      intent: 'smalltalk',
      entities: { switchLanguage: switchLang.code },
      quickReplies: targetTpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: targetTpl.quickReplies }],
      switchLanguage: switchLang.code,
    };
  }

  // 2b. Natural ChatGPT-like conversational warmth for gratitude, check-ins, greetings & farewells
  const socialRes = handleNaturalSocialTurn(
    msg,
    lang,
    firstName,
    ctx.hospitals.length,
    ctx.doctors.length,
  );
  if (socialRes) {
    return { ...socialRes, conversationId: ctx.conversationId };
  }

  // 3. Human handoff / staff / callback requests
  if (
    /\b(human|agent|staff|representative|receptionist|talk to a doctor|speak to a doctor|call\s*back|callback|complaint|dispute|help\s*desk)\b/i.test(
      lower,
    ) ||
    /डॉक्टर से बात|स्टाफ|ವೈದ್ಯರೊಂದಿಗೆ ಮಾತನಾಡಿ|ಸಿಬ್ಬಂದಿ|மருத்துவரிடம் பேசு|డాక్టర్‌తో మాట్లాడండి|डॉक्टरांशी बोला|ডাক্তারের সাথে কথা|ഡോക്ടറുമായി സംസാരിക്ക|ડૉક્ટર સાથે વાત|ਡਾਕਟਰ ਨਾਲ ਗੱਲ|ڈاکٹر سے بات/.test(
      msg,
    )
  ) {
    const matchedDocs = detectDoctorByName(msg, ctx.doctors);
    const doctors = (matchedDocs.length > 0 ? matchedDocs : ctx.doctors).slice(0, 3).map((d) => toDoctorSummary(d));
    const reply =
      lang === 'en'
        ? `${firstName}, I've logged a Care Desk handoff request for you.${
            ctx.handoffId ? ` Reference: ${ctx.handoffId}.` : ''
          } You can also tap "Message" on any doctor card below or visit Hospitals & Doctors to write directly to your chosen specialist.`
        : tpl.talkHuman(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'talk_to_human',
      entities: {},
      quickReplies: tpl.quickReplies,
      doctors,
      uiHints: [
        { type: 'handoff_card', payload: { handoffId: ctx.handoffId || 'pending' } },
        { type: 'doctor_suggestions', payload: { doctors } },
      ],
      needsHandoff: true,
      handoffReason: `Patient requested human/doctor support: "${msg.slice(0, 120)}"`,
      handoffPriority: 'normal',
    };
  }

  // 4. Precautions, diagnosis, prescription, dosage, or lab interpretation guardrails
  const pack = getMultilingualSocialPack(lang);
  const asksPrecautions =
    /\b(precaution|precautions|self[- ]?care|care tips|how to prevent|what should i avoid|dos and don'?ts|do'?s and don'?ts|how to take care|safety tips)\b/i.test(
      lower,
    ) ||
    /सावधान|परहेज|काळजीचे|उपाय|সতর্কতা|সাবধানতা|മുൻകരുതല|ശ്രദ്ധിക്ക|સાવચેતી|સાਵધાની|ਸਾਵਧਾਨ|پرہیز|احتیاط|تدابیر|ಮುನ್ನೆಚ್ಚರಿಕೆ|முன்னெச்சரிக்கை|జాగ్రత్త/.test(
      msg,
    );
  const directMeds = findMatchingMedicines(msg);
  const asksAboutPronounMed =
    directMeds.length === 0 &&
    /\b(precautions?|side\s*effects?|purpose|what\s*(is|are)\s*it|take\s*it|empty\s*stomach)\b/i.test(
      lower,
    );
  const directProblemSpec = inferSpecialtyFromText(msg);
  const recentProblemText = (ctx.recentTurns || [])
    .slice(-4)
    .filter((t) => t.role === 'user')
    .map((t) => t.text)
    .join(' ');
  const recentProblemSpec = inferSpecialtyFromText(recentProblemText);
  const recentMed = asksAboutPronounMed ? resolveRecentMedicine(ctx.recentTurns) : null;
  const matchedMeds = directMeds.length > 0 ? directMeds : recentMed ? [recentMed] : [];

  if (asksPrecautions && directMeds.length === 0 && (directProblemSpec || recentProblemSpec || !recentMed)) {
    const resolvedProblemSpec = directProblemSpec || recentProblemSpec || 'General Medicine';
    const picked = rankDoctors(ctx.doctors, {
      specialty: resolvedProblemSpec,
      preferredLangName: targetLangName,
      city: ctx.city,
    });
    const precOut = buildProblemPrecautionsReply(
      resolvedProblemSpec,
      firstName,
      ctx.city,
      picked,
      lang,
    );
    return {
      conversationId: ctx.conversationId,
      reply: precOut.reply,
      intent: 'symptom_triage',
      entities: { specialty: resolvedProblemSpec, topic: 'precautions' },
      doctors: precOut.doctors,
      quickReplies: [pack.precautionChip, ...tpl.quickReplies.slice(0, 2)],
      uiHints: [
        { type: 'doctor_suggestions', payload: { specialty: resolvedProblemSpec, doctors: picked } },
      ],
    };
  }
  const asksDosageOrSub =
    /\b(dose|dosage|how many (mg|ml|tablets|pills|times)|substitute|alternative|replace|prescribe|prescription|should i take|can i take)\b/i.test(
      lower,
    ) || /कितनी गोली|खुराक|मात्रा|डोस|ডোজ|അളവ്|ડોઝ|ਖੁਰਾਕ|خوراک|مقدار|டோஸ்|డోస్/.test(msg);
  const asksDiagnosis =
    /\b(diagnose|diagnosis|what disease do i have|do i have cancer|confirm if i have)\b/i.test(lower);
  const asksInterpretLab =
    /\b(interpret|read my report|explain my (report|lab|test|results?|values?)|what (does|do) my .*(cbc|hb|hemoglobin|glucose|cholesterol|tsh|creatinine|thyroid|report|values?|results?) mean)\b/i.test(
      lower,
    );

  if (
    /\b(medicine\s*alarm|pill\s*reminder|medicine\s*reminder|alarm\s*cabinet|remind\s*me\s*to\s*take)\b/i.test(
      lower,
    )
  ) {
    return {
      conversationId: ctx.conversationId,
      reply: pack.alarmGuide(firstName),
      intent: 'medicine_info',
      entities: { cabinetRoute: '/medicine-alarms' },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  if (
    matchedMeds.length > 0 ||
    /\b(medicine|medicines|tablet|tablets|drug|medication|pill)\b/i.test(lower) ||
    /दवा|औषध|ಔಷಧಿ|மருந்து|మందు|ওষুধ|മരുന്ന്|દવા|ਦਵਾਈ|دوا/.test(msg)
  ) {
    if (matchedMeds.length > 0) {
      const med = matchedMeds[0]!;
      const safetyLead = asksDosageOrSub
        ? pack.dosageRefusalLead(med.name)
        : `${med.name} (${med.category}):`;
      const body =
        lang === 'en'
          ? `${safetyLead}\n• ${pack.purposeLabel}: ${med.purpose}\n• ${pack.precautionsLabel}: ${med.precautions}\n${pack.followDoctor}`
          : `${tpl.medicine(firstName)}\n\n${safetyLead}\n• ${pack.purposeLabel}: ${med.purpose}\n• ${pack.precautionsLabel}: ${med.precautions}\n${pack.followDoctor}`;
      return {
        conversationId: ctx.conversationId,
        reply: body,
        intent: 'medicine_info',
        entities: { medicine: med.name },
        quickReplies: tpl.quickReplies,
        uiHints: [{ type: 'medicine_card', payload: med }],
      };
    }

    const availableList = MEDICINES_CATALOG.slice(0, 6)
      .map((m) => m.name)
      .join(', ');
    const medReply =
      lang === 'en'
        ? `${asksDosageOrSub ? 'As your hospital receptionist, I cannot recommend dosages or medicine substitutions. ' : ''}Ask me about any specific medicine (such as ${availableList}, etc.) for general purpose and precautions, or open Medicine Information.\n${pack.followDoctor}`
        : `${tpl.medicine(firstName)}\n(${availableList})`;
    return {
      conversationId: ctx.conversationId,
      reply: medReply,
      intent: 'medicine_info',
      entities: {},
      quickReplies: ['Paracetamol', 'Metformin', ...tpl.quickReplies.slice(0, 1)],
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  if (asksInterpretLab) {
    const readyCount = ctx.reports.length;
    const reply =
      lang === 'en'
        ? `I cannot interpret clinical lab test values or medical results, ${firstName}. ${
            readyCount > 0
              ? `You currently have ${readyCount} report(s) available under Reports (${ctx.reports.map((r) => `${r.title} [${r.status}]`).join(', ')}).`
              : 'You can view or download uploaded reports anytime under Reports.'
          } Please discuss your results directly with your doctor.`
        : tpl.reports(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'reports_status',
      entities: { reportCount: readyCount },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  // 5. Reschedule / Cancel / Appointment Status
  if (/\b(reschedule|postpone|change\s*(my\s*)?(slot|appointment|time))\b/i.test(lower)) {
    const activeAppt = ctx.appointments.find((a) => a.status === 'confirmed');
    const reply = activeAppt
      ? pack.rescheduleActive(
          firstName,
          activeAppt.doctorName,
          activeAppt.specialty,
          activeAppt.hospitalName,
          activeAppt.slotLabel,
          activeAppt.token,
        )
      : pack.rescheduleEmpty(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'reschedule',
      entities: { appointmentId: activeAppt?.id },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  if (/\b(cancel\s*(my\s*)?(appointment|booking|slot|visit))\b/i.test(lower)) {
    const activeAppt = ctx.appointments.find((a) => a.status === 'confirmed');
    const reply = activeAppt
      ? pack.cancelActive(
          firstName,
          activeAppt.doctorName,
          activeAppt.hospitalName,
          activeAppt.slotLabel,
          activeAppt.token,
        )
      : pack.cancelEmpty(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'cancel',
      entities: { appointmentId: activeAppt?.id },
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  if (
    /\b(my\s*appointment(s)?|upcoming\s*appointment|when\s*is\s*my\s*(appointment|visit|booking)|token\s*number|check\s*my\s*booking)\b/i.test(
      lower,
    )
  ) {
    const confirmed = ctx.appointments.filter((a) => a.status === 'confirmed');
    const reply =
      confirmed.length > 0
        ? `${firstName}, you have ${confirmed.length} upcoming confirmed appointment(s):\n${confirmed
            .slice(0, 3)
            .map(
              (a) =>
                `• ${a.doctorName} (${a.specialty}) at ${a.hospitalName}\n  Slot: ${a.slotLabel} • Token: ${a.token}`,
            )
            .join('\n')}`
        : `${firstName}, you have no upcoming confirmed appointments yet. Tell me your symptoms or pick a specialist to book a slot.`;
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'book_appointment',
      entities: { upcomingCount: confirmed.length },
      quickReplies: confirmed.length > 0 ? ['Know My Journey', 'Get Billing Details'] : tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  // 6. Journey Status
  if (
    /\b(journey|where\s*am\s*i|stage|check[- ]?in|follow[- ]?up\s*status|next\s*step)\b/i.test(lower) ||
    /यात्रा|ಪ್ರಯಾಣ|பயணம்|ప్రయాణం|प्रवास|যাত্রা|യാത്ര|યાત્રા|ਸਫ਼ਰ|سفر/.test(msg)
  ) {
    const activeJourney = ctx.journeys.find((j) => j.status === 'active') || ctx.journeys[0];
    if (activeJourney) {
      const idx = (activeJourney.currentStageIndex ?? 0) + 1;
      const totalStages = activeJourney.stages?.length || 12;
      const activeStageObj = activeJourney.stages?.[activeJourney.currentStageIndex];
      const nextStepNote =
        activeStageObj?.eta ||
        (idx <= 4
          ? 'Open My Journey and tap "I\'ve arrived" when you reach the hospital.'
          : 'Open My Journey to track the next update in real time.');
      const reply =
        lang === 'en'
          ? `${firstName}, you are currently at Stage ${idx}/${totalStages}: "${activeJourney.currentStage}" for your visit with ${activeJourney.doctorName} at ${activeJourney.hospitalName} (Token ${activeJourney.token}).\nNext step: ${nextStepNote}`
          : `${tpl.journey(firstName)}\n(${activeJourney.currentStage} • ${idx}/${totalStages} • ${activeJourney.doctorName})`;
      return {
        conversationId: ctx.conversationId,
        reply,
        intent: 'journey_status',
        entities: { journeyId: activeJourney.id, currentStage: activeJourney.currentStage },
        quickReplies: ['Get Billing Details', 'Talk to a Doctor'],
        uiHints: [{ type: 'journey_card', payload: activeJourney }],
      };
    }

    return {
      conversationId: ctx.conversationId,
      reply:
        lang === 'en'
          ? `${firstName}, you don't have an active hospital journey yet. A live 12-stage journey starts automatically as soon as you book an appointment.`
          : tpl.journey(firstName),
      intent: 'journey_status',
      entities: {},
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  // 7. Billing Details
  if (
    /\b(bill|billing|invoice|pay|payment|fee|fees|cost|charges|insurance)\b/i.test(lower) ||
    /बिल|ಬಿಲ್|பில்|బిల్|বিল|ബിൽ|બિલ|ਬਿੱਲ|بل/.test(msg)
  ) {
    if (ctx.billing.length > 0) {
      const latest = ctx.billing[0]!;
      const breakdown = latest.items
        .map((it) => `• ${it.label}: ₹${it.amount}${it.explanation ? ` (${it.explanation})` : ''}`)
        .join('\n');
      const reply =
        lang === 'en'
          ? `${firstName}, here is your latest invoice (${latest.invoiceNumber}) for ${latest.hospitalName}:\n${breakdown}\nTotal: ₹${latest.total} • Status: ${latest.status.toUpperCase()} • Insurance: ${latest.insuranceStatus}\nOpen Billing in the sidebar to view all invoices or test "Pay Now (Mock)".`
          : `${tpl.billing(firstName)}\n• ${latest.invoiceNumber}: ₹${latest.total} (${latest.status})`;
      return {
        conversationId: ctx.conversationId,
        reply,
        intent: 'billing_details',
        entities: { total: latest.total, status: latest.status },
        quickReplies: ['Know My Journey', 'Talk to a Doctor'],
        uiHints: [{ type: 'billing_card', payload: latest }],
      };
    }

    const reply =
      lang === 'en'
        ? `${firstName}, you currently have no pending invoices. Standard partner consultation fees start around ₹600, and itemized invoices appear automatically in Billing as your visit reaches the Billing stage. Most partner hospitals accept cashless & reimbursement TPA insurance.`
        : tpl.billing(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'billing_details',
      entities: {},
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  // 8. Reports Status
  if (
    /\b(report|reports|lab|test\s*result|x-?ray|mri|scan|blood\s*test\s*ready)\b/i.test(lower) ||
    /रिपोर्ट|ವರದಿ|அறிக்கை|నివేదిక|अहवाल|রিপোর্ট|റിപ്പോർട്ട്|રિપોર્ટ|ਰਿਪੋਰਟ|رپورٹ/.test(msg)
  ) {
    const reply =
      ctx.reports.length > 0
        ? lang === 'en'
          ? `${firstName}, your available reports under Reports:\n${ctx.reports
              .slice(0, 3)
              .map((r) => `• ${r.title} (${r.hospitalName}) — ${r.status} (${r.date})`)
              .join('\n')}\nNote: As your hospital receptionist, I can help you locate and download reports, not interpret clinical results.`
          : `${tpl.reports(firstName)}\n${ctx.reports.map((r) => `• ${r.title} (${r.status})`).join('\n')}`
        : lang === 'en'
          ? `${firstName}, no lab or diagnostic reports are uploaded yet under Reports. Once your journey reaches "Reports ready", you can preview and download them there. (Your hospital receptionist cannot interpret lab results.)`
          : tpl.reports(firstName);
    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'reports_status',
      entities: { reportCount: ctx.reports.length },
      quickReplies: ['Know My Journey', 'Talk to a Doctor'],
      uiHints: [{ type: 'quick_replies' }],
    };
  }

  // 9. Specific Hospital & Locality Lookups or Hospital Front-Desk FAQs (including pronoun follow-ups like "there")
  const directHospitals = detectHospitalMatches(msg, ctx.hospitals);
  const asksPronounHospital =
    directHospitals.length === 0 &&
    /\b(there|that hospital|this hospital|its phone|its address|doctors there|who works there|emergency there)\b/i.test(
      lower,
    );
  const recentHosp = asksPronounHospital ? resolveRecentHospital(ctx.recentTurns, ctx.hospitals) : null;
  const matchedHospitals =
    directHospitals.length > 0 ? directHospitals : recentHosp ? [recentHosp] : [];
  const asksHospitalsGeneral =
    /\b(all hospitals|list.*hospitals?|which hospitals?|partner hospitals?|hospitals? in|hospital location|hospital address|hospital phone|timings?|opening hours|opd hours|visiting hours|emergency hospital|nearest hospital|emergency number|ambulance|24x7|documents to bring|what to bring|id proof|fasting|mri|ultrasound|ecg|map)\b/i.test(
      lower,
    );

  if (matchedHospitals.length > 0 || asksHospitalsGeneral) {
    if (/\b(emergency number|ambulance|112|108|helpline)\b/i.test(lower)) {
      const emCount = ctx.hospitals.filter((h) => h.emergency24x7).length;
      return {
        conversationId: ctx.conversationId,
        reply: pack.emergencyHelpText(firstName, emCount),
        intent: 'hospital_info',
        entities: { topic: 'emergency_numbers' },
        quickReplies: tpl.quickReplies,
        uiHints: [{ type: 'quick_replies' }],
      };
    }

    if (/\b(documents to bring|what should i bring|what to bring|id proof|fasting|mri|ultrasound|ecg)\b/i.test(lower)) {
      const prepNote = /\bfasting\b/i.test(lower)
        ? 'For a fasting blood test or abdominal ultrasound, patients typically fast for 8–12 hours overnight (plain water is usually fine unless your doctor says otherwise — confirm with your lab order).\n\n'
        : /\bmri\b/i.test(lower)
          ? 'For an MRI scan, remove metallic jewellery/watches and inform the radiology team about any implants or pacemakers beforehand.\n\n'
          : /\becg\b/i.test(lower)
            ? 'For an ECG, wear comfortable two-piece clothing and avoid heavy lotions on the chest area before the test.\n\n'
            : '';
      return {
        conversationId: ctx.conversationId,
        reply: `${firstName}, ${prepNote}for your hospital visit please bring:\n• A valid government photo ID (Aadhaar / PAN / Driving Licence)\n• Previous prescriptions, discharge summaries, or lab reports\n• Your health insurance / TPA card (if claiming cashless cover)\n• Your WebPilot Health token number after booking.`,
        intent: 'hospital_info',
        entities: {},
        quickReplies: tpl.quickReplies,
        uiHints: [{ type: 'quick_replies' }],
      };
    }

    if (matchedHospitals.length === 1) {
      const hosp = matchedHospitals[0]!;
      const docsAtHosp = ctx.doctors
        .filter((d) => d.hospitalId === hosp.id)
        .slice(0, 4)
        .map((d) => toDoctorSummary(d));
      const emergencyStatus = hosp.emergency24x7 ? pack.emergency24x7Text : pack.opdHoursText;
      const reply = `${hosp.name}:\n• ${pack.addressLabel}: ${hosp.address}\n• ${pack.phoneLabel}: ${hosp.phone}\n• ${pack.emergencyLabel}: ${emergencyStatus} • ${pack.ratingLabel}: ${hosp.rating}/5\n• ${pack.departmentsLabel}: ${hosp.departments.join(', ')}\n${docsAtHosp.length > 0 ? pack.hospitalSingleFooter(hosp.name) : ''}`;

      return {
        conversationId: ctx.conversationId,
        reply,
        intent: 'hospital_info',
        entities: { hospitalId: hosp.id, hospitalName: hosp.name },
        doctors: docsAtHosp,
        quickReplies: tpl.quickReplies,
        uiHints: docsAtHosp.length > 0 ? [{ type: 'doctor_suggestions', payload: { doctors: docsAtHosp } }] : [],
      };
    }

    const summaryLines = (matchedHospitals.length > 0 ? matchedHospitals : ctx.hospitals.slice(0, 6))
      .map((h) => `• ${h.name} — ${h.address} (Tel: ${h.phone})`)
      .join('\n');
    const docsPreview = matchedHospitals.length > 0
      ? rankDoctors(ctx.doctors.filter((d) => matchedHospitals.some((h) => h.id === d.hospitalId)), {
          preferredLangName: targetLangName,
          city: ctx.city,
        })
      : undefined;

    return {
      conversationId: ctx.conversationId,
      reply:
        lang === 'en'
          ? `Here are our partner hospitals in ${ctx.city} (OPD: Mon–Sat 9:00 AM – 7:00 PM; Emergency: 24x7):\n${summaryLines}\nOpen Hospitals & Doctors to browse all ${ctx.hospitals.length} locations and ${ctx.doctors.length} specialists.`
          : `${tpl.hospitalInfo(ctx.city)}\n${summaryLines}`,
      intent: 'hospital_info',
      entities: { hospitalCount: ctx.hospitals.length },
      doctors: docsPreview,
      quickReplies: ['Find a Doctor', 'Book an Appointment'],
      uiHints: docsPreview && docsPreview.length > 0 ? [{ type: 'doctor_suggestions', payload: { doctors: docsPreview } }] : [],
    };
  }

  // 10. Direct Doctor Lookup / Specialty Search / Booking Intent
  const namedDoctors = detectDoctorByName(msg, ctx.doctors);
  const explicitSpecialty = SPECIALTY_NAMES.find((r) => r.regex.test(msg))?.specialty || null;
  const requestedDocLang = detectRequestedDoctorLanguage(msg);
  const wantsFindOrBook =
    /\b(find\s*(a\s*)?doctor|search\s*doctor|book(\s*an)?\s*appointment|available\s*slot|who\s*is\s*dr|specialist)\b/i.test(
      lower,
    ) ||
    /डॉक्टर खोजें|अपॉइंटमेंट|ವೈದ್ಯರನ್ನು ಹುಡುಕಿ|ಅಪಾಯಿಂಟ್|மருத்துவரை|சந்திப்பு|డాక్టర్|అపాయింట్|डॉक्टर शोधा|ডাক্তার খুঁজুন|ഡോക്ടറെ|ડૉક્ટર|ਡਾਕਟਰ|ڈاکٹر/.test(
      msg,
    );

  if (namedDoctors.length > 0 || explicitSpecialty || wantsFindOrBook || requestedDocLang) {
    let pool = ctx.doctors;
    if (namedDoctors.length > 0) {
      pool = namedDoctors;
    } else {
      if (explicitSpecialty) {
        const bySpec = pool.filter((d) => d.specialty === explicitSpecialty);
        if (bySpec.length > 0) pool = bySpec;
      }
      if (requestedDocLang) {
        const byLang = pool.filter((d) =>
          d.languages.some((l) => l.toLowerCase().includes(requestedDocLang.toLowerCase())),
        );
        if (byLang.length > 0) pool = byLang;
      }
    }

    const picked = rankDoctors(pool, {
      specialty: explicitSpecialty,
      preferredLangName: requestedDocLang || targetLangName,
      city: ctx.city,
    });
    const specLabel = explicitSpecialty || picked[0]?.specialty || 'General Medicine';
    const reply =
      namedDoctors.length > 0 && picked[0]
        ? pack.doctorSingleIntro(
            picked[0].name,
            picked[0].specialty,
            picked[0].hospitalName,
            picked[0].experienceYears,
            picked[0].languages.join(', '),
            picked[0].nextSlotLabel || '',
          )
        : lang === 'en'
          ? `Here are the top matching ${specLabel} specialists${requestedDocLang ? ` who speak ${requestedDocLang}` : ''} in ${ctx.city}. Tap Select to pick a 30-minute slot or Message to write to the doctor:`
          : tpl.findDoctor(firstName, specLabel);

    return {
      conversationId: ctx.conversationId,
      reply,
      intent: lower.includes('book') ? 'book_appointment' : 'find_doctor',
      entities: { specialty: specLabel, doctorName: picked[0]?.name },
      doctors: picked,
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'doctor_suggestions', payload: { specialty: specLabel, doctors: picked } }],
    };
  }

  // 11. Symptom Triage (Explicit symptoms in current turn or multi-turn follow-up)
  const directSymptomSpec = inferSpecialtyFromText(msg);
  const recentSymptomText = (ctx.recentTurns || [])
    .slice(-4)
    .filter((t) => t.role === 'user')
    .map((t) => t.text)
    .join(' ');
  const isFollowUpAnswer =
    /\b(day|days|week|weeks|month|today|yesterday|mild|moderate|severe|worse|better|pain|since)\b/i.test(
      lower,
    ) ||
    /दिन|हफ्ते|दर्द|आज|कल|दिवस|आठवडे|ದಿನ|நாள்|రోజు|দিন|সপ্তাহ|ദിവസം|ആഴ്ച|દિવસ|અઠવાડિયા|ਦਿਨ|ਹਫ਼ਤੇ|دن|ہفتے/.test(
      msg,
    );

  const symptomSpec =
    directSymptomSpec ||
    (isFollowUpAnswer ? inferSpecialtyFromText(recentSymptomText) : null) ||
    (asksDiagnosis ? 'General Medicine' : null);

  if (symptomSpec) {
    const picked = rankDoctors(ctx.doctors, {
      specialty: symptomSpec,
      preferredLangName: targetLangName,
      city: ctx.city,
    });

    const profileContextNote =
      ctx.conditions || ctx.allergies
        ? ` (${[
            ctx.conditions ? ctx.conditions : '',
            ctx.allergies ? ctx.allergies : '',
          ]
            .filter(Boolean)
            .join('; ')})`
        : '';

    const comfortTip = getSymptomComfortGuidance(symptomSpec, msg, lang);
    const hasDurationCue =
      isFollowUpAnswer ||
      /\b(\d+|two|three|four|five|week|day|days|today|yesterday)\b/i.test(lower) ||
      /రోజు|ದಿನ|நாள்|दिन|दिवस|দিন|ദിവസം|દિવસ|ਦਿਨ|دن/.test(msg);

    const reply =
      lang === 'en'
        ? `${asksDiagnosis ? 'While as a hospital receptionist I cannot give a medical diagnosis, ' : ''}I hear you, ${firstName} — please take heart, you're taking a smart, caring step by checking this early.\n\nBased on what you shared, I recommend consulting a ${symptomSpec} specialist.${
            !hasDurationCue ? ` ${pack.followUpDaysPrompt}` : ''
          }\n\n${comfortTip}${profileContextNote}\n\nYou're in safe hands — here are ${picked.length} supportive specialists near ${ctx.city} you can book or message below (or tap "${pack.precautionChip}" for 4 tailored steps!).\n\n${pack.nonDiagnosis}`
        : `${pack.triageWarmth(firstName, symptomSpec, picked.length, ctx.city)}${
            !hasDurationCue ? ` ${pack.followUpDaysPrompt}` : ''
          }\n\n${comfortTip}${profileContextNote}\n\n${pack.nonDiagnosis}`;

    return {
      conversationId: ctx.conversationId,
      reply,
      intent: 'symptom_triage',
      entities: { specialty: symptomSpec },
      doctors: picked,
      quickReplies: [pack.precautionChip, ...tpl.quickReplies.slice(0, 2)],
      uiHints: [{ type: 'doctor_suggestions', payload: { specialty: symptomSpec, doctors: picked } }],
    };
  }

  // 12. Smalltalk / Identity / Capabilities
  if (
    /^(hi|hello|namaste|hey|good\s*(morning|afternoon|evening)|thanks|thank\s*you|ok|okay|help|who\s*are\s*you|what\s*can\s*you\s*do)/i.test(
      lower,
    ) ||
    /^(नमस्ते|नमस्कार|ನಮಸ್ತೆ|நமஸ்தே|வணக்கம்|నమస్తే|నమస్కారం|নমস্তে|নমস্কার|നമസ്തേ|നമസ്കാരം|નમસ્તે|ਨਮਸਤੇ|ਸਤ ਸ੍ਰੀ ਅਕਾਲ|آداب|السلام علیکم)/.test(
      msg,
    )
  ) {
    return {
      conversationId: ctx.conversationId,
      reply: tpl.smalltalk(firstName),
      intent: 'smalltalk',
      entities: {},
      quickReplies: tpl.quickReplies,
      uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
    };
  }

  // 13. Graceful Clarification for Unmatched / Out-of-Scope Queries (never force General Medicine)
  const outOfScopeReply = pack.clarification(
    firstName,
    ctx.hospitals.length,
    ctx.doctors.length,
  );

  return {
    conversationId: ctx.conversationId,
    reply: outOfScopeReply,
    intent: 'smalltalk',
    entities: { needsClarification: true },
    quickReplies: tpl.quickReplies,
    uiHints: [{ type: 'quick_replies', payload: tpl.quickReplies }],
  };
}
