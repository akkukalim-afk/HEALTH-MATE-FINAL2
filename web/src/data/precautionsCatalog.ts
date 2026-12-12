export interface ProblemPrecautionBundle {
  label: string;
  items: string[];
}

export const PRECAUTIONS_BY_SPECIALTY: Record<string, ProblemPrecautionBundle> = {
  'General Medicine': {
    label: 'Fever, Viral & General Care',
    items: [
      'Stay well hydrated with water, clear soups, or ORS in frequent small sips.',
      'Give your body proper rest and wear light, breathable cotton clothing.',
      'Note down your temperature or symptom timings to share clearly with your doctor.',
      'Avoid self-medicating with leftover antibiotics or duplicate fever tablets; seek emergency care (112/108) if high fever worsens or breathing feels hard.',
    ],
  },
  Pulmonology: {
    label: 'Cough, Cold & Breathing Comfort',
    items: [
      'Sip warm water or soothing caffeine-free fluids to keep your throat and airways moist.',
      'Try gentle steam inhalation and keep away from smoke, dust, cold drafts, and strong perfumes.',
      'Keep your head slightly raised with an extra pillow while resting to breathe easier.',
      'Never skip prescribed inhalers, and seek immediate help (112/108) if shortness of breath or wheezing worsens.',
    ],
  },
  Neurology: {
    label: 'Headache, Migraine & Dizziness',
    items: [
      'Rest in a quiet, dimly lit room and reduce bright phone or laptop screen time.',
      'Drink water regularly and avoid skipping meals, since dehydration or low sugar can worsen pain.',
      'Sit down immediately if you feel dizzy, and stand up slowly rather than making sudden head turns.',
      'Keep track of headache triggers for your neurologist, and seek urgent care if you notice vision changes, slurred speech, or sudden weakness.',
    ],
  },
  Cardiology: {
    label: 'Heart & Blood Pressure Precautions',
    items: [
      'Avoid heavy physical exertion or intense exercise until a cardiologist examines you.',
      'Cut back on excess salt, heavily fried foods, caffeine, and avoid smoking or alcohol.',
      'Rest comfortably and note down any home blood pressure or pulse readings for your visit.',
      'Continue your prescribed regular medicines on time, and call 112/108 right away if chest tightness, sweating, or breathlessness ever starts.',
    ],
  },
  Gastroenterology: {
    label: 'Stomach, Acidity & Digestion Care',
    items: [
      'Sip ORS or clean water slowly in small amounts rather than drinking too much at once.',
      'Choose light, bland home-cooked meals (such as khichdi, curd rice, banana, or toast) and avoid spicy, oily, or sour foods.',
      'Stay upright for at least 30–45 minutes after eating if you feel acidity or reflux.',
      'Wash hands thoroughly before meals, and seek urgent care if you cannot keep fluids down or notice severe pain or blood.',
    ],
  },
  Orthopaedics: {
    label: 'Joint, Knee, Back & Muscle Care',
    items: [
      'Give the sore joint or back gentle rest and avoid heavy lifting, deep squats, or twisting.',
      'Maintain a supportive, upright posture on a firm chair when sitting.',
      'Use a mild warm or cold compress (wrapped in a cloth for 10–15 minutes) for comfort unless the skin is broken or numb.',
      'Avoid forceful massage over fresh swelling, and get checked promptly if you cannot bear weight or feel leg numbness.',
    ],
  },
  ENT: {
    label: 'Ear, Throat & Sinus Care',
    items: [
      'Gargle gently with warm salt water 2–3 times daily and sip warm liquids to calm throat irritation.',
      'Use warm steam inhalation for blocked sinuses and avoid ice-cold drinks or smoky air.',
      'Never insert cotton buds, sharp objects, or unprescribed drops inside the ear canal.',
      'Rest your voice if hoarse, and consult an ENT specialist if earache, fever, or swallowing discomfort persists.',
    ],
  },
  Dermatology: {
    label: 'Skin, Rash & Allergy Precautions',
    items: [
      'Avoid scratching or rubbing the rash so the skin can heal without irritation or infection.',
      'Wear loose, soft 100% cotton clothes and keep the area clean and gently patted dry.',
      'Pause scented soaps, harsh scrubs, perfumes, or new skin products until a dermatologist reviews it.',
      'Use a cool damp cloth to calm itching, and call 112/108 immediately if facial swelling or breathing trouble ever appears.',
    ],
  },
  Ophthalmology: {
    label: 'Eye Irritation & Vision Precautions',
    items: [
      'Avoid rubbing your eyes with bare hands and wash hands well before touching near your face.',
      'Take 20-second screen breaks every 20 minutes and pause contact lenses until cleared.',
      'Never use leftover or over-the-counter steroid eye drops without an eye specialist check.',
      'Protect your eyes from bright sunlight, dust, and wind, and seek prompt care for eye pain or blurry vision.',
    ],
  },
  Paediatrics: {
    label: 'Child & Infant Care Precautions',
    items: [
      'Offer frequent small sips of water, milk, or ORS to keep your child comfortably hydrated.',
      'Dress your child in light cotton layers and keep the room airy without chilling them.',
      'Monitor activity level, feeding, and wet diapers or urine output closely for the paediatrician.',
      'Seek emergency care (112/108) immediately if an infant under 3 months has fever or any child seems unusually drowsy or struggles to breathe.',
    ],
  },
  Gynaecology: {
    label: 'Women Health & Prenatal Precautions',
    items: [
      'Prioritize gentle rest, stay well hydrated, and keep nutritious light meals spaced steadily.',
      'Track cycle dates, pain intensity, or prenatal symptoms to share clearly with your gynaecologist.',
      'Avoid unprescribed painkillers or herbal mixes during pregnancy unless approved by your doctor.',
      'Seek immediate medical care (112/108) if heavy bleeding, severe pelvic pain, or dizziness occurs.',
    ],
  },
  Psychiatry: {
    label: 'Stress, Anxiety & Sleep Care',
    items: [
      'Try slow, paced breathing (inhale for 4 seconds, exhale slowly for 6 seconds) whenever tension builds.',
      'Keep a calm, consistent sleep schedule and avoid caffeine or bright screens right before bed.',
      'Stay connected with someone you trust — talking openly lightens the load.',
      'Remember free, confidential 24x7 support is always available at Tele-MANAS (14416) whenever things feel heavy.',
    ],
  },
};
