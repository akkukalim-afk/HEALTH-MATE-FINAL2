export interface MedicineCatalogEntry {
  name: string;
  aliases: string[];
  category: string;
  purpose: string;
  precautions: string;
}

export const MEDICINES_CATALOG: MedicineCatalogEntry[] = [
  {
    name: 'Paracetamol',
    aliases: ['paracetamol', 'acetaminophen', 'dolo', 'dolo 650', 'crocin', 'calpol', 'pacimol'],
    category: 'Analgesic & Antipyretic',
    purpose: 'Commonly used to help reduce fever and mild-to-moderate aches or headaches.',
    precautions:
      'Avoid exceeding daily limits or combining multiple fever medicines containing paracetamol; consult a doctor if you have liver conditions.',
  },
  {
    name: 'Ibuprofen',
    aliases: ['ibuprofen', 'brufen', 'combiflam'],
    category: 'NSAID (Anti-inflammatory)',
    purpose: 'Commonly used for inflammation, joint/muscle pain, dental pain, and fever.',
    precautions:
      'Usually taken with food; avoid if you have stomach ulcers, kidney issues, asthma triggered by NSAIDs, or pregnancy unless advised by your doctor.',
  },
  {
    name: 'Cetirizine',
    aliases: ['cetirizine', 'cetzine', 'okacet', 'alerid'],
    category: 'Antihistamine',
    purpose: 'Commonly used to relieve allergy symptoms such as sneezing, itching, hives, and runny nose.',
    precautions: 'May cause mild drowsiness; avoid driving or operating heavy machinery if you feel sleepy.',
  },
  {
    name: 'Levocetirizine',
    aliases: ['levocetirizine', 'levocet', 'xyzal', 'montair lc'],
    category: 'Second-Generation Antihistamine',
    purpose: 'Commonly used for allergic rhinitis, seasonal allergies, and skin itching.',
    precautions: 'Generally causes less drowsiness than older antihistamines, though caution is advised if drowsy.',
  },
  {
    name: 'Metformin',
    aliases: ['metformin', 'glycomet', 'glucophage'],
    category: 'Oral Antidiabetic',
    purpose: 'Commonly prescribed to help manage blood sugar levels in Type 2 diabetes.',
    precautions:
      'Take with or after meals as directed by your doctor, keep hydrated, and attend regular HbA1c and kidney follow-up tests.',
  },
  {
    name: 'Amoxicillin',
    aliases: ['amoxicillin', 'amoxycillin', 'augmentin', 'mox', 'clavam'],
    category: 'Antibiotic (Penicillin class)',
    purpose: 'Used for bacterial infections only when prescribed by a doctor.',
    precautions:
      'Complete the prescribed course; inform your doctor immediately of any penicillin allergy, rash, or swelling.',
  },
  {
    name: 'Azithromycin',
    aliases: ['azithromycin', 'azithral', 'azee'],
    category: 'Macrolide Antibiotic',
    purpose: 'Used for specific bacterial respiratory, ear, or throat infections when prescribed by a doctor.',
    precautions:
      'Use only on a doctor prescription, finish the advised course, and share any heart rhythm or liver history with your doctor.',
  },
  {
    name: 'Pantoprazole',
    aliases: ['pantoprazole', 'pan 40', 'pan-d', 'pantocid', 'pantodac'],
    category: 'Proton Pump Inhibitor (PPI)',
    purpose: 'Commonly prescribed to reduce stomach acid in acidity, acid reflux (GERD), or gastritis.',
    precautions:
      'Often taken before meals as advised by your doctor; long-term use should be reviewed periodically by a physician.',
  },
  {
    name: 'Omeprazole',
    aliases: ['omeprazole', 'omez', 'omee'],
    category: 'Proton Pump Inhibitor (PPI)',
    purpose: 'Commonly used to manage excess stomach acid, heartburn, and peptic ulcers.',
    precautions: 'Follow your doctor timing instructions and mention other daily medications like blood thinners.',
  },
  {
    name: 'Domperidone',
    aliases: ['domperidone', 'domstal'],
    category: 'Antiemetic / Prokinetic',
    purpose: 'Commonly used short-term to relieve nausea, vomiting, and upper abdominal bloating.',
    precautions: 'Avoid taking longer than advised by your doctor, especially if you have cardiac rhythm conditions.',
  },
  {
    name: 'Ondansetron',
    aliases: ['ondansetron', 'emeset', 'vomikind'],
    category: 'Antiemetic',
    purpose: 'Commonly prescribed to prevent or relieve nausea and vomiting.',
    precautions: 'Use as prescribed and report persistent vomiting or signs of dehydration promptly.',
  },
  {
    name: 'Aspirin',
    aliases: ['aspirin', 'ecosprin', 'disprin'],
    category: 'Antiplatelet / NSAID',
    purpose: 'Low-dose aspirin is commonly prescribed for cardiovascular protection; higher strengths reduce pain/fever.',
    precautions:
      'Increases bleeding risk and can irritate the stomach; never start or stop prescribed cardiac aspirin without your cardiologist advice.',
  },
  {
    name: 'Atorvastatin',
    aliases: ['atorvastatin', 'atorva', 'lipitor', 'tonact'],
    category: 'Statin (Lipid-lowering)',
    purpose: 'Commonly prescribed to help lower LDL cholesterol and reduce cardiovascular risk.',
    precautions: 'Report unexplained muscle pain or weakness to your doctor and keep periodic lipid/liver follow-ups.',
  },
  {
    name: 'Amlodipine',
    aliases: ['amlodipine', 'amlopres', 'amlogard', 'stamlo'],
    category: 'Calcium Channel Blocker',
    purpose: 'Commonly prescribed to manage high blood pressure (hypertension) and chest angina.',
    precautions: 'Do not stop abruptly without medical advice; monitor BP regularly and report ankle swelling or dizziness.',
  },
  {
    name: 'Losartan',
    aliases: ['losartan', 'losar', 'repace'],
    category: 'ARB (Blood Pressure Medicine)',
    purpose: 'Commonly prescribed for high blood pressure and kidney protection in diabetes.',
    precautions: 'Avoid during pregnancy and keep regular potassium and kidney function follow-ups with your doctor.',
  },
  {
    name: 'Montelukast',
    aliases: ['montelukast', 'montair', 'telekast'],
    category: 'Leukotriene Receptor Antagonist',
    purpose: 'Commonly used for asthma maintenance and allergic rhinitis control.',
    precautions: 'Not a rescue inhaler for sudden breathing attacks; report any mood or sleep changes to your doctor.',
  },
  {
    name: 'ORS (Oral Rehydration Salts)',
    aliases: ['ors', 'electral', 'rehydration', 'oral rehydration'],
    category: 'Electrolyte & Fluid Replacement',
    purpose: 'Helps replenish water and essential salts lost during diarrhoea, vomiting, or heat exhaustion.',
    precautions:
      'Prepare strictly as directed on the packet using clean drinking water; seek urgent medical care if unable to keep fluids down.',
  },
  {
    name: 'Vitamin D3 (Cholecalciferol)',
    aliases: ['vitamin d', 'vitamin d3', 'cholecalciferol', 'shelcal', 'calcirol'],
    category: 'Nutritional Supplement',
    purpose: 'Supports bone health, calcium absorption, and correction of Vitamin D deficiency.',
    precautions: 'Follow prescribed weekly or daily schedules from your doctor to avoid excessive Vitamin D intake.',
  },
];

export function findMatchingMedicines(query: string): MedicineCatalogEntry[] {
  const q = query.toLowerCase();
  return MEDICINES_CATALOG.filter((med) =>
    med.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(q);
    }),
  );
}
