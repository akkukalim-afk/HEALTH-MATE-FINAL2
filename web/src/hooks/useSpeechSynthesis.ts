import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isWebSpeechTTSSupported } from '@/services/voiceAdapters';

interface UseSpeechSynthesisOptions {
  enabled?: boolean;
  rate?: number;
  pitch?: number;
  preferredVoiceName?: string;
}

const FEMALE_VOICE_HINTS = [
  'isha',
  'veena',
  'sangeeta',
  'lekha',
  'neerja',
  'swara',
  'heera',
  'kalpana',
  'priya',
  'vani',
  'kavya',
  'shruti',
  'aditi',
  'raveena',
  'kajal',
  'ananya',
  'samantha',
  'serena',
  'karen',
  'moira',
  'tessa',
  'kate',
  'ava',
  'allison',
  'zoe',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'natasha',
  'maya',
  'meera',
  'pallavi',
  'sapna',
  'dhwani',
  'tanishaa',
  'sobhana',
  'uzma',
  'tara',
  'kyra',
  'female',
  'woman',
  'girl',
  'google us english',
  'google uk english female',
  'google हिन्दी',
  'google தமிழ்',
  'google తెలుగు',
  'google ಕನ್ನಡ',
  'google मराठी',
  'google বাংলা',
  'google മലയാളം',
  'google ગુજરાતી',
  'google ਪੰਜਾਬੀ',
  'microsoft swara',
  'microsoft neerja',
  'microsoft sapna',
  'microsoft pallavi',
  'microsoft shruti',
  'microsoft dhwani',
  'microsoft tanishaa',
  'microsoft sobhana',
  'microsoft uzma',
];

const MALE_VOICE_HINTS = [
  'rishi',
  'prabhat',
  'madhur',
  'hemant',
  'ravi',
  'alex',
  'daniel',
  'fred',
  'tom',
  'oliver',
  'arthur',
  'ryan',
  'guy',
  'christopher',
  'eric',
  'albert',
  'bruce',
  'junior',
  'ralph',
  'male',
  'google uk english male',
];

const SMOOTH_QUALITY_HINTS = ['natural', 'neural', 'enhanced', 'premium', 'online', 'google'];

const SYNTHETIC_AVOID_HINTS = [
  'compact',
  'whisper',
  'trinoids',
  'zarvox',
  'bells',
  'cellos',
  'organ',
  'bubbles',
  'boing',
  'bad news',
  'good news',
  'princess',
  'kathy',
  'vicki',
  'agnes',
  'fred',
  'junior',
  'ralph',
  'albert',
];

export function scoreVoiceForSmoothFemale(
  voice: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>,
  speechLang: string,
): number {
  const name = voice.name.toLowerCase();
  const vLang = voice.lang.toLowerCase();
  const targetLang = speechLang.toLowerCase();
  const targetPrefix = targetLang.split('-')[0] ?? 'en';

  let score = 0;

  if (vLang === targetLang) {
    score += 40;
  } else if (vLang.startsWith(targetPrefix)) {
    score += 25;
  } else {
    score -= 100;
  }

  if (FEMALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
    score += 55;
  }
  if (MALE_VOICE_HINTS.some((hint) => new RegExp(`\\b${hint}\\b`, 'i').test(name))) {
    score -= 80;
  }
  if (SYNTHETIC_AVOID_HINTS.some((hint) => name.includes(hint))) {
    score -= 120;
  }
  if (name.includes('natural') || name.includes('neural') || name.includes('enhanced') || name.includes('premium')) {
    score += 45;
  } else if (SMOOTH_QUALITY_HINTS.some((hint) => name.includes(hint))) {
    score += 20;
  }
  if (!voice.localService) {
    // Cloud/neural browser voices sound warm, human, and expressive
    score += 15;
  }

  return score;
}

export function selectSmoothFemaleVoice(
  voices: SpeechSynthesisVoice[],
  speechLang: string,
  preferredVoiceName?: string,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) return undefined;

  if (preferredVoiceName) {
    const exact = voices.find((v) => v.name === preferredVoiceName);
    if (exact) return exact;
  }

  const targetPrefix = speechLang.split('-')[0]?.toLowerCase() ?? 'en';
  const sameLangPool = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  const pool = sameLangPool.length > 0 ? sameLangPool : voices;

  return [...pool].sort(
    (a, b) => scoreVoiceForSmoothFemale(b, speechLang) - scoreVoiceForSmoothFemale(a, speechLang),
  )[0];
}

