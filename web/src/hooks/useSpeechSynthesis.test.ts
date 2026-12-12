import { describe, expect, it } from 'vitest';
import { sanitizeForSpeech, selectSmoothFemaleVoice } from './useSpeechSynthesis';

function makeVoice(name: string, lang: string, localService = true): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: false,
    voiceURI: name,
  };
}

describe('selectSmoothFemaleVoice', () => {
  it('prefers smooth female voices over male voices in the same language', () => {
    const voices = [
      makeVoice('Rishi', 'en-IN', true),
      makeVoice('Isha (Enhanced)', 'en-IN', false),
      makeVoice('Daniel', 'en-GB', true),
      makeVoice('Samantha', 'en-US', true),
    ];

    const chosen = selectSmoothFemaleVoice(voices, 'en-IN');
    expect(chosen?.name).toBe('Isha (Enhanced)');
  });

  it('falls back to a smooth English female voice when en-IN only has a male voice', () => {
    const voices = [
      makeVoice('Rishi', 'en-IN', true),
      makeVoice('Samantha (Enhanced)', 'en-US', false),
      makeVoice('Google UK English Female', 'en-GB', false),
    ];

    const chosen = selectSmoothFemaleVoice(voices, 'en-IN');
    expect(chosen?.name).not.toBe('Rishi');
  });

  it('prefers Hindi Google/female voice for hi-IN', () => {
    const voices = [
      makeVoice('Samantha', 'en-US', true),
      makeVoice('Google हिन्दी', 'hi-IN', false),
      makeVoice('Lekha', 'hi-IN', true),
    ];

    const chosen = selectSmoothFemaleVoice(voices, 'hi-IN');
    expect(chosen?.lang).toBe('hi-IN');
    expect(['Google हिन्दी', 'Lekha']).toContain(chosen?.name);
  });

  it('cleans markdown, emojis, and abbreviations so speech sounds clear and sweet', () => {
    const cleaned = sanitizeForSpeech(
      'Welcome to the hospital 💜 **General Medicine** with Dr. Rao ★ 4.8 `appointment booked`.\n1. Stay hydrated.',
    );
    expect(cleaned).not.toContain('**');
    expect(cleaned).not.toContain('`');
    expect(cleaned).not.toContain('★');
    expect(cleaned).not.toContain('💜');
    expect(cleaned).toContain('Doctor Rao');
    expect(cleaned).toContain('Point 1: Stay hydrated');
  });

  it('prefers warm natural female voices over synthetic novelty voices', () => {
    const voices = [
      makeVoice('Princess', 'en-US', true),
      makeVoice('Kathy', 'en-US', true),
      makeVoice('Ava (Premium)', 'en-US', false),
    ];
    const chosen = selectSmoothFemaleVoice(voices, 'en-US');
    expect(chosen?.name).toBe('Ava (Premium)');
  });
});
