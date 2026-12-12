export const SUPPORTED_LANGUAGES = [
  'en',
  'hi',
  'kn',
  'ta',
  'te',
  'mr',
  'bn',
  'ml',
  'gu',
  'pa',
  'ur',
] as const;

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export interface MultilingualSocialPack {
  thankYou: (name: string) => string;
  checkIn: (name: string) => string;
  farewell: (name: string) => string;
  ack: (name: string) => string;
  compliment: (name: string) => string;
  reassurance: (name: string) => string;
  capabilities: (name: string, hospitalCount: number, doctorCount: number) => string;
  clarification: (name: string, hospitalCount: number, doctorCount: number) => string;
  goodMorning: (name: string) => string;
  goodAfternoon: (name: string) => string;
  goodEvening: (name: string) => string;
  triageWarmth: (name: string, specialty: string, count: number, city: string) => string;
  precautionsHeader: (name: string, label: string) => string;
  precautionsFooter: (count: number, specialty: string) => string;
  precautionChip: string;
  followDoctor: string;
  nonDiagnosis: string;
  addressLabel: string;
  phoneLabel: string;
  emergencyLabel: string;
  departmentsLabel: string;
  ratingLabel: string;
  purposeLabel: string;
  precautionsLabel: string;
  emergency24x7Text: string;
  opdHoursText: string;
  hospitalSingleFooter: (hospitalName: string) => string;
  doctorSingleIntro: (
    doctorName: string,
    specialty: string,
    hospitalName: string,
    expYears: number,
    langs: string,
    nextSlot: string,
  ) => string;
  emergencyHelpText: (name: string, hospitalCount: number) => string;
  dosageRefusalLead: (medName: string) => string;
  alarmGuide: (name: string) => string;
  rescheduleActive: (
    name: string,
    doctorName: string,
    specialty: string,
    hospitalName: string,
    slotLabel: string,
    token: string,
  ) => string;
  rescheduleEmpty: (name: string) => string;
  cancelActive: (
    name: string,
    doctorName: string,
    hospitalName: string,
    slotLabel: string,
    token: string,
  ) => string;
  cancelEmpty: (name: string) => string;
  comfortFever: string;
  comfortCough: string;
  comfortStomach: string;
  comfortHeadache: string;
  comfortJoint: string;
  comfortDefault: (specialty: string) => string;
  followUpDaysPrompt: string;
}

