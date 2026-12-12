import { describe, expect, it } from 'vitest';
import { CATALOG_DOCTORS, CATALOG_HOSPITALS } from '@/data/hospitalCatalog';
import {
  getLocalizedPrecautionBundle,
  getMultilingualSocialPack,
  SUPPORTED_LANGUAGES,
} from '@/data/multilingualSupport';
import { PRECAUTIONS_BY_SPECIALTY } from '@/data/precautionsCatalog';
import { generateGroundedAiraReply, type AiraResponderContext } from '@/services/airaResponder';

function makeContext(overrides: Partial<AiraResponderContext> = {}): AiraResponderContext {
  return {
    message: '',
    language: 'en',
    conversationId: 'conv-test-1',
    patientName: 'Priya Sharma',
    city: 'Bengaluru',
    hospitals: CATALOG_HOSPITALS,
    doctors: CATALOG_DOCTORS,
    appointments: [],
    journeys: [],
    billing: [],
    reports: [],
    ...overrides,
  };
}

describe('AIRA Grounded Responder', () => {
  it('answers specific hospital location, phone, and doctors working there', () => {
    const res = generateGroundedAiraReply(
      makeContext({ message: 'Where is Manipal Hospital Old Airport Road and its phone number?' }),
    );
    expect(res.intent).toBe('hospital_info');
    expect(res.reply).toContain('Manipal Hospital Old Airport Road');
    expect(res.reply).toContain('+91 80 2502 4444');
    expect(res.doctors?.length).toBeGreaterThan(0);
    expect(res.doctors?.every((d) => d.hospitalId === 'hosp-blr-manipal-oldairport')).toBe(true);
  });

  it('finds a specific doctor by name and gives exact hospital/slot details', () => {
    const res = generateGroundedAiraReply(makeContext({ message: 'Find Dr. Vikram Deshmukh' }));
    expect(res.intent).toBe('find_doctor');
    expect(res.reply).toContain('Dr. Vikram Deshmukh');
    expect(res.reply).toContain('Cardiology');
    expect(res.doctors?.[0]?.name).toBe('Dr. Vikram Deshmukh');
  });

  it('resolves medicine aliases like Dolo 650 and refuses dosage advice safely', () => {
    const infoRes = generateGroundedAiraReply(makeContext({ message: 'What is Dolo 650 used for?' }));
    expect(infoRes.intent).toBe('medicine_info');
    expect(infoRes.reply).toContain('Paracetamol');
    expect(infoRes.reply).toContain("Please follow your doctor's prescription.");

    const doseRes = generateGroundedAiraReply(
      makeContext({ message: 'How many mg of Paracetamol should I take?' }),
    );
    expect(doseRes.intent).toBe('medicine_info');
    expect(doseRes.reply).toMatch(/cannot advise on medicine dosages/i);
  });

  it('answers live appointments, journey stages, billing totals, and report refusals accurately', () => {
    const ctx = makeContext({
      appointments: [
        {
          id: 'appt-1',
          patientId: 'u1',
          patientName: 'Priya Sharma',
          doctorId: 'doc-card-1',
          doctorName: 'Dr. Vikram Deshmukh',
          specialty: 'Cardiology',
          hospitalId: 'hosp-blr-jayadeva',
          hospitalName: 'Sri Jayadeva Institute of Cardiovascular Sciences',
          slotId: '2026-12-12_1630',
          slotStart: '2026-12-12T11:00:00Z',
          slotEnd: '2026-12-12T11:30:00Z',
          slotLabel: 'Today 4:30 PM',
          status: 'confirmed',
          token: 'HM-412',
          createdAt: '2026-12-12T08:00:00Z',
          updatedAt: '2026-12-12T08:00:00Z',
        },
      ],
      journeys: [
        {
          id: 'j-1',
          patientId: 'u1',
          patientName: 'Priya Sharma',
          appointmentId: 'appt-1',
          doctorName: 'Dr. Vikram Deshmukh',
          specialty: 'Cardiology',
          hospitalName: 'Sri Jayadeva Institute of Cardiovascular Sciences',
          token: 'HM-412',
          stages: [
            { key: 'booked', title: 'Appointment booked', status: 'done', owner: 'AIRA' },
            { key: 'checkin', title: 'Checked in', status: 'active', owner: 'patient', eta: 'Tap I have arrived' },
          ],
          currentStage: 'Checked in',
          currentStageIndex: 1,
          status: 'active',
          createdAt: '2026-12-12T08:00:00Z',
          updatedAt: '2026-12-12T09:00:00Z',
        },
      ],
      billing: [
        {
          id: 'b-1',
          invoiceNumber: 'INV-9001',
          hospitalName: 'Sri Jayadeva Institute of Cardiovascular Sciences',
          items: [{ label: 'Cardiology Consultation', amount: 850 }],
          total: 850,
          insuranceStatus: 'Pre-approved (Demo)',
          status: 'unpaid',
        },
      ],
      reports: [
        {
          id: 'r-1',
          title: 'Complete Blood Count (CBC)',
          category: 'Lab',
          hospitalName: 'Sri Jayadeva Institute of Cardiovascular Sciences',
          status: 'ready',
          date: '2026-12-12',
        },
      ],
    });

    const apptRes = generateGroundedAiraReply({ ...ctx, message: 'When is my upcoming appointment?' });
    expect(apptRes.reply).toContain('Dr. Vikram Deshmukh');
    expect(apptRes.reply).toContain('HM-412');

    const journeyRes = generateGroundedAiraReply({ ...ctx, message: 'Where am I in my journey?' });
    expect(journeyRes.reply).toContain('Checked in');
    expect(journeyRes.reply).toContain('Stage 2/2');

    const billRes = generateGroundedAiraReply({ ...ctx, message: 'Show my billing details' });
    expect(billRes.reply).toContain('₹850');
    expect(billRes.reply).toContain('INV-9001');

    const labRes = generateGroundedAiraReply({
      ...ctx,
      message: 'What does my hemoglobin in my CBC report mean?',
    });
    expect(labRes.reply).toMatch(/cannot interpret clinical lab test values/i);
    expect(labRes.reply).toContain('Complete Blood Count (CBC)');
  });

  it('tracks multi-turn symptom context and refuses out-of-scope topics without misrouting to General Medicine', () => {
    const followUp = generateGroundedAiraReply(
      makeContext({
        message: 'For 3 days, moderate pain',
        recentTurns: [{ role: 'user', text: 'I have severe knee joint pain', intent: 'symptom_triage' }],
      }),
    );
    expect(followUp.intent).toBe('symptom_triage');
    expect(followUp.entities.specialty).toBe('Orthopaedics');
    expect(followUp.reply).toContain('This is guidance on which specialist to see, not a diagnosis.');

    const offTopic = generateGroundedAiraReply(makeContext({ message: 'What is the capital of France?' }));
    expect(offTopic.intent).toBe('smalltalk');
    expect(offTopic.entities.needsClarification).toBe(true);
    expect(offTopic.reply).not.toContain('General Medicine');
  });

  it('triggers red-flag emergency response and self-harm helpline safely', () => {
    const chestRes = generateGroundedAiraReply(
      makeContext({ message: 'I have severe chest pain and difficulty breathing' }),
    );
    expect(chestRes.intent).toBe('emergency');
    expect(chestRes.escalation?.isEmergency).toBe(true);
    expect(chestRes.reply).toContain('112');

    const harmRes = generateGroundedAiraReply(makeContext({ message: 'I feel suicidal' }));
    expect(harmRes.intent).toBe('emergency');
    expect(harmRes.escalation?.isSelfHarm).toBe(true);
    expect(harmRes.reply).toContain('14416');
  });

  it('answers localized Hindi queries accurately with non-diagnosis guidance', () => {
    const hiRes = generateGroundedAiraReply(
      makeContext({ message: 'मुझे दो दिन से बुखार है', language: 'hi' }),
    );
    expect(hiRes.intent).toBe('symptom_triage');
    expect(hiRes.reply).toContain('यह केवल विशेषज्ञ चुनने का मार्गदर्शन है');
    expect(hiRes.doctors?.length).toBe(3);

    const switchRes = generateGroundedAiraReply(
      makeContext({ message: 'Please speak in Kannada', language: 'en' }),
    );
    expect(switchRes.switchLanguage).toBe('kn');
    expect(switchRes.reply).toContain('ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ');

    const helloEn = generateGroundedAiraReply(makeContext({ message: 'Hello', language: 'en' }));
    expect(helloEn.reply).toContain('Welcome to the hospital');
  });

  it('responds warmly to gratitude, social check-ins, and resolves multi-turn pronoun follow-ups', () => {
    const thanksEn = generateGroundedAiraReply(makeContext({ message: 'thank you', language: 'en' }));
    expect(thanksEn.intent).toBe('smalltalk');
    expect(thanksEn.reply).toMatch(/no problem.*stay healthy/i);

    const thanksHi = generateGroundedAiraReply(makeContext({ message: 'धन्यवाद', language: 'hi' }));
    expect(thanksHi.reply).toContain('स्वस्थ रहें');

    const howAreYou = generateGroundedAiraReply(makeContext({ message: 'How are you doing?' }));
    expect(howAreYou.reply).toMatch(/doing wonderfully/i);

    const followUpHospitalDocs = generateGroundedAiraReply(
      makeContext({
        message: 'Which doctors work there?',
        recentTurns: [
          { role: 'user', text: 'Tell me about Manipal Hospital Old Airport Road' },
        ],
      }),
    );
    expect(followUpHospitalDocs.intent).toBe('hospital_info');
    expect(followUpHospitalDocs.reply).toContain('Manipal Hospital Old Airport Road');
    expect(followUpHospitalDocs.doctors?.length).toBeGreaterThan(0);

    const followUpMed = generateGroundedAiraReply(
      makeContext({
        message: 'What are its precautions?',
        recentTurns: [{ role: 'user', text: 'Tell me about Dolo 650' }],
      }),
    );
    expect(followUpMed.intent).toBe('medicine_info');
    expect(followUpMed.reply).toContain('Paracetamol');
  });

  it('gives 3-4 tailored problem precautions with supportive encouragement', () => {
    const kneePrecautions = generateGroundedAiraReply(
      makeContext({ message: 'What precautions should I take for knee pain?' }),
    );
    expect(kneePrecautions.intent).toBe('symptom_triage');
    expect(kneePrecautions.reply).toContain('1.');
    expect(kneePrecautions.reply).toContain('2.');
    expect(kneePrecautions.reply).toContain('3.');
    expect(kneePrecautions.reply).toContain('4.');
    expect(kneePrecautions.reply).toMatch(/Joint, Knee, Back & Muscle Care/i);

    const followUpPrecautions = generateGroundedAiraReply(
      makeContext({
        message: 'Precautions to take',
        recentTurns: [{ role: 'user', text: 'I have had fever for two days' }],
      }),
    );
    expect(followUpPrecautions.reply).toMatch(/Fever, Viral & General Care/i);
    expect(followUpPrecautions.reply).toContain('4.');

    const worriedRes = generateGroundedAiraReply(
      makeContext({ message: 'I feel scared and worried about my health' }),
    );
    expect(worriedRes.reply).toMatch(/you are not alone/i);

    const hiPrecautions = generateGroundedAiraReply(
      makeContext({ message: 'मुझे बुखार की सावधानियाँ बताएं', language: 'hi' }),
    );
    expect(hiPrecautions.reply).toContain('बुखार, वायरल और सामान्य देखभाल');
    expect(hiPrecautions.reply).toContain('4.');

    const hiWorried = generateGroundedAiraReply(
      makeContext({ message: 'मुझे बहुत चिंता हो रही है', language: 'hi' }),
    );
    expect(hiWorried.reply).toContain('आप अकेले नहीं हैं');

    const taThanks = generateGroundedAiraReply(
      makeContext({ message: 'நன்றி', language: 'ta' }),
    );
    expect(taThanks.reply).toContain('பரவாயில்லை');
  });

  it('provides full supportive conversational parity and 4-point precautions across all 11 languages', () => {
    const enPack = getMultilingualSocialPack('en');
    const specialties = Object.keys(PRECAUTIONS_BY_SPECIALTY);

    for (const lang of SUPPORTED_LANGUAGES) {
      const pack = getMultilingualSocialPack(lang);
      if (lang !== 'en') {
        expect(pack.thankYou('Priya')).not.toBe(enPack.thankYou('Priya'));
        expect(pack.checkIn('Priya')).not.toBe(enPack.checkIn('Priya'));
        expect(pack.reassurance('Priya')).not.toBe(enPack.reassurance('Priya'));
        expect(pack.clarification('Priya', 10, 34)).not.toBe(enPack.clarification('Priya', 10, 34));
        expect(pack.triageWarmth('Priya', 'Cardiology', 3, 'Bengaluru')).not.toBe(
          enPack.triageWarmth('Priya', 'Cardiology', 3, 'Bengaluru'),
        );
      }

      for (const spec of specialties) {
        const bundle = getLocalizedPrecautionBundle(lang, spec);
        expect(bundle.items).toHaveLength(4);
        if (lang !== 'en') {
          expect(bundle.label).not.toBe(PRECAUTIONS_BY_SPECIALTY[spec]?.label);
        }
      }
    }

    const localizedCases: Array<{
      lang: string;
      symptomMsg: string;
      precautionMsg: string;
      thanksMsg: string;
      checkInMsg: string;
      expectedSnippet: string;
    }> = [
      {
        lang: 'te',
        symptomMsg: 'నాకు రెండు రోజులుగా జ్వరం ఉంది',
        precautionMsg: 'జ్వరం కోసం జాగ్రత్తలు చెప్పండి',
        thanksMsg: 'ధన్యవాదాలు',
        checkInMsg: 'మీరు ఎలా ఉన్నారు?',
        expectedSnippet: 'జ్వరం',
      },
      {
        lang: 'ml',
        symptomMsg: 'എനിക്ക് രണ്ട് ദിവസമായി പനി ഉണ്ട്',
        precautionMsg: 'പനിക്കുള്ള മുൻകരുതലുകൾ പറയൂ',
        thanksMsg: 'നന്ദി',
        checkInMsg: 'സുഖമാണോ?',
        expectedSnippet: 'പനി',
      },
      {
        lang: 'kn',
        symptomMsg: 'ನನಗೆ ಎರಡು ದಿನದಿಂದ ಜ್ವರ ಇದೆ',
        precautionMsg: 'ಜ್ವರಕ್ಕೆ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು ತಿಳಿಸಿ',
        thanksMsg: 'ಧನ್ಯವಾದಗಳು',
        checkInMsg: 'ಹೇಗಿದ್ದೀರಿ?',
        expectedSnippet: 'ಜ್ವರ',
      },
      {
        lang: 'mr',
        symptomMsg: 'मला दोन दिवसांपासून ताप आहे',
        precautionMsg: 'तापासाठी काळजीचे उपाय सांगा',
        thanksMsg: 'धन्यवाद',
        checkInMsg: 'तुम्ही कसे आहात?',
        expectedSnippet: 'ताप',
      },
      {
        lang: 'bn',
        symptomMsg: 'আমার দুই দিন ধরে জ্বর আছে',
        precautionMsg: 'জ্বরের জন্য সতর্কতা বলুন',
        thanksMsg: 'ধন্যবাদ',
        checkInMsg: 'কেমন আছেন?',
        expectedSnippet: 'জ্বর',
      },
      {
        lang: 'gu',
        symptomMsg: 'મને બે દિવસથી તાવ છે',
        precautionMsg: 'તાવ માટે સાવચેતીઓ જણાવો',
        thanksMsg: 'આભાર',
        checkInMsg: 'કેમ છો?',
        expectedSnippet: 'તાવ',
      },
      {
        lang: 'pa',
        symptomMsg: 'ਮੈਨੂੰ ਦੋ ਦਿਨਾਂ ਤੋਂ ਬੁਖਾਰ ਹੈ',
        precautionMsg: 'ਬੁਖਾਰ ਲਈ ਸਾਵਧਾਨੀਆਂ ਦੱਸੋ',
        thanksMsg: 'ਧੰਨਵਾਦ',
        checkInMsg: 'ਕਿਵੇਂ ਹੋ?',
        expectedSnippet: 'ਬੁਖਾਰ',
      },
      {
        lang: 'ur',
        symptomMsg: 'مجھے دو دن سے بخار ہے',
        precautionMsg: 'بخار کے لیے احتیاطی تدابیر بتائیں',
        thanksMsg: 'شکریہ',
        checkInMsg: 'آپ کیسے ہیں؟',
        expectedSnippet: 'بخار',
      },
    ];

    for (const tc of localizedCases) {
      const sym = generateGroundedAiraReply(makeContext({ message: tc.symptomMsg, language: tc.lang }));
      expect(sym.intent).toBe('symptom_triage');
      expect(sym.doctors?.length).toBe(3);

      const prec = generateGroundedAiraReply(makeContext({ message: tc.precautionMsg, language: tc.lang }));
      expect(prec.intent).toBe('symptom_triage');
      expect(prec.reply).toContain('1.');
      expect(prec.reply).toContain('4.');
      expect(prec.reply).toContain(tc.expectedSnippet);

      const thk = generateGroundedAiraReply(makeContext({ message: tc.thanksMsg, language: tc.lang }));
      expect(thk.reply).not.toContain('No problem at all');

      const chk = generateGroundedAiraReply(makeContext({ message: tc.checkInMsg, language: tc.lang }));
      expect(chk.reply).not.toContain("I'm doing wonderfully");
    }
  });
});