export function sanitizeForSpeech(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[*`#]/g, '')
    .replace(/★\s*[\d.]+/g, '')
    .replace(/\b24x7\b/gi, '24 by 7')
    .replace(/\bDr\.\s*/g, 'Doctor ')
    .replace(/\bSt\.\s*/g, 'Saint ')
    .replace(/₹\s*/g, 'rupees ')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/(?:^|\n)\s*(\d+)\.\s+/g, '. Point $1: ')
    .replace(/\n+/g, '. ')
    .replace(/\s*•\s*/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/^[.,\s]+/, '')
    .trim();
}

function splitIntoSmoothPhrases(text: string): string[] {
  const safeDecimals = text.replace(/(\d)\.(\d)/g, '$1_DEC_$2');
  const raw = safeDecimals.match(/[^.!?।۔]+[.!?।۔]*/g) || [safeDecimals];
  return raw
    .map((s) => s.replace(/_DEC_/g, '.').trim())
    .filter((s) => s.length > 0 && s !== '.');
}

export function useSpeechSynthesis({
  enabled = true,
  rate = 1,
  pitch = 1.09,
  preferredVoiceName,
}: UseSpeechSynthesisOptions = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const timerRef = useRef<number | null>(null);
  const speakSessionRef = useRef(0);
  const onEndCallbackRef = useRef<(() => void) | null>(null);
  const supported = isWebSpeechTTSSupported();

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        voicesRef.current = list;
        setAvailableVoices(list);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      speakSessionRef.current += 1;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    speakSessionRef.current += 1;
    onEndCallbackRef.current = null;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (rawText: string, speechLang: string, opts?: { onEnd?: () => void }) => {
      const cleanText = sanitizeForSpeech(rawText);
      if (!enabled || !supported || !cleanText) {
        opts?.onEnd?.();
        return;
      }

      speakSessionRef.current += 1;
      const sessionId = speakSessionRef.current;
      onEndCallbackRef.current = opts?.onEnd || null;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const phrases = splitIntoSmoothPhrases(cleanText);
      const voices =
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
      const chosenVoice = selectSmoothFemaleVoice(voices, speechLang, preferredVoiceName);

      const speakPhraseAt = (index: number) => {
        if (sessionId !== speakSessionRef.current) return;
        const phrase = phrases[index];
        if (!phrase) {
          setIsSpeaking(false);
          return;
        }

        try {
          const utterance = new SpeechSynthesisUtterance(phrase);
          utterance.lang = chosenVoice?.lang || speechLang;
          // Sweet, calm, warm human woman cadence without harshness or robotic rush
          utterance.rate = Math.min(1.25, Math.max(0.78, rate * 0.92));
          utterance.pitch = Math.min(1.18, Math.max(0.98, pitch));
          utterance.volume = 1;
          if (chosenVoice) {
            utterance.voice = chosenVoice;
          }

          utterance.onstart = () => {
            if (sessionId === speakSessionRef.current) setIsSpeaking(true);
          };
          utterance.onend = () => {
            if (sessionId !== speakSessionRef.current) return;
            if (index + 1 < phrases.length) {
              timerRef.current = window.setTimeout(() => speakPhraseAt(index + 1), 160);
            } else {
              setIsSpeaking(false);
              const cb = onEndCallbackRef.current;
              onEndCallbackRef.current = null;
              cb?.();
            }
          };
          utterance.onerror = () => {
            if (sessionId === speakSessionRef.current) setIsSpeaking(false);
          };

          window.speechSynthesis.speak(utterance);
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        } catch {
          setIsSpeaking(false);
        }
      };

      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        timerRef.current = window.setTimeout(() => speakPhraseAt(0), 60);
      } else {
        speakPhraseAt(0);
      }
    },
    [enabled, pitch, preferredVoiceName, rate, supported],
  );

  return useMemo(
    () => ({
      supported,
      isSpeaking,
      availableVoices,
      speak,
      stop,
    }),
    [availableVoices, isSpeaking, speak, stop, supported],
  );
}