export const COMPLETE_MULTILINGUAL_PACKS: Record<SupportedLanguageCode, MultilingualSocialPack> = {
  en: {
    thankYou: (name) =>
      `No problem at all, ${name} — stay healthy, rest well, and stay hydrated! Anytime you need care, precautions, or a doctor visit, I'm right here beside you.`,
    checkIn: (name) =>
      `I'm doing wonderfully, ${name}, and I'm right here focused on caring for you! How are you feeling today? Share any symptoms, precautions you need, or any hospital help I can take off your shoulders.`,
    farewell: (name) =>
      `Take gentle care of yourself, ${name}! Remember to rest, stay hydrated, and take your medicines on time. Whenever you need me again, just say Namaste!`,
    ack: (name) =>
      `Glad that's clear, ${name}! You're doing great. Would you like tailored precautions, a specialist booking, or help with your Medicine Alarm next?`,
    compliment: (name) =>
      `That truly warms my circuits, ${name}! Caring for you calmly and accurately is what I'm here for. Let me know what would help you most next!`,
    reassurance: (name) =>
      `Take a slow, deep breath, ${name} — you are not alone, and it's completely okay to feel worried. Tell me gently what is troubling you, step by step, so I can guide you to caring doctors and safe precautions right away.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `Welcome to the hospital, ${name}! I'm your caring Hospital Receptionist. Here is everything I can help you with smoothly:\n• Listen warmly to your symptoms and recommend the right specialist (plus 3–4 tailored precautions)\n• Search ${hospitalCount} Bengaluru hospitals & ${doctorCount} doctors, message a doctor, or book a 30-min slot\n• Track your live 12-stage hospital journey, billing, reports, medicine info & daily Medicine Alarms.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `Welcome to the hospital, ${name} — I'm your Hospital Receptionist. I can help you with:\n• Finding the right specialist for symptoms (with 3–4 practical precautions) & booking 30-min slots\n• Searching ${hospitalCount} Bengaluru hospitals & ${doctorCount} doctors (or messaging any doctor directly)\n• Checking appointments, live 12-stage journey, bills, reports, or medicine info\n\nCould you share your health or hospital question, or choose an option below?`,
    goodMorning: (name) =>
      `Good morning, ${name}! I hope today brings you peace, strength, and good health. How can I look after you today?`,
    goodAfternoon: (name) =>
      `Good afternoon, ${name}! Take a moment for water and rest if you've had a busy day. How can I help with your health or hospital visit?`,
    goodEvening: (name) =>
      `Good evening, ${name}! I hope you're winding down comfortably. How can I care for you tonight — symptoms, precautions, or an appointment?`,
    triageWarmth: (name, specialty, count, city) =>
      `I hear you, ${name} — please take heart, checking this early is a thoughtful, caring step. Based on what you shared, consulting a ${specialty} specialist is safest. Below are ${count} caring doctors near ${city} you can book or message right away.`,
    precautionsHeader: (name, label) =>
      `Take gentle care, ${name}. Here are 4 practical precautions for ${label}:`,
    precautionsFooter: (count, specialty) =>
      `You are in safe hands — here are ${count} ${specialty} specialists you can book or message if symptoms continue.`,
    precautionChip: 'Precautions to take',
    followDoctor: "Please follow your doctor's prescription.",
    nonDiagnosis: 'This is guidance on which specialist to see, not a diagnosis.',
    addressLabel: 'Address',
    phoneLabel: 'Phone',
    emergencyLabel: 'Emergency',
    departmentsLabel: 'Departments',
    ratingLabel: 'Rating',
    purposeLabel: 'Purpose',
    precautionsLabel: 'Precautions',
    emergency24x7Text: '24x7 Emergency available',
    opdHoursText: 'OPD hours (Mon–Sat 9:00 AM – 7:00 PM)',
    hospitalSingleFooter: (hospitalName) =>
      `Below are specialists at ${hospitalName} — tap Select to book or Message to write directly:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `Here are the details for ${doctorName} (${specialty} at ${hospitalName}, ${expYears} yrs experience, speaks ${langs}, next slot ${nextSlot}). Tap Select to book or Message to write directly:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, in a medical emergency in India:\n• Call 112 (National Emergency) or 108 (Ambulance) immediately.\n• Call Tele-MANAS at 14416 for 24x7 mental health support.\nAll ${hospitalCount} listed partner hospitals operate 24x7 Emergency units.`,
    dosageRefusalLead: (medName) =>
      `I cannot advise on medicine dosages or substitutions. Here is general safety info for ${medName}:`,
    alarmGuide: (name) =>
      `${name}, open "Medicine Alarm" right above Settings in the left menu to add any medicine and daily time. WebPilot Health will alert you every day at that exact time.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, your confirmed booking is with ${doctorName} (${specialty}) at ${hospitalName} for ${slotLabel} (Token ${token}). Open Appointments to click Reschedule safely.`,
    rescheduleEmpty: (name) =>
      `${name}, you don't have an active appointment to reschedule right now. Would you like to book a new appointment?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, I found your booking with ${doctorName} at ${hospitalName} (${slotLabel}, Token ${token}). Open Appointments and click Cancel to free that slot.`,
    cancelEmpty: (name) => `${name}, you currently have no active confirmed appointments to cancel.`,
    comfortFever:
      'While arranging your visit, rest well, drink plenty of water or ORS, and wear light cotton clothes.',
    comfortCough:
      'Warm fluids, steam inhalation, and staying hydrated can keep your throat comfortable until your consultation.',
    comfortStomach:
      'Sip water or ORS in small amounts, stick to light bland meals, and avoid spicy or oily food until examined.',
    comfortHeadache:
      'Rest in a quiet, dimly lit room, stay hydrated, and stand up slowly if feeling dizzy.',
    comfortJoint:
      'Avoid heavy lifting or sudden twisting movements and give the painful joint gentle rest until checked.',
    comfortDefault: (specialty) =>
      `A ${specialty} consultation will help give you the safest evaluation and care plan.`,
    followUpDaysPrompt:
      'Whenever you are ready, please share how many days this has lasted or how mild or severe it feels.',
  },
  hi: {
    thankYou: (name) =>
      `आपका बहुत-बहुत स्वागत है, ${name}! कोई बात नहीं — आप स्वस्थ रहें, आराम करें और समय पर पानी पीते रहें। जब भी आपको डॉक्टर, सावधानियों या अस्पताल की मदद चाहिए, मैं हमेशा आपके साथ हूँ!`,
    checkIn: (name) =>
      `मैं बिल्कुल ठीक हूँ, ${name}, और आपकी सेवा के लिए पूरी तरह तैयार हूँ! आज आप कैसा महसूस कर रहे हैं? अपने लक्षण, जरूरी सावधानियाँ या अस्पताल से जुड़ा कोई भी सवाल बेझिझक पूछें।`,
    farewell: (name) =>
      `अपना पूरा ध्यान रखिएगा, ${name}! समय पर दवाइयाँ और पर्याप्त आराम ज़रूर लें। जब भी ज़रूरत हो, बस "नमस्ते" कहें — मैं यहीं हूँ!`,
    ack: (name) =>
      `बहुत अच्छा, ${name}! आप अपना बढ़िया ख्याल रख रहे हैं। क्या आप इससे जुड़ी 4 सावधानियाँ जानना चाहेंगे, डॉक्टर बुक करना चाहेंगे या दवा अलार्म सेट करना चाहेंगे?`,
    compliment: (name) =>
      `आपकी प्यारी बात सुनकर बहुत खुशी हुई, ${name}! शांत और सही देखभाल में मदद करना मेरा काम है। बताइए, आगे मैं आपकी किस तरह मदद करूँ?`,
    reassurance: (name) =>
      `चिंता बिल्कुल मत कीजिए, ${name} — आप अकेले नहीं हैं। एक गहरी साँस लें और धीरे-धीरे अपनी तकलीफ़ बताएं, मैं तुरंत सही डॉक्टर और सुरक्षित सावधानियाँ बताऊँगी।`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `अस्पताल में आपका स्वागत है, ${name}! मैं आपकी अस्पताल रिसेप्शनिस्ट हूँ। मैं इन कामों में आपकी मदद कर सकती हूँ:\n• लक्षण समझकर सही विशेषज्ञ और 3–4 व्यावहारिक सावधानियाँ बताना\n• ${hospitalCount} अस्पतालों व ${doctorCount} डॉक्टरों में से चुनना, संदेश भेजना और स्लॉट बुक करना\n• लाइव 12-चरणीय यात्रा, बिल, रिपोर्ट, दवा की जानकारी और दैनिक दवा अलार्म सेट करना।`,
    clarification: (name, hospitalCount, doctorCount) =>
      `अस्पताल में आपका स्वागत है, ${name} — मैं आपकी अस्पताल रिसेप्शनिस्ट हूँ। मैं इनमें मदद कर सकती हूँ:\n• लक्षणों के आधार पर सही विशेषज्ञ व 3–4 सावधानियाँ बताना और 30 मिनट का स्लॉट बुक करना\n• ${hospitalCount} बेंगलुरु अस्पतालों व ${doctorCount} डॉक्टरों की जानकारी देना या डॉक्टर को संदेश भेजना\n• अपॉइंटमेंट, लाइव यात्रा, बिल, रिपोर्ट या दवाओं की जानकारी देखना\n\nकृपया अपना स्वास्थ्य प्रश्न लिखें या नीचे दिया विकल्प चुनें।`,
    goodMorning: (name) =>
      `सुप्रभात ${name}! आशा है आज का दिन आपके लिए स्वास्थ्य और सुकून लेकर आए। बताइए, आज मैं आपकी क्या सहायता करूँ?`,
    goodAfternoon: (name) =>
      `नमस्कार ${name}! व्यस्त दिन में थोड़ा पानी पीना और आराम करना न भूलें। स्वास्थ्य या अस्पताल से जुड़ी क्या मदद चाहिए?`,
    goodEvening: (name) =>
      `शुभ संध्या ${name}! आशा है आप आराम से होंगे। शाम को लक्षण, सावधानियाँ या अपॉइंटमेंट में किस तरह मदद करूँ?`,
    triageWarmth: (name, specialty, count, city) =>
      `मैं आपकी बात समझ रही हूँ, ${name} — हिम्मत रखें, समय पर जाँच कराना बहुत अच्छा और समझदारी भरा कदम है। आपके लक्षणों के अनुसार ${specialty} विशेषज्ञ से सलाह लेना सबसे सुरक्षित रहेगा। नीचे ${city} के ${count} अनुभवी डॉक्टर हैं जिन्हें आप अभी बुक या संदेश भेज सकते हैं।`,
    precautionsHeader: (name, label) =>
      `अपना ख्याल रखें, ${name}। ${label} के लिए यहाँ 4 जरूरी सावधानियाँ हैं:`,
    precautionsFooter: (count, specialty) =>
      `आप सुरक्षित हाथों में हैं — समस्या बनी रहे तो नीचे दिए ${count} ${specialty} डॉक्टरों में से किसी से भी परामर्श बुक या संदेश करें।`,
    precautionChip: 'सावधानियाँ बताएं',
    followDoctor: 'कृपया अपने डॉक्टर के पर्चे का ही पालन करें।',
    nonDiagnosis: 'यह केवल विशेषज्ञ चुनने का मार्गदर्शन है, चिकित्सा निदान नहीं।',
    addressLabel: 'पता',
    phoneLabel: 'फ़ोन',
    emergencyLabel: 'आपातकाल',
    departmentsLabel: 'विभाग',
    ratingLabel: 'रेटिंग',
    purposeLabel: 'उपयोग',
    precautionsLabel: 'सावधानियाँ',
    emergency24x7Text: '24x7 आपातकालीन सेवा उपलब्ध',
    opdHoursText: 'OPD समय (सोम–शनि सुबह 9:00 – शाम 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `यहाँ ${hospitalName} के उपलब्ध विशेषज्ञ हैं — बुक करने के लिए Select या संदेश के लिए Message चुनें:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} की जानकारी: ${specialty}, ${hospitalName} (${expYears} वर्ष अनुभव, भाषाएँ: ${langs}, अगला स्लॉट: ${nextSlot})। बुक करने के लिए Select या लिखने के लिए Message दबाएं:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, भारत में किसी भी चिकित्सा आपातकाल में:\n• तुरंत 112 (राष्ट्रीय आपातकाल) या 108 (एम्बुलेंस) पर कॉल करें।\n• मानसिक स्वास्थ्य सहायता के लिए Tele-MANAS (14416) पर 24x7 कॉल करें।\nहमारे सभी ${hospitalCount} सहयोगी अस्पतालों में 24x7 इमरजेंसी उपलब्ध है।`,
    dosageRefusalLead: (medName) =>
      `मैं दवा की खुराक या बदलाव की सलाह नहीं दे सकती। ${medName} की सामान्य सुरक्षा जानकारी यहाँ है:`,
    alarmGuide: (name) =>
      `${name}, बाईं ओर Settings के ठीक ऊपर "Medicine Alarm" खोलकर दवा का नाम और रोज़ का समय सेव करें — हेल्थ मेट हर दिन ठीक समय पर अलार्म बजाएगा।`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, आपका कन्फ़र्म अपॉइंटमेंट ${doctorName} (${specialty}), ${hospitalName} के साथ ${slotLabel} (टोकन ${token}) को है। नया समय चुनने के लिए Appointments में Reschedule दबाएं।`,
    rescheduleEmpty: (name) =>
      `${name}, अभी रीशेड्यूल करने के लिए कोई सक्रिय अपॉइंटमेंट नहीं है। क्या आप नया अपॉइंटमेंट बुक करना चाहेंगे?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, टोकन ${token}) की बुकिंग मिली। रद्द करने के लिए Appointments खोलकर Cancel चुनें।`,
    cancelEmpty: (name) => `${name}, अभी रद्द करने के लिए कोई कन्फ़र्म अपॉइंटमेंट नहीं है।`,
    comfortFever:
      'डॉक्टर से मिलने तक पूरा आराम करें, पर्याप्त पानी या ORS पीते रहें और हल्के सूती कपड़े पहनें।',
    comfortCough:
      'गुनगुना पानी, भाप लेना और धूल-धुएँ से बचना आपके गले और साँस को आराम दे सकता है।',
    comfortStomach:
      'थोड़ा-थोड़ा पानी या ORS पिएँ, हल्का सादा भोजन लें और डॉक्टर को दिखाने तक मसालेदार भोजन से बचें।',
    comfortHeadache:
      'शांत, कम रोशनी वाले कमरे में आराम करें, पानी पिएँ और चक्कर आने पर धीरे से उठें।',
    comfortJoint:
      'भारी सामान न उठाएँ, झटके से न मुड़ें और जाँच तक दर्द वाले जोड़ को आराम दें।',
    comfortDefault: (specialty) =>
      `${specialty} विशेषज्ञ की सलाह से आपको सबसे सुरक्षित जाँच और देखभाल मिलेगी।`,
    followUpDaysPrompt:
      'जब आप सहज हों, तो बताएं कि यह समस्या कितने दिनों से है और कैसी महसूस हो रही है।',
  },
  kn: {
    thankYou: (name) =>
      `ತುಂಬಾ ಸಂತೋಷ, ${name}! ಪರವಾಗಿಲ್ಲ — ಆರೋಗ್ಯವಾಗಿರಿ, ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ ಮತ್ತು ನೀರು ಕುಡಿಯಿರಿ. ನಿಮಗೆ ಯಾವುದೇ ಸಹಾಯ ಬೇಕಾದಾಗ ನಾನು ಇಲ್ಲೇ ಇದ್ದೇನೆ!`,
    checkIn: (name) =>
      `ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ${name}! ನಿಮ್ಮ ಆರೋಗ್ಯದ ಕಾಳಜಿ ವಹಿಸಲು ಸದಾ ಸಿದ್ಧಳಿದ್ದೇನೆ. ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಅನಿಸುತ್ತಿದೆ? ನಿಮ್ಮ ಲಕ್ಷಣಗಳು ಅಥವಾ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ.`,
    farewell: (name) =>
      `ನಿಮ್ಮ ಆರೋಗ್ಯದ ಬಗ್ಗೆ ಚೆನ್ನಾಗಿ ಕಾಳಜಿ ವಹಿಸಿ, ${name}! ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ವಿಶ್ರಾಂತಿ ಮತ್ತು ನೀರು ತೆಗೆದುಕೊಳ್ಳಿ. ಮತ್ತೆ ಬೇಕಾದಾಗಲೆಲ್ಲಾ ಬನ್ನಿ!`,
    ack: (name) =>
      `ಸರಿ ${name}! ನೀವು ಬಹಳ ಚೆನ್ನಾಗಿ ಸಹಕರಿಸುತ್ತಿದ್ದೀರಿ. ಮುಂದೆ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು, ವೈದ್ಯರ ಬುಕಿಂಗ್ ಅಥವಾ ಔಷಧ ಅಲಾರಾಂ ಬೇಕೇ?`,
    compliment: (name) =>
      `ನಿಮ್ಮ ಪ್ರೀತಿಯ ಮಾತಿಗೆ ತುಂಬಾ ಧನ್ಯವಾದಗಳು, ${name}! ನಿಮ್ಮ ಆರೋಗ್ಯಕ್ಕೆ ಶಾಂತವಾಗಿ ಮತ್ತು ಸರಿಯಾಗಿ ಸಹಾಯ ಮಾಡುವುದು ನನ್ನ ಕರ್ತವ್ಯ.`,
    reassurance: (name) =>
      `ದಯವಿಟ್ಟು ಆತಂಕಪಡಬೇಡಿ, ${name} — ನೀವು ಒಬ್ಬರೇ ಅಲ್ಲ. ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ಹೇಳಿ; ತಕ್ಷಣ ಸರಿಯಾದ ವೈದ್ಯರು ಹಾಗೂ ಸುರಕ್ಷಿತ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳನ್ನು ತಿಳಿಸುತ್ತೇನೆ.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ, ${name}! ನಾನು ನಿಮ್ಮ ಆಸ್ಪತ್ರೆ ಸ್ವಾಗತಕಾರಿಣಿ. ನಾನು ನಿಮಗೆ ಇವುಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:\n• ಲಕ್ಷಣಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ತಜ್ಞ ವೈದ್ಯರು ಮತ್ತು 4 ಪ್ರಮುಖ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳನ್ನು ತಿಳಿಸುವುದು\n• ${hospitalCount} ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ${doctorCount} ವೈದ್ಯರಲ್ಲಿ ಹುಡುಕಿ ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡುವುದು ಅಥವಾ ಸಂದೇಶ ಕಳುಹಿಸುವುದು\n• ಲೈವ್ ಆಸ್ಪತ್ರೆ ಪ್ರಯಾಣ, ಬಿಲ್, ರಿಪೋರ್ಟ್, ಔಷಧ ಮಾಹಿತಿ ಮತ್ತು ದೈನಂದಿನ ಮೆಡಿಸಿನ್ ಅಲಾರಾಂ.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `ಆಸ್ಪತ್ರೆಗೆ ಸ್ವಾಗತ, ${name} — ನಾನು ನಿಮ್ಮ ಆಸ್ಪತ್ರೆ ಸ್ವಾಗತಕಾರಿಣಿ. ನಾನು ಇವುಗಳಲ್ಲಿ ನೆರವಾಗಬಲ್ಲೆ:\n• ಲಕ್ಷಣಗಳಿಗೆ ತಕ್ಕ ತಜ್ಞರು, 4 ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು ಮತ್ತು 30 ನಿಮಿಷದ ಸ್ಲಾಟ್ ಬುಕಿಂಗ್\n• ${hospitalCount} ಬೆಂಗಳೂರು ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ${doctorCount} ವೈದ್ಯರ ವಿವರಗಳು\n• ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್, ಲೈವ್ ಪ್ರಯಾಣ, ಬಿಲ್, ವರದಿಗಳು ಅಥವಾ ಔಷಧ ಮಾಹಿತಿ\n\nದಯವಿಟ್ಟು ನಿಮ್ಮ ಆರೋಗ್ಯದ ಪ್ರಶ್ನೆಯನ್ನು ತಿಳಿಸಿ ಅಥವಾ ಕೆಳಗಿನ ಆಯ್ಕೆಯನ್ನು ಒತ್ತಿ.`,
    goodMorning: (name) => `ಶುಭೋದಯ ${name}! ಇಂದಿನ ದಿನ ನಿಮಗೆ ಉತ್ತಮ ಆರೋಗ್ಯ ಮತ್ತು ಶಾಂತಿಯನ್ನು ತರಲಿ. ಇಂದು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?`,
    goodAfternoon: (name) => `ನಮಸ್ಕಾರ ${name}! ದಿನದ ಮಧ್ಯೆ ಸ್ವಲ್ಪ ನೀರು ಕುಡಿದು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ. ನಾನು ಇಂದು ಹೇಗೆ ನೆರವಾಗಲಿ?`,
    goodEvening: (name) => `ಶುಭ ಸಂಜೆ ${name}! ಇಂದು ಸಂಜೆ ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಆರೋಗ್ಯ ಅಥವಾ ಆಸ್ಪತ್ರೆ ಸಹಾಯ ಬೇಕು?`,
    triageWarmth: (name, specialty, count, city) =>
      `ನಿಮ್ಮ ಕಾಳಜಿಯನ್ನು ನಾನು ಅರ್ಥಮಾಡಿಕೊಂಡೆ, ${name} — ಧೈರ್ಯವಾಗಿರಿ, ಬೇಗನೆ ಪರೀಕ್ಷಿಸುವುದು ಬಹಳ ಒಳ್ಳೆಯ ನಿರ್ಧಾರ. ನೀವು ತಿಳಿಸಿದ ಲಕ್ಷಣಗಳಿಗೆ ${specialty} ತಜ್ಞರನ್ನು ಭೇಟಿಯಾಗುವುದು ಸುರಕ್ಷಿತ. ${city} ಸುತ್ತಮುತ್ತಲಿನ ${count} ಉತ್ತಮ ವೈದ್ಯರನ್ನು ಕೆಳಗೆ ನೀಡಲಾಗಿದೆ.`,
    precautionsHeader: (name, label) =>
      `ನಿಮ್ಮ ಆರೋಗ್ಯವನ್ನು ಜೋಪಾನವಾಗಿ ನೋಡಿಕೊಳ್ಳಿ, ${name}. ${label} ಗಾಗಿ 4 ಸುರಕ್ಷಿತ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು ಇಲ್ಲಿವೆ:`,
    precautionsFooter: (count, specialty) =>
      `ನೀವು ಸುರಕ್ಷಿತ ಕೈಯಲ್ಲಿದ್ದೀರಿ — ಲಕ್ಷಣಗಳು ಮುಂದುವರಿದರೆ ಕೆಳಗಿನ ${count} ${specialty} ತಜ್ಞರಲ್ಲಿ ಒಬ್ಬರನ್ನು ಬುಕ್ ಮಾಡಿ ಅಥವಾ ಸಂದೇಶ ಕಳುಹಿಸಿ.`,
    precautionChip: 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
    followDoctor: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವೈದ್ಯರ ಸಲಹೆಯನ್ನು ಅನುಸರಿಸಿ.',
    nonDiagnosis: 'ಇದು ಯಾವ ತಜ್ಞರನ್ನು ನೋಡಬೇಕು ಎಂಬ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ, ರೋಗನಿರ್ಣಯವಲ್ಲ.',
    addressLabel: 'ವಿಳಾಸ',
    phoneLabel: 'ಫೋನ್',
    emergencyLabel: 'ತುರ್ತು ಸೇವೆ',
    departmentsLabel: 'ವಿಭಾಗಗಳು',
    ratingLabel: 'ರೇಟಿಂಗ್',
    purposeLabel: 'ಉಪಯೋಗ',
    precautionsLabel: 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
    emergency24x7Text: '24x7 ತುರ್ತು ಸೇವೆ ಲಭ್ಯವಿದೆ',
    opdHoursText: 'OPD ಸಮಯ (ಸೋಮ–ಶನಿ ಬೆಳಿಗ್ಗೆ 9:00 – ಸಂಜೆ 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} ನಲ್ಲಿರುವ ತಜ್ಞ ವೈದ್ಯರು ಕೆಳಗಿದ್ದಾರೆ — ಬುಕ್ ಮಾಡಲು Select ಅಥವಾ ಸಂದೇಶ ಕಳುಹಿಸಲು Message ಒತ್ತಿ:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} ವಿವರಗಳು: ${specialty}, ${hospitalName} (${expYears} ವರ್ಷ ಅನುಭವ, ಭಾಷೆಗಳು: ${langs}, ಮುಂದಿನ ಸ್ಲಾಟ್: ${nextSlot}). Select ಅಥವಾ Message ಒತ್ತಿ:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, ಭಾರತದಲ್ಲಿ ಯಾವುದೇ ವೈದ್ಯಕೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ:\n• ತಕ್ಷಣ 112 (ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸೇವೆ) ಅಥವಾ 108 (ಆಂಬ್ಯುಲೆನ್ಸ್) ಗೆ ಕರೆ ಮಾಡಿ.\n• ಮಾನಸಿಕ ಆರೋಗ್ಯ ಸಹಾಯಕ್ಕಾಗಿ Tele-MANAS 14416 ಗೆ ಕರೆ ಮಾಡಿ.\nನಮ್ಮ ಎಲ್ಲಾ ${hospitalCount} ಪಾಲುದಾರ ಆಸ್ಪತ್ರೆಗಳಲ್ಲಿ 24x7 ತುರ್ತು ಸೇವೆ ಇದೆ.`,
    dosageRefusalLead: (medName) =>
      `ಔಷಧಿ ಪ್ರಮಾಣ ಅಥವಾ ಬದಲಾವಣೆ ಸಲಹೆ ನೀಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ${medName} ಬಗ್ಗೆ ಸಾಮಾನ್ಯ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ:`,
    alarmGuide: (name) =>
      `${name}, ಎಡ ಮೆನುವಿನಲ್ಲಿ Settings ಮೇಲಿರುವ "Medicine Alarm" ತೆರೆದು ಔಷಧ ಮತ್ತು ಸಮಯ ಸೇರಿಸಿ — ಪ್ರತಿದಿನ ಅದೇ ಸಮಯಕ್ಕೆ ಅಲಾರಾಂ ಬರುತ್ತದೆ.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, ನಿಮ್ಮ ಬುಕಿಂಗ್ ${doctorName} (${specialty}), ${hospitalName} ನಲ್ಲಿ ${slotLabel} (ಟೋಕನ್ ${token}) ಗೆ ಇದೆ. ಸಮಯ ಬದಲಾಯಿಸಲು Appointments ನಲ್ಲಿ Reschedule ಒತ್ತಿ.`,
    rescheduleEmpty: (name) => `${name}, ಬದಲಾಯಿಸಲು ಸಕ್ರಿಯ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಇಲ್ಲ. ಹೊಸದಾಗಿ ಬುಕ್ ಮಾಡಲು ಬಯಸುವಿರಾ?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, ಟೋಕನ್ ${token}) ಬುಕಿಂಗ್ ಇದೆ. ರದ್ದು ಮಾಡಲು Appointments ನಲ್ಲಿ Cancel ಒತ್ತಿ.`,
    cancelEmpty: (name) => `${name}, ಸದ್ಯಕ್ಕೆ ರದ್ದು ಮಾಡಲು ಯಾವುದೇ ಬುಕಿಂಗ್ ಇಲ್ಲ.`,
    comfortFever: 'ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗುವವರೆಗೆ ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ, ಸಾಕಷ್ಟು ನೀರು ಅಥವಾ ORS ಕುಡಿಯಿರಿ ಮತ್ತು ಹಗುರ ಬಟ್ಟೆ ಧರಿಸಿ.',
    comfortCough: 'ಬೆಚ್ಚಗಿನ ನೀರು, ಹಬೆ ತೆಗೆದುಕೊಳ್ಳುವುದು ಮತ್ತು ಧೂಳಿನಿಂದ ದೂರವಿರುವುದು ಗಂಟಲಿಗೆ ಹಿತವಾಗುತ್ತದೆ.',
    comfortStomach: 'ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ನೀರು ಅಥವಾ ORS ಕುಡಿಯಿರಿ, ಹಗುರ ಆಹಾರ ಸೇವಿಸಿ ಮತ್ತು ಖಾರವನ್ನು ತಪ್ಪಿಸಿ.',
    comfortHeadache: 'ಶಾಂತವಾದ, ಕಡಿಮೆ ಬೆಳಕಿನ ಕೋಣೆಯಲ್ಲಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ ಮತ್ತು ತಲೆಸುತ್ತು ಇದ್ದರೆ ನಿಧಾನವಾಗಿ ಎದ್ದೇಳಿ.',
    comfortJoint: 'ಭಾರ ಎತ್ತಬೇಡಿ ಮತ್ತು ನೋವಿರುವ ಕೀಲಿಗೆ ಸ್ವಲ್ಪ ವಿಶ್ರಾಂತಿ ನೀಡಿ.',
    comfortDefault: (specialty) => `${specialty} ತಜ್ಞರ ಭೇಟಿ ನಿಮಗೆ ಸುರಕ್ಷಿತ ಪರೀಕ್ಷೆ ಮತ್ತು ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ.`,
    followUpDaysPrompt: 'ನಿಮಗೆ ಸಾಧ್ಯವಾದಾಗ ಇದು ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ ಅಥವಾ ಎಷ್ಟು ತೀವ್ರವಾಗಿದೆ ಎಂದು ತಿಳಿಸಿ.',
  },
  ta: {
    thankYou: (name) =>
      `பரவாயில்லை, ${name}! நலமாக இருங்கள், போதிய ஓய்வு எடுத்து தண்ணீர் அருந்துங்கள். உங்களுக்கு எப்போது உதவி தேவைப்பட்டாலும் நான் உடனடியாக இங்கே இருக்கிறேன்!`,
    checkIn: (name) =>
      `நான் நலமாக இருக்கிறேன், ${name}, உங்கள் உடல்நலத்தில் அக்கறை கொள்ள எப்போதும் தயாராக உள்ளேன்! இன்று நீங்கள் எப்படி உணர்கிறீர்கள்? உங்கள் அறிகுறிகள் அல்லது முன்னெச்சரிக்கைகளைப் பகிருங்கள்.`,
    farewell: (name) =>
      `உங்கள் உடல்நலத்தைக் கவனமாகப் பார்த்துக்கொள்ளுங்கள், ${name}! நன்றாக ஓய்வு எடுத்து மருந்துகளை நேரத்திற்கு எடுத்துக்கொள்ளுங்கள். மீண்டும் பேசுவோம்!`,
    ack: (name) =>
      `நல்லது ${name}! அடுத்து தகுந்த முன்னெச்சரிக்கைகள், மருத்துவர் பதிவு அல்லது மருந்து அலாரம் அமைக்க உதவட்டுமா?`,
    compliment: (name) =>
      `உங்கள் அன்பான வார்த்தைகளுக்கு நன்றி, ${name}! உங்கள் ஆரோக்கியத்திற்கு அமைதியாகவும் சரியாகவும் உதவுவதே என் நோக்கம்.`,
    reassurance: (name) =>
      `கவலைப்படாதீர்கள் ${name} — நீங்கள் தனியாக இல்லை. ஆழமாக மூச்சு விட்டு உங்கள் சிரமத்தைப் பொறுமையாகச் சொல்லுங்கள்; சரியான மருத்துவரும் பாதுகாப்பான முன்னெச்சரிக்கைகளும் உடனே வழங்குகிறேன்.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `மருத்துவமனைக்கு வரவேற்கிறோம், ${name}! நான் உங்கள் மருத்துவமனை வரவேற்பாளர். நான் இவற்றில் உதவ முடியும்:\n• அறிகுறிகளைக் கேட்டு சரியான நிபுணரையும் 4 பாதுகாப்பு முன்னெச்சரிக்கைகளையும் வழங்குதல்\n• ${hospitalCount} மருத்துவமனைகள் & ${doctorCount} மருத்துவர்களில் தேடி நேரம் பதிவு செய்தல்\n• நேரலை 12-நிலை பயணம், பில், அறிக்கைகள், மருந்து தகவல் மற்றும் தினசரி மருந்து அலாரம்.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `மருத்துவமனைக்கு வரவேற்கிறோம், ${name} — நான் உங்கள் மருத்துவமனை வரவேற்பாளர். நான் உதவக்கூடியவை:\n• அறிகுறிகளுக்கு ஏற்ப சரியான மருத்துவ நிபுணர் & 4 முன்னெச்சரிக்கைகள்\n• ${hospitalCount} பெங்களூரு மருத்துவமனைகள் & ${doctorCount} மருத்துவர்கள் தகவல்\n• நேரம் பதிவு, பயணம், பில், அறிக்கைகள் மற்றும் மருந்து விவரம்\n\nதயவுசெய்து உங்கள் கேள்வியைப் பகிருங்கள் அல்லது கீழே உள்ள ஒன்றைத் தேர்ந்தெடுக்கவும்.`,
    goodMorning: (name) => `காலை வணக்கம் ${name}! இன்றைய நாள் உங்களுக்கு நலத்தையும் அமைதியையும் தரட்டும். இன்று நான் எப்படி உதவட்டும்?`,
    goodAfternoon: (name) => `மதிய வணக்கம் ${name}! தண்ணீர் அருந்தி சிறிது ஓய்வு எடுக்க மறக்காதீர்கள். இன்று என்ன உதவி வேண்டும்?`,
    goodEvening: (name) => `மாலை வணக்கம் ${name}! அறிகுறிகள், முன்னெச்சரிக்கைகள் அல்லது மருத்துவர் பதிவில் எவ்வாறு உதவலாம்?`,
    triageWarmth: (name, specialty, count, city) =>
      `உங்கள் நிலையைப் புரிந்துகொள்கிறேன், ${name} — தைரியமாக இருங்கள், நேரத்தோடு கவனிப்பது மிகவும் நல்ல முடிவு. நீங்கள் சொன்ன அறிகுறிகளுக்கு ${specialty} நிபுணரைச் சந்திப்பதே பாதுகாப்பானது. ${city} பகுதியில் உள்ள ${count} மருத்துவர்களைக் கீழே பார்க்கலாம்.`,
    precautionsHeader: (name, label) =>
      `உங்கள் நலத்தைக் கவனமாகப் பார்த்துக்கொள்ளுங்கள், ${name}. ${label} க்கான 4 முக்கிய முன்னெச்சரிக்கைகள்:`,
    precautionsFooter: (count, specialty) =>
      `நீங்கள் பாதுகாப்பான கைகளில் உள்ளீர்கள் — அறிகுறிகள் தொடர்ந்தால் கீழே உள்ள ${count} ${specialty} மருத்துவர்களில் ஒருவரைப் பதிவு செய்யவும் அல்லது செய்தி அனுப்பவும்.`,
    precautionChip: 'முன்னெச்சரிக்கைகள்',
    followDoctor: 'தயவுசெய்து மருத்துவரின் பரிந்துரையைப் பின்பற்றவும்.',
    nonDiagnosis: 'இது எந்த மருத்துவரைப் பார்க்க வேண்டும் என்பதற்கான வழிகாட்டுதல் மட்டுமே, நோயறிதல் அல்ல.',
    addressLabel: 'முகவரி',
    phoneLabel: 'தொலைபேசி',
    emergencyLabel: 'அவசர சிகிச்சை',
    departmentsLabel: 'துறைகள்',
    ratingLabel: 'மதிப்பீடு',
    purposeLabel: 'பயன்',
    precautionsLabel: 'முன்னெச்சரிக்கைகள்',
    emergency24x7Text: '24x7 அவசர சிகிச்சை வசதி உள்ளது',
    opdHoursText: 'OPD நேரம் (திங்கள்–சனி காலை 9:00 – மாலை 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} மருத்துவமனையில் உள்ள நிபுணர்கள் கீழே உள்ளனர் — பதிவு செய்ய Select அல்லது செய்தி அனுப்ப Message அழுத்தவும்:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} விவரம்: ${specialty}, ${hospitalName} (${expYears} ஆண்டு அனுபவம், மொழிகள்: ${langs}, அடுத்த நேரம்: ${nextSlot}). Select அல்லது Message தட்டவும்:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, இந்தியாவில் மருத்துவ அவசர நிலைகளில்:\n• உடனே 112 (தேசிய அவசர எண்) அல்லது 108 (ஆம்புலன்ஸ்) அழைக்கவும்.\n• மனநல உதவிக்கு Tele-MANAS 14416 அழைக்கவும்.\nநமது ${hospitalCount} மருத்துவமனைகளிலும் 24x7 அவசர சிகிச்சை உள்ளது.`,
    dosageRefusalLead: (medName) =>
      `மருந்து அளவு அல்லது மாற்று மருந்து குறித்து என்னால் ஆலோசனை வழங்க முடியாது. ${medName} பொது பாதுகாப்பு தகவல்கள்:`,
    alarmGuide: (name) =>
      `${name}, இடது மெனுவில் Settings-க்கு மேலே உள்ள "Medicine Alarm" திறந்து மருந்தும் நேரமும் சேமித்தால் தினமும் அலாரம் ஒலிக்கும்.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, உங்கள் பதிவு ${doctorName} (${specialty}), ${hospitalName}-ல் ${slotLabel} (டோக்கன் ${token}) நேரத்தில் உள்ளது. மாற்ற Appointments-ல் Reschedule அழுத்தவும்.`,
    rescheduleEmpty: (name) => `${name}, மாற்றக் கூடிய பதிவு தற்போது இல்லை. புதிய நேரம் பதிவு செய்யலாமா?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, டோக்கன் ${token}) பதிவு உள்ளது. ரத்து செய்ய Appointments-ல் Cancel அழுத்தவும்.`,
    cancelEmpty: (name) => `${name}, தற்போது ரத்து செய்ய உறுதிசெய்யப்பட்ட பதிவுகள் இல்லை.`,
    comfortFever: 'மருத்துவரைச் சந்திக்கும் வரை நன்றாக ஓய்வு எடுத்து, போதுமான தண்ணீர் அல்லது ORS அருந்தவும்.',
    comfortCough: 'வெதுவெதுப்பான நீர், ஆவி பிடித்தல் மற்றும் புகை-தூசியிலிருந்து விலகி இருப்பது தொண்டைக்கு இதமாக இருக்கும்.',
    comfortStomach: 'சிறிது சிறிதாக தண்ணீர் அல்லது ORS குடித்து, எளிதில் செரிக்கும் உணவு மட்டும் எடுத்துக்கொள்ளுங்கள்.',
    comfortHeadache: 'அமைதியான, குறைந்த வெளிச்சமுள்ள அறையில் ஓய்வு எடுத்து, மயக்கம் இருந்தால் மெதுவாக எழுந்திருங்கள்.',
    comfortJoint: 'பளு தூக்காமல் வலி உள்ள மூட்டுக்கு ஓய்வு கொடுங்கள்.',
    comfortDefault: (specialty) => `${specialty} நிபுணரின் ஆலோசனை உங்களுக்குப் பாதுகாப்பான தீர்வைத் தரும்.`,
    followUpDaysPrompt: 'முடிந்தால் இது எத்தனை நாட்களாக உள்ளது மற்றும் அதன் தீவிரம் எப்படி உள்ளது என்று சொல்லுங்கள்.',
  },
  te: {
    thankYou: (name) =>
      `ధన్యవాదాలు ${name}! పర్వాలేదు — ఆరోగ్యంగా ఉండండి, తగినంత విశ్రాంతి తీసుకోండి మరియు నీరు బాగా త్రాగండి. మీకు ఎప్పుడు సహాయం కావాలన్నా నేను ఇక్కడే ఉంటాను!`,
    checkIn: (name) =>
      `నేను చాలా బాగున్నాను ${name}, మీ ఆరోగ్య సంరక్షణకు పూర్తిగా సిద్ధంగా ఉన్నాను! ఈరోజు మీరు ఎలా ఫీల్ అవుతున్నారు? మీ లక్షణాలు, జాగ్రత్తలు లేదా ఆసుపత్రి సహాయం గురించి అడగండి.`,
    farewell: (name) =>
      `మీ ఆరోగ్యాన్ని జాగ్రత్తగా చూసుకోండి ${name}! సమయానికి విశ్రాంతి, నీరు మరియు మందులు తీసుకోండి. మళ్లీ ఎప్పుడైనా అవసరం ఉంటే నాతో మాట్లాడండి!`,
    ack: (name) =>
      `సరే ${name}! మీరు చాలా బాగా సహకరిస్తున్నారు. తదుపరి ఆ సమస్యకు 4 జాగ్రత్తలు, డాక్టర్ అపాయింట్‌మెంట్ లేదా మెడిసిన్ అలారం కావాలా?`,
    compliment: (name) =>
      `మీ ప్రేమపూర్వక మాటలకు హృదయపూర్వక ధన్యవాదాలు ${name}! మీకు ప్రశాంతంగా మరియు ఖచ్చితంగా సహాయం చేయడమే నా బాధ్యత.`,
    reassurance: (name) =>
      `కంగారు పడకండి ${name} — మీరు ఒంటరిగా లేరు. ప్రశాంతంగా ఊపిరి పీల్చుకుని మీ సమస్యను నెమ్మదిగా చెప్పండి; వెంటనే సరైన డాక్టర్ మరియు సురక్షిత జాగ్రత్తలు సూచిస్తాను.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `ఆసుపత్రికి స్వాగతం, ${name}! నేను మీ ఆసుపత్రి రిసెప్షనిస్ట్‌ను. నేను వీటిలో సహాయం చేయగలను:\n• మీ లక్షణాలను విని సరైన స్పెషలిస్ట్ మరియు 4 జాగ్రత్తలు చెప్పడం\n• ${hospitalCount} ఆసుపత్రులు & ${doctorCount} డాక్టర్లలో వెతికి స్లాట్ బుక్ చేయడం లేదా సందేశం పంపడం\n• లైవ్ 12-దశల జర్నీ, బిల్లులు, రిపోర్టులు, మందుల వివరాలు మరియు రోజువారీ మెడిసిన్ అలారం.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `ఆసుపత్రికి స్వాగతం, ${name} — నేను మీ ఆసుపత్రి రిసెప్షనిస్ట్‌ను. నేను వీటిలో సహాయపడగలను:\n• లక్షణాలకు తగిన డాక్టర్‌ను సూచించడం (4 జాగ్రత్తలతో) & 30 నిమిషాల స్లాట్ బుకింగ్\n• ${hospitalCount} బెంగళూరు ఆసుపత్రులు & ${doctorCount} డాక్టర్ల వివరాలు\n• అపాయింట్‌మెంట్లు, లైవ్ జర్నీ, బిల్లులు, రిపోర్టులు లేదా మందుల సమాచారం\n\nదయచేసి మీ ఆరోగ్య ప్రశ్న అడగండి లేదా క్రింది ఆప్షన్‌ను ఎంచుకోండి.`,
    goodMorning: (name) => `శుభోదయం ${name}! ఈ రోజు మీకు ఆరోగ్యం, బలం మరియు ప్రశాంతతనివ్వాలని కోరుకుంటున్నాను. ఈరోజు ఎలా సహాయం చేయగలను?`,
    goodAfternoon: (name) => `నమస్కారం ${name}! పని మధ్యలో కొంచెం నీరు త్రాగి విశ్రాంతి తీసుకోవడం మర్చిపోకండి. ఇప్పుడు మీకు ఏ సహాయం కావాలి?`,
    goodEvening: (name) => `శుభ సాయంత్రం ${name}! లక్షణాలు, జాగ్రత్తలు లేదా అపాయింట్‌మెంట్ కోసం నేను మీకు ఎలా సహాయం చేయగలను?`,
    triageWarmth: (name, specialty, count, city) =>
      `మీ బాధ నాకు అర్థమైంది ${name} — ధైర్యంగా ఉండండి, ముందే పరీక్షించుకోవడం చాలా మంచి నిర్ణయం. మీరు చెప్పిన లక్షణాలను బట్టి ${specialty} నిపుణుడిని కలవడం సురక్షితం. ${city} సమీపంలోని ${count} మంది మంచి డాక్టర్లు క్రింద ఉన్నారు.`,
    precautionsHeader: (name, label) =>
      `జాగ్రత్తగా ఉండండి ${name}. ${label} కోసం 4 ముఖ్యమైన జాగ్రత్తలు ఇవే:`,
    precautionsFooter: (count, specialty) =>
      `మీరు సురక్షిత చేతుల్లో ఉన్నారు — సమస్య కొనసాగితే క్రింది ${count} మంది ${specialty} డాక్టర్లలో ఒకరిని బుక్ చేసుకోండి లేదా సందేశం పంపండి.`,
    precautionChip: 'తీసుకోవాల్సిన జాగ్రత్తలు',
    followDoctor: 'దయచేసి మీ డాక్టర్ ప్రిస్క్రిప్షన్‌ను అనుసరించండి.',
    nonDiagnosis: 'ఇది ఏ నిపుణుడిని కలవాలో మార్గదర్శకత్వం మాత్రమే, వైద్య నిర్ధారణ కాదు.',
    addressLabel: 'చిరునామా',
    phoneLabel: 'ఫోన్',
    emergencyLabel: 'అత్యవసర సేవ',
    departmentsLabel: 'విభాగాలు',
    ratingLabel: 'రేటింగ్',
    purposeLabel: 'ఉపయోగం',
    precautionsLabel: 'జాగ్రత్తలు',
    emergency24x7Text: '24x7 అత్యవసర విభాగం అందుబాటులో ఉంది',
    opdHoursText: 'OPD సమయం (సోమ–శని ఉదయం 9:00 – రాత్రి 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} లోని నిపుణులైన డాక్టర్లు క్రింద ఉన్నారు — బుక్ చేయడానికి Select లేదా సందేశం పంపడానికి Message నొక్కండి:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} వివరాలు: ${specialty}, ${hospitalName} (${expYears} ఏళ్ల అనుభవం, భాషలు: ${langs}, తదుపరి స్లాట్: ${nextSlot}). Select లేదా Message నొక్కండి:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, భారతదేశంలో ఏదైనా వైద్య అత్యవసర పరిస్థితిలో:\n• వెంటనే 112 (జాతీయ అత్యవసరం) లేదా 108 (అంబులెన్స్) కి కాల్ చేయండి.\n• మానసిక ఆరోగ్య సహాయానికి Tele-MANAS 14416 కు కాల్ చేయండి.\nమా ${hospitalCount} భాగస్వామ్య ఆసుపత్రులలో 24x7 ఎమర్జెన్సీ అందుబాటులో ఉంది.`,
    dosageRefusalLead: (medName) =>
      `మందుల మోతాదు లేదా ప్రత్యామ్నాయాలపై సలహా ఇవ్వలేను. ${medName} గురించిన సాధారణ భద్రతా వివరాలు:`,
    alarmGuide: (name) =>
      `${name}, ఎడమ మెనూలో Settings పైన ఉన్న "Medicine Alarm" తెరిచి మందు మరియు సమయం సేవ్ చేస్తే రోజూ అదే సమయానికి అలారం వస్తుంది.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, మీ బుకింగ్ ${doctorName} (${specialty}), ${hospitalName} వద్ద ${slotLabel} (టోకెన్ ${token}) కి ఉంది. మార్చడానికి Appointments లో Reschedule నొక్కండి.`,
    rescheduleEmpty: (name) => `${name}, రీషెడ్యూల్ చేయడానికి యాక్టివ్ అపాయింట్‌మెంట్ లేదు. కొత్త అపాయింట్‌మెంట్ బుక్ చేయమంటారా?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, టోకెన్ ${token}) బుకింగ్ ఉంది. రద్దు చేయడానికి Appointments లో Cancel నొక్కండి.`,
    cancelEmpty: (name) => `${name}, ప్రస్తుతం రద్దు చేయడానికి కన్ఫర్మ్ అయిన అపాయింట్‌మెంట్లు లేవు.`,
    comfortFever: 'డాక్టర్‌ని కలిసే వరకు పూర్తి విశ్రాంతి తీసుకోండి, నీరు లేదా ORS బాగా త్రాగండి మరియు తేలికపాటి బట్టలు ధరించండి.',
    comfortCough: 'గోరువెచ్చని నీరు, ఆవిరి పట్టడం మరియు పొగ-దుమ్ముకు దూరంగా ఉండటం గొంతుకు హాయిగా ఉంటుంది.',
    comfortStomach: 'కొద్దికొద్దిగా నీరు లేదా ORS త్రాగండి, తేలికపాటి ఆహారం తీసుకోండి మరియు కారం-మసాలాకు దూరంగా ఉండండి.',
    comfortHeadache: 'నిశ్శబ్దంగా, తక్కువ వెలుతురు గదిలో విశ్రాంతి తీసుకోండి మరియు తలతిరుగుతుంటే నెమ్మదిగా లేవండి.',
    comfortJoint: 'బరువులు ఎత్తకండి మరియు నొప్పి ఉన్న కీలుకు ప్రశాంతంగా విశ్రాంతి ఇవ్వండి.',
    comfortDefault: (specialty) => `${specialty} నిపుణుడి సంప్రదింపు మీకు అత్యంత సురక్షితమైన మార్గనిర్దేశం ఇస్తుంది.`,
    followUpDaysPrompt: 'మీకు వీలైతే ఇది ఎన్ని రోజులుగా ఉందో మరియు ఎంత తీవ్రంగా ఉందో చెప్పండి.',
  },
  mr: {
    thankYou: (name) =>
      `तुमचे मनःपूर्वक स्वागत आहे, ${name}! काही हरकत नाही — निरोगी राहा, पुरेशी विश्रांती घ्या आणि पाणी पीत राहा. जेव्हा केव्हा वैद्यकीय किंवा रुग्णालयाची मदत हवी असेल, तेव्हा मी सदैव तुमच्या सोबत आहे!`,
    checkIn: (name) =>
      `मी अगदी छान आहे, ${name}, आणि तुमची काळजी घेण्यासाठी सज्ज आहे! आज तुम्हाला कसे वाटत आहे? तुमची लक्षणे, काळजीचे उपाय किंवा रुग्णालयाबाबत काहीही विचारा.`,
    farewell: (name) =>
      `तुमची स्वतःची नीट काळजी घ्या, ${name}! वेळेवर विश्रांती आणि औषधे घ्या. पुन्हा कधीही गरज वाटल्यास फक्त मला आवाज द्या!`,
    ack: (name) =>
      `छान, ${name}! पुढील मदतीसाठी तुम्हाला या त्रासाचे 4 काळजीचे उपाय, डॉक्टर बुकिंग किंवा औषध अलार्म सेट करायचा आहे का?`,
    compliment: (name) =>
      `तुमच्या गोड शब्दांबद्दल खूप धन्यवाद, ${name}! तुमची शांतपणे व अचूक मदत करणे हे माझे कर्तव्य आहे.`,
    reassurance: (name) =>
      `अजिबात काळजी करू नका, ${name} — तुम्ही एकटे नाही आहात. शांतपणे श्वास घ्या आणि तुमचा त्रास सांगा; मी लगेच योग्य डॉक्टर व सुरक्षित उपाय सुचवते.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `रुग्णालयात आपले स्वागत आहे, ${name}! मी तुमची रुग्णालयातील रिसेप्शनिस्ट आहे. मी तुम्हाला या गोष्टींमध्ये मदत करू शकते:\n• तुमची लक्षणे ऐकून योग्य तज्ज्ञ व 4 व्यावहारिक काळजीचे उपाय सुचवणे\n• ${hospitalCount} रुग्णालये आणि ${doctorCount} डॉक्टरांमधून निवडणे, संदेश पाठवणे व स्लॉट बुक करणे\n• लाईव्ह 12-टप्प्यांचा प्रवास, बिले, रिपोर्ट्स, औषधांची माहिती आणि रोजचा औषध अलार्म.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `रुग्णालयात आपले स्वागत आहे, ${name} — मी तुमची रुग्णालय रिसेप्शनिस्ट आहे. मी तुम्हाला यात मदत करू शकते:\n• लक्षणांनुसार योग्य डॉक्टर व 4 काळजीचे उपाय सांगणे आणि 30 मिनिटांचा स्लॉट बुक करणे\n• ${hospitalCount} बेंगळुरू रुग्णालये व ${doctorCount} डॉक्टरांची माहिती देणे\n• अपॉइंटमेंट, लाईव्ह प्रवास, बिले, रिपोर्ट्स किंवा औषधांची माहिती पाहणे\n\nकृपया तुमचा आरोग्याचा प्रश्न लिहा किंवा खालील पर्याय निवडा.`,
    goodMorning: (name) => `सुप्रभात ${name}! आजचा दिवस तुम्हाला उत्तम आरोग्य आणि शांती देवो. आज मी तुमची कशी मदत करू?`,
    goodAfternoon: (name) => `नमस्कार ${name}! धावपळीत थोडे पाणी प्या आणि विश्रांती घ्यायला विसरू नका. मी आता कशी मदत करू?`,
    goodEvening: (name) => `शुभ संध्या ${name}! लक्षणे, काळजीचे उपाय किंवा अपॉइंटमेंटसाठी मी कशी मदत करू शकते?`,
    triageWarmth: (name, specialty, count, city) =>
      `मी तुमची अडचण समजू शकते, ${name} — धीर धरा, वेळेत सल्ला घेणे खूप चांगले पाऊल आहे. तुमच्या लक्षणांनुसार ${specialty} तज्ज्ञांना दाखवणे सर्वात सुरक्षित ठरेल. खाली ${city} मधील ${count} अनुभवी डॉक्टर दिले आहेत.`,
    precautionsHeader: (name, label) =>
      `तुमची काळजी घ्या, ${name}. ${label} साठी 4 महत्त्वाचे काळजीचे उपाय खालीलप्रमाणे आहेत:`,
    precautionsFooter: (count, specialty) =>
      `तुम्ही सुरक्षित हातात आहात — त्रास कायम राहिल्यास खालील ${count} ${specialty} डॉक्टरांपैकी एकाशी भेट बुक करा किंवा संदेश पाठवा.`,
    precautionChip: 'काळजीचे उपाय',
    followDoctor: 'कृपया नेहमी डॉक्टरांच्या प्रिस्क्रिप्शननुसारच औषधे घ्या.',
    nonDiagnosis: 'हे फक्त योग्य तज्ज्ञ निवडण्यासाठी मार्गदर्शन आहे, वैद्यकीय निदान नाही.',
    addressLabel: 'पत्ता',
    phoneLabel: 'फोन',
    emergencyLabel: 'आपत्कालीन सेवा',
    departmentsLabel: 'विभाग',
    ratingLabel: 'रेटिंग',
    purposeLabel: 'उपयोग',
    precautionsLabel: 'काळजी',
    emergency24x7Text: '24x7 आपत्कालीन विभाग उपलब्ध',
    opdHoursText: 'OPD वेळ (सोम–शनि सकाळी 9:00 – संध्याकाळी 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} मधील तज्ज्ञ डॉक्टर खाली दिले आहेत — बुक करण्यासाठी Select किंवा लिहिण्यासाठी Message दाबा:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} माहिती: ${specialty}, ${hospitalName} (${expYears} वर्षे अनुभव, भाषा: ${langs}, पुढील स्लॉट: ${nextSlot}). Select किंवा Message निवडा:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, भारतातील कोणत्याही वैद्यकीय आपत्कालीन स्थितीत:\n• त्वरित 112 (राष्ट्रीय आपत्कालीन सेवा) किंवा 108 (रुग्णवाहिका) वर कॉल करा.\n• मानसिक आरोग्य मदतीसाठी Tele-MANAS 14416 वर संपर्क साधा.\nआमच्या सर्व ${hospitalCount} रुग्णालयांमध्ये 24x7 इमर्जन्सी उपलब्ध आहे.`,
    dosageRefusalLead: (medName) =>
      `मी औषधाचे प्रमाण किंवा पर्यायी औषधांचा सल्ला देऊ शकत नाही. ${medName} बाबत सामान्य सुरक्षितता माहिती:`,
    alarmGuide: (name) =>
      `${name}, डाव्या मेनूमध्ये Settings च्या वर "Medicine Alarm" उघडून औषध व रोजची वेळ जतन करा — दररोज ठीक वेळेत अलार्म वाजेल.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, तुमची खात्रीशीर भेट ${doctorName} (${specialty}), ${hospitalName} येथे ${slotLabel} (टोकन ${token}) ला आहे. वेळ बदलण्यासाठी Appointments मध्ये Reschedule क्लिक करा.`,
    rescheduleEmpty: (name) => `${name}, बदलण्यासाठी सध्या कोणतीही सक्रिय अपॉइंटमेंट नाही. नवीन अपॉइंटमेंट बुक करू का?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, टोकन ${token}) ची नोंद सापडली. रद्द करण्यासाठी Appointments मध्ये Cancel दाबा.`,
    cancelEmpty: (name) => `${name}, सध्या रद्द करण्यासाठी कोणतीही अपॉइंटमेंट नाही.`,
    comfortFever: 'डॉक्टरांना भेटेपर्यंत पुरेशी विश्रांती घ्या, पाणी किंवा ORS पीत राहा आणि हलके सुती कपडे घाला.',
    comfortCough: 'कोमट पाणी, वाफ घेणे आणि धूर-धुळीपासून दूर राहिल्याने घशाला आराम मिळेल.',
    comfortStomach: 'थोड्या-थोड्या वेळाने पाणी किंवा ORS प्या, हलके व साधे अन्न घ्या आणि मसालेदार पदार्थ टाळा.',
    comfortHeadache: 'शांत, कमी प्रकाशाच्या खोलीत आराम करा आणि चक्कर येत असल्यास हळू उठा.',
    comfortJoint: 'जड वजन उचलू नका आणि दुखऱ्या सांध्याला विश्रांती द्या.',
    comfortDefault: (specialty) => `${specialty} तज्ज्ञांचा सल्ला तुम्हाला सर्वात सुरक्षित तपासणी व मार्गदर्शन देईल.`,
    followUpDaysPrompt: 'तुम्ही सांगू शकाल का की हा त्रास किती दिवसांपासून आहे आणि किती सौम्य किंवा तीव्र आहे?',
  },
  bn: {
    thankYou: (name) =>
      `আপনাকে অনেক স্বাগতম, ${name}! কোনো ব্যাপার না — সুস্থ থাকুন, পর্যাপ্ত বিশ্রাম নিন এবং জল পান করুন। যখনই কোনো ডাক্তার, সতর্কতা বা হাসপাতালের সাহায্য প্রয়োজন হবে, আমি পাশে আছি!`,
    checkIn: (name) =>
      `আমি খুব ভালো আছি, ${name}, এবং আপনার স্বাস্থ্যের যত্নে সম্পূর্ণ মনোযোগী! আজ আপনার কেমন লাগছে? আপনার উপসর্গ, সতর্কতা বা হাসপাতালের কোনো প্রশ্ন নির্দ্বিধায় বলুন।`,
    farewell: (name) =>
      `নিজের যত্ন নেবেন, ${name}! সময়মতো বিশ্রাম ও ওষুধ নিতে ভুলবেন না। আবার দরকার হলেই আমাকে ডাকবেন!`,
    ack: (name) =>
      `খুব ভালো, ${name}! এরপর আপনি কি ৪টি সতর্কতা জানতে চান, ডাক্তার বুক করতে চান, নাকি মেডিসিন অ্যালার্ম সেট করতে চান?`,
    compliment: (name) =>
      `আপনার সুন্দর কথার জন্য অনেক ধন্যবাদ, ${name}! শান্তভাবে ও সঠিকভাবে আপনার পাশে থাকতে পারাটাই আমার আনন্দ।`,
    reassurance: (name) =>
      `একদম চিন্তা করবেন না, ${name} — আপনি একা নন। ধীরে একটি শ্বাস নিন এবং আপনার কষ্টের কথা বলুন; আমি এখুনি সঠিক ডাক্তার ও নিরাপদ সতর্কতা জানিয়ে দিচ্ছি।`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `হাসপাতালে আপনাকে স্বাগতম, ${name}! আমি আপনার হাসপাতালের রিসেপশনিস্ট। আমি এগুলোতে সাহায্য করতে পারি:\n• আপনার উপসর্গ শুনে সঠিক বিশেষজ্ঞ ও ৪টি কার্যকরী সতর্কতা জানানো\n• ${hospitalCount}টি হাসপাতাল ও ${doctorCount}জন ডাক্তারের মধ্যে খোঁজা, মেসেজ পাঠানো এবং স্লট বুক করা\n• লাইভ ১২-ধাপের জার্নি, বিল, রিপোর্ট, ওষুধের তথ্য এবং দৈনিক মেডিসিন অ্যালার্ম।`,
    clarification: (name, hospitalCount, doctorCount) =>
      `হাসপাতালে আপনাকে স্বাগতম, ${name} — আমি আপনার হাসপাতালের রিসেপশনিস্ট। আমি সাহায্য করতে পারি:\n• উপসর্গ অনুযায়ী সঠিক ডাক্তার ও ৪টি সতর্কতা দেওয়া এবং ৩০ মিনিটের স্লট বুক করা\n• ${hospitalCount}টি বেঙ্গালুরু হাসপাতাল ও ${doctorCount}জন ডাক্তারের তথ্য দেওয়া\n• অ্যাপয়েন্টমেন্ট, লাইভ জার্নি, বিল, রিপোর্ট বা ওষুধের তথ্য দেখা\n\nঅনুগ্রহ করে আপনার স্বাস্থ্য সংক্রান্ত প্রশ্ন লিখুন বা নিচের অপশন বেছে নিন।`,
    goodMorning: (name) => `সুপ্রভাত ${name}! আজকের দিনটি আপনার জন্য সুস্বাস্থ্য ও প্রশান্তি বয়ে আনুক। আজ কীভাবে সাহায্য করতে পারি?`,
    goodAfternoon: (name) => `নমস্কার ${name}! কাজের ফাঁকে একটু জল পান ও বিশ্রাম নিতে ভুলবেন না। এখন আপনার কী সাহায্য প্রয়োজন?`,
    goodEvening: (name) => `শুভ সন্ধ্যা ${name}! উপসর্গ, সতর্কতা বা অ্যাপয়েন্টমেন্টের ব্যাপারে কীভাবে সাহায্য করতে পারি?`,
    triageWarmth: (name, specialty, count, city) =>
      `আমি আপনার কথা বুঝতে পারছি, ${name} — সাহস রাখুন, আগেই পরীক্ষা করানো খুবই বুদ্ধিমানের কাজ। আপনার উপসর্গ অনুযায়ী ${specialty} বিশেষজ্ঞ দেখানো সবচেয়ে নিরাপদ। নিচে ${city}-এর ${count}জন অভিজ্ঞ ডাক্তার রয়েছেন।`,
    precautionsHeader: (name, label) =>
      `নিজের যত্ন নিন, ${name}। ${label}-এর জন্য ৪টি প্রয়োজনীয় সতর্কতা নিচে দেওয়া হলো:`,
    precautionsFooter: (count, specialty) =>
      `আপনি নিরাপদ হাতে আছেন — সমস্যা থাকলে নিচের ${count}জন ${specialty} ডাক্তারের একজনকে বুক করুন বা মেসেজ পাঠান।`,
    precautionChip: 'সতর্কতা জানুন',
    followDoctor: 'অনুগ্রহ করে আপনার ডাক্তারের প্রেসক্রিপশন অনুসরণ করুন।',
    nonDiagnosis: 'এটি কেবল সঠিক বিশেষজ্ঞ বেছে নেওয়ার নির্দেশনা, কোনো চিকিৎসা নির্ণয় নয়।',
    addressLabel: 'ঠিকানা',
    phoneLabel: 'ফোন',
    emergencyLabel: 'জরুরি সেবা',
    departmentsLabel: 'বিভাগসমূহ',
    ratingLabel: 'রেটিং',
    purposeLabel: 'কাজ',
    precautionsLabel: 'সতর্কতা',
    emergency24x7Text: '২৪x৭ জরুরি বিভাগ চালু আছে',
    opdHoursText: 'OPD সময় (সোম–শনি সকাল ৯:০০ – সন্ধ্যা ৭:০০)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName}-এর বিশেষজ্ঞ ডাক্তাররা নিচে আছেন — বুক করতে Select বা মেসেজ করতে Message চাপুন:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName}-এর তথ্য: ${specialty}, ${hospitalName} (${expYears} বছর অভিজ্ঞতা, ভাষা: ${langs}, পরবর্তী স্লট: ${nextSlot})। Select বা Message ট্যাপ করুন:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, ভারতে যেকোনো মেডিকেল জরুরি অবস্থায়:\n• অবিলম্বে 112 (জাতীয় জরুরি নম্বর) বা 108 (অ্যাম্বুলেন্স)-এ কল করুন।\n• মানসিক স্বাস্থ্য সহায়তার জন্য Tele-MANAS 14416-এ কল করুন।\nআমাদের সব ${hospitalCount}টি সহযোগী হাসপাতালে ২৪x৭ জরুরি বিভাগ আছে।`,
    dosageRefusalLead: (medName) =>
      `আমি ওষুধের ডোজ বা বিকল্প ওষুধের পরামর্শ দিতে পারি না। ${medName}-এর সাধারণ সুরক্ষা তথ্য:`,
    alarmGuide: (name) =>
      `${name}, বাম দিকের মেনুতে Settings-এর ঠিক ওপরে "Medicine Alarm" খুলে ওষুধ ও সময় সেভ করলে প্রতিদিন সঠিক সময়ে অ্যালার্ম বাজবে।`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, আপনার কনফার্ম বুকিং রয়েছে ${doctorName} (${specialty}), ${hospitalName}-এ ${slotLabel} (টোকেন ${token})। সময় বদলাতে Appointments-এ গিয়ে Reschedule ক্লিক করুন।`,
    rescheduleEmpty: (name) => `${name}, পরিবর্তন করার মতো কোনো সক্রিয় অ্যাপয়েন্টমেন্ট নেই। নতুন বুকিং করতে চান কি?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, টোকেন ${token})-এর বুকিং পাওয়া গেছে। বাতিল করতে Appointments-এ Cancel চাপুন।`,
    cancelEmpty: (name) => `${name}, এই মুহূর্তে বাতিল করার মতো কোনো কনফার্ম অ্যাপয়েন্টমেন্ট নেই।`,
    comfortFever: 'ডাক্তার দেখানো পর্যন্ত পর্যাপ্ত বিশ্রাম নিন, জল বা ORS পান করুন এবং হালকা সুতির পোশাক পরুন।',
    comfortCough: 'হালকা গরম জল, ভাপ নেওয়া এবং ধুলো-ধোঁয়া এড়িয়ে চলা গলা ও শ্বাসে আরাম দেবে।',
    comfortStomach: 'অল্প অল্প করে জল বা ORS পান করুন, হালকা সহজপাচ্য খাবার খান এবং মশলাদার খাবার এড়িয়ে চলুন।',
    comfortHeadache: 'শান্ত, কম আলোর ঘরে বিশ্রাম নিন এবং মাথা ঘুরলে ধীরে ধীরে উঠুন।',
    comfortJoint: 'ভারী জিনিস তুলবেন না এবং ব্যথাযুক্ত জয়েন্টকে আরাম দিন।',
    comfortDefault: (specialty) => `${specialty} বিশেষজ্ঞের পরামর্শ আপনাকে সবচেয়ে নিরাপদ মূল্যায়ন দেবে।`,
    followUpDaysPrompt: 'আপনি চাইলে জানাতে পারেন এই সমস্যা কত দিন ধরে হচ্ছে এবং কতটা তীব্র মনে হচ্ছে।',
  },
  ml: {
    thankYou: (name) =>
      `സന്തോഷം ${name}! ഒരു ബുദ്ധിമുട്ടുമില്ല — ആരോഗ്യത്തോടെയിരിക്കൂ, നന്നായി വിശ്രമിക്കൂ, വെള്ളം കുടിക്കൂ. എപ്പോൾ സഹായം വേണമെങ്കിലും ഞാൻ ഇവിടെത്തന്നെ ഉണ്ട്!`,
    checkIn: (name) =>
      `ഞാൻ വളരെ നന്നായിരിക്കുന്നു ${name}, നിങ്ങളെ സഹായിക്കാൻ എപ്പോഴും തയ്യാറാണ്! ഇന്ന് നിങ്ങൾക്ക് എങ്ങനെ തോന്നുന്നു? നിങ്ങളുടെ ലക്ഷണങ്ങളോ മുൻകരുതലുകളോ ആശുപത്രി കാര്യങ്ങളോ ചോദിക്കാം.`,
    farewell: (name) =>
      `സ്വന്തം ആരോഗ്യം ശ്രദ്ധിക്കണേ ${name}! കൃത്യമായി വിശ്രമവും മരുന്നുകളും എടുക്കുക. വീണ്ടും ആവശ്യം വരുമ്പോൾ വിളിക്കൂ!`,
    ack: (name) =>
      `നന്നായി ${name}! അടുത്തതായി 4 മുൻകരുതലുകൾ, ഡോക്ടർ ബുക്കിംഗ്, അല്ലെങ്കിൽ മെഡിസിൻ അലാം എന്നിവയിൽ സഹായിക്കട്ടേ?`,
    compliment: (name) =>
      `നിങ്ങളുടെ സ്നേഹനിർഭരമായ വാക്കുകൾക്ക് നന്ദി ${name}! ശാന്തമായും കൃത്യമായും നിങ്ങളെ സഹായിക്കാൻ കഴിയുന്നത് വലിയ സന്തോഷമാണ്.`,
    reassurance: (name) =>
      `ഒട്ടും പേടിക്കേണ്ട ${name} — നിങ്ങൾ ഒറ്റയ്ക്കല്ല. പതിയെ ദീർഘശ്വാസമെടുത്ത് നിങ്ങളുടെ ബുദ്ധിമുട്ട് പറയൂ; ഉടൻ ശരിയായ ഡോക്ടറെയും സുരക്ഷിത മുൻകരുതലുകളും നിർദ്ദേശിക്കാം.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `ആശുപത്രിയിലേക്ക് സ്വാഗതം, ${name}! ഞാൻ നിങ്ങളുടെ ആശുപത്രി റിസപ്ഷനിസ്റ്റാണ്. ഞാൻ സഹായിക്കുന്ന കാര്യങ്ങൾ:\n• ലക്ഷണങ്ങൾ കേട്ട് ശരിയായ സ്പെഷ്യലിസ്റ്റിനെയും 4 മുൻകരുതലുകളും നിർദ്ദേശിക്കൽ\n• ${hospitalCount} ആശുപത്രികളിലും ${doctorCount} ഡോക്ടർമാരിലും തിരയൽ, സന്ദേശം അയക്കൽ, സ്ലോട്ട് ബുക്കിംഗ്\n• തത്സമയ 12-ഘട്ട യാത്ര, ബില്ലുകൾ, റിപ്പോർട്ടുകൾ, മരുന്ന് വിവരങ്ങൾ, ദിവസേനയുള്ള മെഡിസിൻ അലാം.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `ആശുപത്രിയിലേക്ക് സ്വാഗതം, ${name} — ഞാൻ നിങ്ങളുടെ ആശുപത്രി റിസപ്ഷനിസ്റ്റാണ്. എനിക്ക് ഇവയിൽ സഹായിക്കാം:\n• ലക്ഷണങ്ങൾക്ക് അനുയോജ്യമായ ഡോക്ടറെയും 4 മുൻകരുതലുകളും നിർദ്ദേശിച്ച് 30 മിനിറ്റ് സ്ലോട്ട് ബുക്ക് ചെയ്യൽ\n• ${hospitalCount} ബെംഗളൂരു ആശുപത്രികളുടെയും ${doctorCount} ഡോക്ടർമാരുടെയും വിവരങ്ങൾ\n• അപ്പോയിന്റ്‌മെന്റ്, യാത്ര, ബിൽ, റിപ്പോർട്ട് അല്ലെങ്കിൽ മരുന്ന് വിവരങ്ങൾ\n\nദയവായി നിങ്ങളുടെ ആരോഗ്യ ചോദ്യം ചോദിക്കൂ അല്ലെങ്കിൽ താഴെ ഒന്ന് തിരഞ്ഞെടുക്കൂ.`,
    goodMorning: (name) => `സുപ്രഭാതം ${name}! ഇന്നത്തെ ദിവസം നിങ്ങൾക്ക് ആരോഗ്യവും സമാധാനവും നൽകട്ടെ. ഇന്ന് എങ്ങനെ സഹായിക്കാം?`,
    goodAfternoon: (name) => `നമസ്കാരം ${name}! തിരക്കിനിടയിൽ അല്പം വെള്ളം കുടിക്കാനും വിശ്രമിക്കാനും മറക്കരുത്. എന്ത് സഹായമാണ് വേണ്ടത്?`,
    goodEvening: (name) => `ശുഭസന്ധ്യ ${name}! ലക്ഷണങ്ങൾ, മുൻകരുതലുകൾ അല്ലെങ്കിൽ അപ്പോയിന്റ്‌മെന്റ് കാര്യങ്ങളിൽ എങ്ങനെ സഹായിക്കാം?`,
    triageWarmth: (name, specialty, count, city) =>
      `നിങ്ങളുടെ അവസ്ഥ ഞാൻ മനസ്സിലാക്കുന്നു ${name} — ധൈര്യമായിരിക്കൂ, നേരത്തെ പരിശോധിക്കുന്നത് വളരെ നല്ല തീരുമാനമാണ്. നിങ്ങൾ പറഞ്ഞ ലക്ഷണങ്ങൾക്ക് ${specialty} ഡോക്ടറെ കാണുന്നതാണ് സുരക്ഷിതം. ${city} ലെ ${count} ഡോക്ടർമാർ താഴെ ഉണ്ട്.`,
    precautionsHeader: (name, label) =>
      `ശ്രദ്ധിക്കുക ${name}. ${label}-നുള്ള 4 പ്രധാന മുൻകരുതലുകൾ താഴെ നൽകുന്നു:`,
    precautionsFooter: (count, specialty) =>
      `നിങ്ങൾ സുരക്ഷിത കൈകളിലാണ് — ലക്ഷണങ്ങൾ തുടരുകയാണെങ്കിൽ താഴെ കാണുന്ന ${count} ${specialty} ഡോക്ടർമാരിൽ ഒരാളെ ബുക്ക് ചെയ്യുകയോ സന്ദേശം അയക്കുകയോ ചെയ്യുക.`,
    precautionChip: 'മുൻകരുതലുകൾ',
    followDoctor: 'ദയവായി ഡോക്ടറുടെ നിർദ്ദേശം മാത്രം പാലിക്കുക.',
    nonDiagnosis: 'ഇത് ശരിയായ ഡോക്ടറെ തിരഞ്ഞെടുക്കാനുള്ള മാർഗ്ഗനിർദ്ദേശം മാത്രമാണ്, രോഗനിർണയമല്ല.',
    addressLabel: 'വിലാസം',
    phoneLabel: 'ഫോൺ',
    emergencyLabel: 'അത്യാഹിത വിഭാഗം',
    departmentsLabel: 'വിഭാഗങ്ങൾ',
    ratingLabel: 'റേറ്റിംഗ്',
    purposeLabel: 'ഉപയോഗം',
    precautionsLabel: 'മുൻകരുതലുകൾ',
    emergency24x7Text: '24x7 അത്യാഹിത സേവനം ലഭ്യമാണ്',
    opdHoursText: 'OPD സമയം (തിങ്കൾ–ശനി രാവിലെ 9:00 – വൈകിട്ട് 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName}-ലെ ഡോക്ടർമാർ താഴെ ഉണ്ട് — ബുക്ക് ചെയ്യാൻ Select അല്ലെങ്കിൽ സന്ദേശത്തിന് Message അമർത്തുക:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} വിവരങ്ങൾ: ${specialty}, ${hospitalName} (${expYears} വർഷം പരിചയം, ഭാഷകൾ: ${langs}, അടുത്ത സ്ലോട്ട്: ${nextSlot}). Select അല്ലെങ്കിൽ Message ടാപ്പ് ചെയ്യുക:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, ഇന്ത്യയിൽ അടിയന്തര വൈദ്യസഹായത്തിനായി:\n• ഉടൻ 112 (ദേശീയ എമർജൻസി) അല്ലെങ്കിൽ 108 (ആംബുലൻസ്) വിളിക്കുക.\n• മാനസികാരോഗ്യ സഹായത്തിന് Tele-MANAS 14416 വിളിക്കുക.\nഞങ്ങളുടെ എല്ലാ ${hospitalCount} ആശുപത്രികളിലും 24x7 എമർജൻസി ഉണ്ട്.`,
    dosageRefusalLead: (medName) =>
      `മരുന്നിന്റെ അളവോ പകരമുള്ള മരുന്നുകളോ നിർദ്ദേശിക്കാൻ എനിക്ക് കഴിയില്ല. ${medName}-ന്റെ പൊതു സുരക്ഷാ വിവരങ്ങൾ:`,
    alarmGuide: (name) =>
      `${name}, ഇടത് മെനുവിൽ Settings-ന് മുകളിലുള്ള "Medicine Alarm" തുറന്ന് മരുന്നും സമയവും സേവ് ചെയ്താൽ ദിവസവും കൃത്യസമയത്ത് അലാം ലഭിക്കും.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, നിങ്ങളുടെ ബുക്കിംഗ് ${doctorName} (${specialty}), ${hospitalName}-ൽ ${slotLabel} (ടോക്കൺ ${token}) ആണ്. സമയം മാറ്റാൻ Appointments-ൽ Reschedule അമർത്തുക.`,
    rescheduleEmpty: (name) => `${name}, മാറ്റുന്നതിന് നിലവിൽ അപ്പോയിന്റ്‌മെന്റ് ഒന്നുമില്ല. പുതിയത് ബുക്ക് ചെയ്യണോ?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, ടോക്കൺ ${token}) ബുക്കിംഗ് ഉണ്ട്. റദ്ദാക്കാൻ Appointments-ൽ Cancel അമർത്തുക.`,
    cancelEmpty: (name) => `${name}, നിലവിൽ റദ്ദാക്കാൻ ബുക്കിംഗുകൾ ഒന്നുമില്ല.`,
    comfortFever: 'ഡോക്ടറെ കാണുന്നതുവരെ നന്നായി വിശ്രമിക്കൂ, വെള്ളമോ ORS-ഓ ധാരാളം കുടിക്കൂ, നേർത്ത കോട്ടൺ വസ്ത്രം ധരിക്കൂ.',
    comfortCough: 'ചെറുചൂടുവെള്ളം, ആവി പിടിക്കൽ, പുകയും പൊടിയും ഒഴിവാക്കൽ എന്നിവ തൊണ്ടയ്ക്ക് ആശ്വാസം നൽകും.',
    comfortStomach: 'കുറേശ്ശെ വെള്ളമോ ORS-ഓ കുടിക്കൂ, ലഘുഭക്ഷണം കഴിക്കൂ, എരിവും എണ്ണയും ഒഴിവാക്കൂ.',
    comfortHeadache: 'ശാന്തവും വെളിച്ചം കുറഞ്ഞതുമായ മുറിയിൽ വിശ്രമിക്കൂ; തലകറക്കമുണ്ടെങ്കിൽ പതുക്കെ എഴുന്നേൽക്കൂ.',
    comfortJoint: 'ഭാരം ഉയർത്തരുത്, വേദനയുള്ള സന്ധിക്ക് വിശ്രമം നൽകൂ.',
    comfortDefault: (specialty) => `${specialty} ഡോക്ടറുടെ പരിശോധന നിങ്ങൾക്ക് ഏറ്റവും സുരക്ഷിതമായ പരിഹാരം നൽകും.`,
    followUpDaysPrompt: 'ദയവായി ഇത് എത്ര ദിവസമായി തുടരുന്നുവെന്നും എത്രത്തോളം അസ്വസ്ഥതയുണ്ടെന്നും പങ്കിടൂ.',
  },
  gu: {
    thankYou: (name) =>
      `ખૂબ ખૂબ આભાર, ${name}! કોઈ વાંધો નહીં — સ્વસ્થ રહો, પૂરતો આરામ લો અને પાણી પીતા રહો. જ્યારે પણ તમને ડૉક્ટર, સાવચેતી કે હોસ્પિટલની મદદ જોઈએ ત્યારે હું અહીં જ છું!`,
    checkIn: (name) =>
      `હું એકદમ મજામાં છું, ${name}, અને તમારી સંભાળ રાખવા માટે તૈયાર છું! આજે તમને કેવું લાગે છે? તમારા લક્ષણો, સાવચેતી કે હોસ્પિટલ અંગે કોઈપણ પ્રશ્ન પૂછો.`,
    farewell: (name) =>
      `તમારું ધ્યાન રાખજો, ${name}! સમયસર આરામ અને દવાઓ લેતા રહેજો. ફરી જરૂર પડે ત્યારે જરૂર વાત કરજો!`,
    ack: (name) =>
      `સરસ, ${name}! આગળ તમને 4 સાવચેતીઓ, ડૉક્ટર બુકિંગ કે દવા એલાર્મ સેટ કરવામાં મદદ કરું?`,
    compliment: (name) =>
      `તમારા મીઠા શબ્દો માટે ખૂબ આભાર, ${name}! તમારી શાંતિથી અને સાચી મદદ કરવી એ મારો આનંદ છે.`,
    reassurance: (name) =>
      `જરાય ચિંતા ન કરો, ${name} — તમે એકલા નથી. ઊંડો શ્વાસ લો અને તમારી તકલીફ ધીમેથી જણાવો; હું તરત યોગ્ય ડૉક્ટર અને સુરક્ષિત સાવચેતીઓ બતાવીશ.`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `હોસ્પિટલમાં તમારું સ્વાગત છે, ${name}! હું તમારી હોસ્પિટલ રિસેપ્શનિસ્ટ છું. હું આમાં મદદ કરી શકું છું:\n• લક્ષણો સમજીને યોગ્ય નિષ્ણાત અને 4 વ્યવહારુ સાવચેતીઓ બતાવવી\n• ${hospitalCount} હોસ્પિટલો અને ${doctorCount} ડૉક્ટરોમાંથી શોધવું, મેસેજ મોકલવો અને સ્લોટ બુક કરવો\n• લાઇવ 12-તબક્કાની જર્ની, બિલ, રિપોર્ટ્સ, દવાની માહિતી અને દૈનિક મેડિસિન એલાર્મ.`,
    clarification: (name, hospitalCount, doctorCount) =>
      `હોસ્પિટલમાં તમારું સ્વાગત છે, ${name} — હું તમારી હોસ્પિટલ રિસેપ્શનિસ્ટ છું. હું આમાં મદદ કરી શકું છું:\n• લક્ષણો મુજબ યોગ્ય નિષ્ણાત, 4 સાવચેતીઓ અને 30 મિનિટનો સ્લોટ બુક કરવો\n• ${hospitalCount} બેંગલુરુ હોસ્પિટલો અને ${doctorCount} ડૉક્ટરોની વિગતો\n• એપોઇન્ટમેન્ટ, લાઇવ જર્ની, બિલ, રિપોર્ટ્સ અથવા દવાની માહિતી\n\nકૃપા કરીને તમારો પ્રશ્ન લખો અથવા નીચેનો વિકલ્પ પસંદ કરો.`,
    goodMorning: (name) => `સુપ્રભાત ${name}! આજનો દિવસ તમારા માટે સ્વાસ્થ્ય અને શાંતિ લાવે. આજે હું કેવી રીતે મદદ કરું?`,
    goodAfternoon: (name) => `નમસ્તે ${name}! વ્યસ્ત દિવસમાં પાણી પીવાનું અને થોડો આરામ લેવાનું ભૂલશો નહીં. આજે શું મદદ કરું?`,
    goodEvening: (name) => `શુભ સાંજ ${name}! લક્ષણો, સાવચેતીઓ કે એપોઇન્ટમેન્ટ અંગે હું કેવી રીતે મદદ કરી શકું?`,
    triageWarmth: (name, specialty, count, city) =>
      `હું તમારી વાત સમજું છું, ${name} — હિંમત રાખો, સમયસર તપાસ કરાવવી ખૂબ સારું પગલું છે. તમારા લક્ષણો મુજબ ${specialty} નિષ્ણાતને મળવું સૌથી સુરક્ષિત રહેશે. નીચે ${city} ના ${count} ડૉક્ટરો આપ્યા છે.`,
    precautionsHeader: (name, label) =>
      `તમારી સંભાળ રાખો, ${name}. ${label} માટે 4 જરૂરી સાવચેતીઓ અહીં છે:`,
    precautionsFooter: (count, specialty) =>
      `તમે સુરક્ષિત હાથોમાં છો — તકલીફ ચાલુ રહે તો નીચેના ${count} ${specialty} ડૉક્ટરોમાંથી કોઈને બુક કરો અથવા મેસેજ મોકલો.`,
    precautionChip: 'સાવચેતીઓ',
    followDoctor: 'કૃપા કરીને તમારા ડૉક્ટરના પ્રિસ્ક્રિપ્શનનું જ પાલન કરો.',
    nonDiagnosis: 'આ માત્ર યોગ્ય નિષ્ણાત માટેનું માર્ગદર્શન છે, તબીબી નિદાન નથી.',
    addressLabel: 'સરનામું',
    phoneLabel: 'ફોન',
    emergencyLabel: 'ઇમરજન્સી',
    departmentsLabel: 'વિભાગો',
    ratingLabel: 'રેટિંગ',
    purposeLabel: 'ઉપયોગ',
    precautionsLabel: 'સાવચેતીઓ',
    emergency24x7Text: '24x7 ઇમરજન્સી સેવા ઉપલબ્ધ',
    opdHoursText: 'OPD સમય (સોમ–શનિ સવારે 9:00 – સાંજે 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} ના નિષ્ણાત ડૉક્ટરો નીચે છે — બુક કરવા Select અથવા મેસેજ માટે Message દબાવો:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} વિગતો: ${specialty}, ${hospitalName} (${expYears} વર્ષ અનુભવ, ભાષાઓ: ${langs}, આગામી સ્લોટ: ${nextSlot}). Select અથવા Message દબાવો:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, ભારતમાં કોઈપણ તબીબી કટોકટીમાં:\n• તરત જ 112 (રાષ્ટ્રીય ઇમરજન્સી) અથવા 108 (એમ્બ્યુલન્સ) પર કોલ કરો.\n• માનસિક સ્વાસ્થ્ય મદદ માટે Tele-MANAS 14416 પર કોલ કરો.\nઅમારી બધી ${hospitalCount} હોસ્પિટલોમાં 24x7 ઇમરજન્સી ઉપલબ્ધ છે.`,
    dosageRefusalLead: (medName) =>
      `હું દવાની માત્રા કે વિકલ્પ અંગે સલાહ આપી શકતી નથી. ${medName} વિશે સામાન્ય સુરક્ષા માહિતી:`,
    alarmGuide: (name) =>
      `${name}, ડાબા મેનૂમાં Settings ની ઉપર "Medicine Alarm" ખોલી દવા અને સમય સેવ કરો — દરરોજ એ જ સમયે એલાર્મ વાગશે.`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, તમારી એપોઇન્ટમેન્ટ ${doctorName} (${specialty}), ${hospitalName} ખાતે ${slotLabel} (ટોકન ${token}) પર છે. બદલવા Appointments માં Reschedule દબાવો.`,
    rescheduleEmpty: (name) => `${name}, હાલમાં બદલવા માટે કોઈ સક્રિય એપોઇન્ટમેન્ટ નથી. નવી બુક કરું?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, ટોકન ${token}) નું બુકિંગ મળ્યું. રદ કરવા Appointments માં Cancel દબાવો.`,
    cancelEmpty: (name) => `${name}, હાલમાં રદ કરવા માટે કોઈ કન્ફર્મ એપોઇન્ટમેન્ટ નથી.`,
    comfortFever: 'ડૉક્ટરને મળો ત્યાં સુધી પૂરો આરામ કરો, પૂરતું પાણી કે ORS પીઓ અને હળવા કપડાં પહેરો.',
    comfortCough: 'હૂંફાળું પાણી, નાસ લેવો અને ધૂળ-ધુમાડાથી દૂર રહેવાથી ગળાને રાહત મળશે.',
    comfortStomach: 'થોડું થોડું પાણી કે ORS પીઓ, હળવો ખોરાક લો અને તીખું-તેલવાળું ટાળો.',
    comfortHeadache: 'શાંત, ઓછા પ્રકાશવાળા રૂમમાં આરામ કરો અને ચક્કર આવે તો ધીમેથી ઊભા થાઓ.',
    comfortJoint: 'ભારે વજન ન ઉપાડશો અને દુખાવાવાળા સાંધાને આરામ આપો.',
    comfortDefault: (specialty) => `${specialty} નિષ્ણાતની સલાહ તમને સૌથી સુરક્ષિત માર્ગદર્શન આપશે.`,
    followUpDaysPrompt: 'જ્યારે અનુકૂળ હોય ત્યારે જણાવો કે આ તકલીફ કેટલા દિવસથી છે અને કેટલી હળવી કે વધુ છે.',
  },
  pa: {
    thankYou: (name) =>
      `ਬਹੁਤ ਬਹੁਤ ਸਵਾਗਤ ਹੈ, ${name}! ਕੋਈ ਗੱਲ ਨਹੀਂ — ਤੰਦਰੁਸਤ ਰਹੋ, ਚੰਗਾ ਆਰਾਮ ਕਰੋ ਅਤੇ ਪਾਣੀ ਪੀਂਦੇ ਰਹੋ। ਜਦੋਂ ਵੀ ਡਾਕਟਰ, ਸਾਵਧਾਨੀਆਂ ਜਾਂ ਹਸਪਤਾਲ ਦੀ ਮਦਦ ਚਾਹੀਦੀ ਹੋਵੇ, ਮੈਂ ਹਮੇਸ਼ਾ ਤੁਹਾਡੇ ਨਾਲ ਹਾਂ!`,
    checkIn: (name) =>
      `ਮੈਂ ਬਿਲਕੁਲ ਠੀਕ ਹਾਂ, ${name}, ਅਤੇ ਤੁਹਾਡੀ ਸਿਹਤ ਦਾ ਧਿਆਨ ਰੱਖਣ ਲਈ ਤਿਆਰ ਹਾਂ! ਅੱਜ ਤੁਸੀਂ ਕਿਵੇਂ ਮਹਿਸੂਸ ਕਰ ਰਹੇ ਹੋ? ਆਪਣੇ ਲੱਛਣ, ਸਾਵਧਾਨੀਆਂ ਜਾਂ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛੋ।`,
    farewell: (name) =>
      `ਆਪਣਾ ਪੂਰਾ ਧਿਆਨ ਰੱਖਿਓ, ${name}! ਸਮੇਂ ਸਿਰ ਆਰਾਮ ਤੇ ਦਵਾਈਆਂ ਲੈਂਦੇ ਰਹੋ। ਫਿਰ ਲੋੜ ਪੈਣ 'ਤੇ ਜ਼ਰੂਰ ਗੱਲ ਕਰਿਓ!`,
    ack: (name) =>
      `ਬਹੁਤ ਵਧੀਆ, ${name}! ਅੱਗੇ ਤੁਸੀਂ 4 ਸਾਵਧਾਨੀਆਂ, ਡਾਕਟਰ ਬੁਕਿੰਗ ਜਾਂ ਦਵਾਈ ਅਲਾਰਮ ਸੈੱਟ ਕਰਨਾ ਚਾਹੋਗੇ?`,
    compliment: (name) =>
      `ਤੁਹਾਡੇ ਪਿਆਰੇ ਬੋਲਾਂ ਲਈ ਦਿਲੋਂ ਧੰਨਵਾਦ, ${name}! ਸ਼ਾਂਤੀ ਅਤੇ ਸਹੀ ਢੰਗ ਨਾਲ ਤੁਹਾਡੀ ਮਦਦ ਕਰਨਾ ਮੇਰੀ ਖੁਸ਼ੀ ਹੈ।`,
    reassurance: (name) =>
      `ਬਿਲਕੁਲ ਫਿਕਰ ਨਾ ਕਰੋ, ${name} — ਤੁਸੀਂ ਇਕੱਲੇ ਨਹੀਂ ਹੋ। ਹੌਲੀ ਜਿਹਾ ਸਾਹ ਲਓ ਤੇ ਆਪਣੀ ਤਕਲੀਫ਼ ਦੱਸੋ; ਮੈਂ ਤੁਰੰਤ ਸਹੀ ਡਾਕਟਰ ਤੇ ਸੁਰੱਖਿਅਤ ਸਾਵਧਾਨੀਆਂ ਦੱਸਦੀ ਹਾਂ।`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `ਹਸਪਤਾਲ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ, ${name}! ਮੈਂ ਤੁਹਾਡੀ ਹਸਪਤਾਲ ਰਿਸੈਪਸ਼ਨਿਸਟ ਹਾਂ। ਮੈਂ ਇਹਨਾਂ ਕੰਮਾਂ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ:\n• ਲੱਛਣ ਸੁਣ ਕੇ ਸਹੀ ਮਾਹਿਰ ਤੇ 4 ਸੁਰੱਖਿਅਤ ਸਾਵਧਾਨੀਆਂ ਦੱਸਣਾ\n• ${hospitalCount} ਹਸਪਤਾਲਾਂ ਅਤੇ ${doctorCount} ਡਾਕਟਰਾਂ ਵਿੱਚੋਂ ਲੱਭਣਾ, ਸੁਨੇਹਾ ਭੇਜਣਾ ਅਤੇ ਸਲਾਟ ਬੁੱਕ ਕਰਨਾ\n• ਲਾਈਵ 12-ਪੜਾਅ ਸਫ਼ਰ, ਬਿੱਲ, ਰਿਪੋਰਟਾਂ, ਦਵਾਈ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਰੋਜ਼ਾਨਾ ਦਵਾਈ ਅਲਾਰਮ।`,
    clarification: (name, hospitalCount, doctorCount) =>
      `ਹਸਪਤਾਲ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ, ${name} — ਮੈਂ ਤੁਹਾਡੀ ਹਸਪਤਾਲ ਰਿਸੈਪਸ਼ਨਿਸਟ ਹਾਂ। ਮੈਂ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ:\n• ਲੱਛਣਾਂ ਮੁਤਾਬਕ ਸਹੀ ਮਾਹਿਰ ਤੇ 4 ਸਾਵਧਾਨੀਆਂ ਦੱਸਣ ਅਤੇ 30-ਮਿੰਟ ਸਲਾਟ ਬੁੱਕ ਕਰਨ ਵਿੱਚ\n• ${hospitalCount} ਬੈਂਗਲੁਰੂ ਹਸਪਤਾਲਾਂ ਤੇ ${doctorCount} ਡਾਕਟਰਾਂ ਦੀ ਜਾਣਕਾਰੀ\n• ਅਪਾਇੰਟਮੈਂਟ, ਸਫ਼ਰ, ਬਿੱਲ, ਰਿਪੋਰਟਾਂ ਜਾਂ ਦਵਾਈ ਦੀ ਜਾਣਕਾਰੀ\n\nਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਸਿਹਤ ਸਵਾਲ ਲਿਖੋ ਜਾਂ ਹੇਠਾਂ ਦਿੱਤਾ ਵਿਕਲਪ ਚੁਣੋ।`,
    goodMorning: (name) => `ਸ਼ੁਭ ਸਵੇਰ ${name}! ਅੱਜ ਦਾ ਦਿਨ ਤੁਹਾਡੇ ਲਈ ਤੰਦਰੁਸਤੀ ਅਤੇ ਸਕੂਨ ਲੈ ਕੇ ਆਵੇ। ਅੱਜ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?`,
    goodAfternoon: (name) => `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}! ਰੁਝੇਵੇਂ ਵਿੱਚ ਥੋੜ੍ਹਾ ਪਾਣੀ ਪੀਣਾ ਤੇ ਆਰਾਮ ਕਰਨਾ ਨਾ ਭੁੱਲੋ। ਅੱਜ ਕੀ ਮਦਦ ਚਾਹੀਦੀ ਹੈ?`,
    goodEvening: (name) => `ਸ਼ੁਭ ਸ਼ਾਮ ${name}! ਲੱਛਣਾਂ, ਸਾਵਧਾਨੀਆਂ ਜਾਂ ਅਪਾਇੰਟਮੈਂਟ ਵਿੱਚ ਮੈਂ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ?`,
    triageWarmth: (name, specialty, count, city) =>
      `ਮੈਂ ਤੁਹਾਡੀ ਗੱਲ ਸਮਝਦੀ ਹਾਂ, ${name} — ਹੌਸਲਾ ਰੱਖੋ, ਸਮੇਂ ਸਿਰ ਜਾਂਚ ਕਰਵਾਉਣਾ ਬਹੁਤ ਸਮਝਦਾਰੀ ਵਾਲਾ ਕਦਮ ਹੈ। ਤੁਹਾਡੇ ਲੱਛਣਾਂ ਮੁਤਾਬਕ ${specialty} ਮਾਹਿਰ ਨੂੰ ਮਿਲਣਾ ਸਭ ਤੋਂ ਸੁਰੱਖਿਅਤ ਹੈ। ਹੇਠਾਂ ${city} ਦੇ ${count} ਡਾਕਟਰ ਹਨ।`,
    precautionsHeader: (name, label) =>
      `ਆਪਣਾ ਧਿਆਨ ਰੱਖੋ, ${name}। ${label} ਲਈ 4 ਜ਼ਰੂਰੀ ਸਾਵਧਾਨੀਆਂ ਇਹ ਹਨ:`,
    precautionsFooter: (count, specialty) =>
      `ਤੁਸੀਂ ਸੁਰੱਖਿਅਤ ਹੱਥਾਂ ਵਿੱਚ ਹੋ — ਜੇ ਤਕਲੀਫ਼ ਬਣੀ ਰਹੇ ਤਾਂ ਹੇਠਾਂ ਦਿੱਤੇ ${count} ${specialty} ਡਾਕਟਰਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਨਾਲ ਮੁਲਾਕਾਤ ਬੁੱਕ ਕਰੋ ਜਾਂ ਸੁਨੇਹਾ ਭੇਜੋ।`,
    precautionChip: 'ਸਾਵਧਾਨੀਆਂ ਦੱਸੋ',
    followDoctor: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਡਾਕਟਰ ਦੀ ਪਰਚੀ ਦੀ ਪਾਲਣਾ ਕਰੋ।',
    nonDiagnosis: 'ਇਹ ਸਿਰਫ਼ ਸਹੀ ਮਾਹਿਰ ਚੁਣਨ ਲਈ ਮਾਰਗਦਰਸ਼ਨ ਹੈ, ਡਾਕਟਰੀ ਨਿਦਾਨ ਨਹੀਂ।',
    addressLabel: 'ਪਤਾ',
    phoneLabel: 'ਫ਼ੋਨ',
    emergencyLabel: 'ਐਮਰਜੈਂਸੀ',
    departmentsLabel: 'ਵਿਭਾਗ',
    ratingLabel: 'ਰੇਟਿੰਗ',
    purposeLabel: 'ਵਰਤੋਂ',
    precautionsLabel: 'ਸਾਵਧਾਨੀਆਂ',
    emergency24x7Text: '24x7 ਐਮਰਜੈਂਸੀ ਸੇਵਾ ਉਪਲਬਧ',
    opdHoursText: 'OPD ਸਮਾਂ (ਸੋਮ–ਸ਼ਨੀ ਸਵੇਰੇ 9:00 – ਸ਼ਾਮ 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} ਦੇ ਮਾਹਿਰ ਡਾਕਟਰ ਹੇਠਾਂ ਹਨ — ਬੁੱਕ ਕਰਨ ਲਈ Select ਜਾਂ ਸੁਨੇਹੇ ਲਈ Message ਦਬਾਓ:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} ਵੇਰਵਾ: ${specialty}, ${hospitalName} (${expYears} ਸਾਲ ਤਜਰਬਾ, ਭਾਸ਼ਾਵਾਂ: ${langs}, ਅਗਲਾ ਸਲਾਟ: ${nextSlot})। Select ਜਾਂ Message ਚੁਣੋ:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}, ਭਾਰਤ ਵਿੱਚ ਕਿਸੇ ਵੀ ਮੈਡੀਕਲ ਐਮਰਜੈਂਸੀ ਵੇਲੇ:\n• ਤੁਰੰਤ 112 (ਰਾਸ਼ਟਰੀ ਐਮਰਜੈਂਸੀ) ਜਾਂ 108 (ਐਂਬੂਲੈਂਸ) 'ਤੇ ਕਾਲ ਕਰੋ।\n• ਮਾਨਸਿਕ ਸਿਹਤ ਸਹਾਇਤਾ ਲਈ Tele-MANAS 14416 'ਤੇ ਕਾਲ ਕਰੋ।\nਸਾਡੇ ਸਾਰੇ ${hospitalCount} ਹਸਪਤਾਲਾਂ ਵਿੱਚ 24x7 ਐਮਰਜੈਂਸੀ ਸਹੂਲਤ ਹੈ।`,
    dosageRefusalLead: (medName) =>
      `ਮੈਂ ਦਵਾਈ ਦੀ ਖੁਰਾਕ ਜਾਂ ਬਦਲ ਬਾਰੇ ਸਲਾਹ ਨਹੀਂ ਦੇ ਸਕਦੀ। ${medName} ਬਾਰੇ ਆਮ ਸੁਰੱਖਿਆ ਜਾਣਕਾਰੀ:`,
    alarmGuide: (name) =>
      `${name}, ਖੱਬੇ ਮੀਨੂ ਵਿੱਚ Settings ਦੇ ਉੱਪਰ "Medicine Alarm" ਖੋਲ੍ਹ ਕੇ ਦਵਾਈ ਤੇ ਸਮਾਂ ਸੇਵ ਕਰੋ — ਰੋਜ਼ਾਨਾ ਉਸੇ ਸਮੇਂ ਅਲਾਰਮ ਵੱਜੇਗਾ।`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}, ਤੁਹਾਡੀ ਬੁਕਿੰਗ ${doctorName} (${specialty}), ${hospitalName} ਵਿਖੇ ${slotLabel} (ਟੋਕਨ ${token}) ਲਈ ਹੈ। ਬਦਲਣ ਲਈ Appointments ਵਿੱਚ Reschedule ਦਬਾਓ।`,
    rescheduleEmpty: (name) => `${name}, ਬਦਲਣ ਲਈ ਕੋਈ ਸਰਗਰਮ ਅਪਾਇੰਟਮੈਂਟ ਨਹੀਂ ਹੈ। ਕੀ ਨਵੀਂ ਬੁੱਕ ਕਰਾਂ?`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}, ${doctorName} (${hospitalName}, ${slotLabel}, ਟੋਕਨ ${token}) ਦੀ ਬੁਕਿੰਗ ਮਿਲੀ। ਰੱਦ ਕਰਨ ਲਈ Appointments ਵਿੱਚ Cancel ਦਬਾਓ।`,
    cancelEmpty: (name) => `${name}, ਫਿਲਹਾਲ ਰੱਦ ਕਰਨ ਲਈ ਕੋਈ ਪੱਕੀ ਅਪਾਇੰਟਮੈਂਟ ਨਹੀਂ ਹੈ।`,
    comfortFever: 'ਡਾਕਟਰ ਨੂੰ ਮਿਲਣ ਤੱਕ ਪੂਰਾ ਆਰਾਮ ਕਰੋ, ਪਾਣੀ ਜਾਂ ORS ਪੀਓ ਅਤੇ ਹਲਕੇ ਕੱਪੜੇ ਪਾਓ।',
    comfortCough: 'ਕੋਸਾ ਪਾਣੀ, ਭਾਫ਼ ਲੈਣੀ ਅਤੇ ਧੂੜ-ਧੂੰਏਂ ਤੋਂ ਬਚਾਅ ਗਲੇ ਨੂੰ ਆਰਾਮ ਦੇਵੇਗਾ।',
    comfortStomach: 'ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਪਾਣੀ ਜਾਂ ORS ਪੀਓ, ਹਲਕਾ ਖਾਣਾ ਖਾਓ ਅਤੇ ਮਸਾਲੇਦਾਰ ਖਾਣੇ ਤੋਂ ਪਰਹੇਜ਼ ਕਰੋ।',
    comfortHeadache: "ਸ਼ਾਂਤ, ਘੱਟ ਰੌਸ਼ਨੀ ਵਾਲੇ ਕਮਰੇ ਵਿੱਚ ਆਰਾਮ ਕਰੋ ਅਤੇ ਚੱਕਰ ਆਉਣ 'ਤੇ ਹੌਲੀ ਉੱਠੋ।",
    comfortJoint: 'ਭਾਰ ਨਾ ਚੁੱਕੋ ਅਤੇ ਦਰਦ ਵਾਲੇ ਜੋੜ ਨੂੰ ਆਰਾਮ ਦਿਓ।',
    comfortDefault: (specialty) => `${specialty} ਮਾਹਿਰ ਦੀ ਸਲਾਹ ਤੁਹਾਨੂੰ ਸਭ ਤੋਂ ਸੁਰੱਖਿਅਤ ਜਾਂਚ ਦੇਵੇਗੀ।`,
    followUpDaysPrompt: 'ਜਦੋਂ ਸੌਖਾ ਲੱਗੇ, ਦੱਸਿਓ ਕਿ ਇਹ ਤਕਲੀਫ਼ ਕਿੰਨੇ ਦਿਨਾਂ ਤੋਂ ਹੈ ਅਤੇ ਕਿੰਨੀ ਤੇਜ਼ ਹੈ।',
  },
  ur: {
    thankYou: (name) =>
      `آپ کا بہت شکریہ، ${name}! کوئی بات نہیں — صحت مند رہیں، پورا آرام کریں اور پانی خوب پئیں۔ جب بھی آپ کو ڈاکٹر، احتیاطی تدابیر یا ہسپتال کی مدد چاہیے ہو، میں ہمیشہ آپ کے ساتھ ہوں!`,
    checkIn: (name) =>
      `میں بالکل خیریت سے ہوں، ${name}، اور آپ کی صحت کی دیکھ بھال کے لیے حاضر ہوں! آج آپ کیسا محسوس کر رہے ہیں؟ اپنی علامات، احتیاط یا ہسپتال سے متعلق کوئی بھی سوال بلا جھجھک پوچھیں۔`,
    farewell: (name) =>
      `اپنا بہت خیال رکھیے گا، ${name}! وقت پر آرام اور دوائیں ضرور لیں۔ جب بھی ضرورت ہو، بس مجھے آواز دیں!`,
    ack: (name) =>
      `بہت اچھا، ${name}! کیا آپ اگلے قدم کے طور پر 4 احتیاطی تدابیر، ڈاکٹر بُکنگ یا میڈیسن الارم سیٹ کروانا چاہیں گے؟`,
    compliment: (name) =>
      `آپ کے محبت بھرے الفاظ کا بہت شکریہ، ${name}! سکون اور درستگی سے آپ کی مدد کرنا میرا فرض ہے۔`,
    reassurance: (name) =>
      `بالکل پریشان نہ ہوں، ${name} — آپ اکیلے نہیں ہیں۔ گہرا سانس لیں اور اپنی تکلیف بتائیں؛ میں فوراً درست ڈاکٹر اور محفوظ احتیاطی تدابیر بتاتی ہوں۔`,
    capabilities: (name, hospitalCount, doctorCount) =>
      `ہسپتال میں خوش آمدید، ${name}! میں آپ کی ہسپتال کی ریسپشنسٹ ہوں۔ میں ان کاموں میں مدد کر سکتی ہوں:\n• علامات سن کر صحیح ماہر اور 4 عملی احتیاطی تدابیر بتانا\n• ${hospitalCount} ہسپتالوں اور ${doctorCount} ڈاکٹروں میں تلاش کرنا، پیغام بھیجنا اور سلاٹس بُک کرنا\n• لائیو 12 مراحل کا سفر، بلز، رپورٹس، دوا کی معلومات اور روزانہ میڈیسن الارم۔`,
    clarification: (name, hospitalCount, doctorCount) =>
      `ہسپتال میں خوش آمدید، ${name} — میں آپ کی ہسپتال کی ریسپشنسٹ ہوں۔ میں ان چیزوں میں مدد کر سکتی ہوں:\n• علامات کے مطابق صحیح ماہر اور 4 احتیاطی تدابیر بتانا اور 30 منٹ کا سلاٹ بُک کرنا\n• ${hospitalCount} بنگلور ہسپتالوں اور ${doctorCount} ڈاکٹروں کی تفصیلات\n• اپائنٹمنٹ، لائیو سفر، بلز، رپورٹس یا دوا کی معلومات\n\nبراہ کرم اپنا صحت سے متعلق سوال لکھیں یا نیچے دیا گیا آپشن منتخب کریں۔`,
    goodMorning: (name) => `صبح بخیر ${name}! دعا ہے آج کا دن آپ کے لیے صحت اور سکون لائے۔ آج میں آپ کی کیا مدد کروں؟`,
    goodAfternoon: (name) => `آداب ${name}! مصروف دن میں پانی پینا اور تھوڑا آرام کرنا نہ بھولیں۔ ابھی کیا مدد چاہیے؟`,
    goodEvening: (name) => `شام بخیر ${name}! علامات، احتیاط یا اپائنٹمنٹ میں میں آپ کی کیسے مدد کر سکتی ہوں؟`,
    triageWarmth: (name, specialty, count, city) =>
      `میں آپ کی بات سمجھتی ہوں، ${name} — حوصلہ رکھیں، وقت پر چیک اپ کرانا بہت اچھا قدم ہے۔ آپ کی علامات کے مطابق ${specialty} ماہر سے مشورہ لینا سب سے محفوظ ہے۔ نیچے ${city} کے ${count} ڈاکٹر موجود ہیں۔`,
    precautionsHeader: (name, label) =>
      `اپنا خیال رکھیں، ${name}۔ ${label} کے لیے 4 ضروری احتیاطی تدابیر یہ ہیں:`,
    precautionsFooter: (count, specialty) =>
      `آپ محفوظ ہاتھوں میں ہیں — اگر علامات برقرار رہیں تو نیچے دیے گئے ${count} ${specialty} ڈاکٹروں میں سے کسی کو بُک کریں یا پیغام بھیجیں۔`,
    precautionChip: 'احتیاطی تدابیر',
    followDoctor: 'براہ کرم اپنے ڈاکٹر کے نسخے پر عمل کریں۔',
    nonDiagnosis: 'یہ صرف درست ماہر منتخب کرنے کی رہنمائی ہے، طبی تشخیص نہیں۔',
    addressLabel: 'پتہ',
    phoneLabel: 'فون',
    emergencyLabel: 'ایمرجنسی',
    departmentsLabel: 'شعبہ جات',
    ratingLabel: 'ریٹنگ',
    purposeLabel: 'استعمال',
    precautionsLabel: 'احتیاط',
    emergency24x7Text: '24x7 ایمرجنسی سروس دستیاب ہے',
    opdHoursText: 'OPD اوقات (پیر تا ہفتہ صبح 9:00 – شام 7:00)',
    hospitalSingleFooter: (hospitalName) =>
      `${hospitalName} کے ماہر ڈاکٹر نیچے ہیں — بُک کرنے کے لیے Select یا پیغام کے لیے Message دبائیں:`,
    doctorSingleIntro: (doctorName, specialty, hospitalName, expYears, langs, nextSlot) =>
      `${doctorName} کی تفصیلات: ${specialty}، ${hospitalName} (${expYears} سال تجربہ، زبانیں: ${langs}، اگلا سلاٹ: ${nextSlot})۔ Select یا Message منتخب کریں:`,
    emergencyHelpText: (name, hospitalCount) =>
      `${name}، بھارت میں کسی بھی طبی ایمرجنسی کی صورت میں:\n• فوراً 112 (قومی ایمرجنسی) یا 108 (ایمبولینس) پر کال کریں۔\n• ذہنی صحت کی مدد کے لیے Tele-MANAS 14416 پر کال کریں۔\nہمارے تمام ${hospitalCount} ہسپتالوں میں 24x7 ایمرجنسی موجود ہے۔`,
    dosageRefusalLead: (medName) =>
      `میں دوا کی خوراک یا متبادل دوا کا مشورہ نہیں دے سکتی۔ ${medName} کے بارے میں عمومی حفاظتی معلومات:`,
    alarmGuide: (name) =>
      `${name}، بائیں مینو میں Settings کے اوپر "Medicine Alarm" کھول کر دوا اور وقت محفوظ کریں — روزانہ اسی وقت الارم بجے گا۔`,
    rescheduleActive: (name, doctorName, specialty, hospitalName, slotLabel, token) =>
      `${name}، آپ کی بُکنگ ${doctorName} (${specialty})، ${hospitalName} میں ${slotLabel} (ٹوکن ${token}) پر ہے۔ وقت بدلنے کے لیے Appointments میں Reschedule دبائیں۔`,
    rescheduleEmpty: (name) => `${name}، تبدیل کرنے کے لیے کوئی فعال اپائنٹمنٹ موجود نہیں ہے۔ کیا نئی بُک کروں؟`,
    cancelActive: (name, doctorName, hospitalName, slotLabel, token) =>
      `${name}، ${doctorName} (${hospitalName}، ${slotLabel}، ٹوکن ${token}) کی بُکنگ موجود ہے۔ منسوخ کرنے کے لیے Appointments میں Cancel دبائیں۔`,
    cancelEmpty: (name) => `${name}، اس وقت منسوخ کرنے کے لیے کوئی بُکنگ موجود نہیں ہے۔`,
    comfortFever: 'ڈاکٹر سے ملنے تک پورا آرام کریں، پانی یا ORS خوب پئیں اور ہلکے سوتی کپڑے پہنیں۔',
    comfortCough: 'نیم گرم پانی، بھاپ لینا اور دھول دھوئیں سے دور رہنا گلے کو آرام دے گا۔',
    comfortStomach: 'تھوڑا تھوڑا پانی یا ORS پئیں، ہلکی سادہ غذا لیں اور مرچ مصالحے سے پرہیز کریں۔',
    comfortHeadache: 'پرسکون، کم روشنی والے کمرے میں آرام کریں اور چکر آئیں تو آہستہ اٹھیں۔',
    comfortJoint: 'بھاری وزن نہ اٹھائیں اور درد والے جوڑ کو آرام دیں۔',
    comfortDefault: (specialty) => `${specialty} ماہر کا مشورہ آپ کو سب سے محفوظ رہنمائی فراہم کرے گا۔`,
    followUpDaysPrompt: 'جب مناسب سمجھیں، بتائیں کہ یہ تکلیف کتنے دنوں سے ہے اور کیسی محسوس ہو رہی ہے۔',
  },
};

export function getCompleteSocialPack(lang: string): MultilingualSocialPack {
  if (lang in COMPLETE_MULTILINGUAL_PACKS) {
    return COMPLETE_MULTILINGUAL_PACKS[lang as SupportedLanguageCode];
  }
  return COMPLETE_MULTILINGUAL_PACKS.en;
}
