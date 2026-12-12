let sharedAudioCtx: AudioContext | null = null;
let chimeLoopTimer: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playSingleMedicineChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
    const startAt = ctx.currentTime + 0.02;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = startAt + idx * 0.14;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {
    // Browser autoplay policy may restrict audio before interaction; notification & banner still show
  }
}

export function startRepeatingMedicineChime(): void {
  stopMedicineChime();
  playSingleMedicineChime();
  if (typeof window !== 'undefined') {
    chimeLoopTimer = window.setInterval(() => {
      playSingleMedicineChime();
    }, 3600);
  }
}

export function stopMedicineChime(): void {
  if (chimeLoopTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(chimeLoopTimer);
    chimeLoopTimer = null;
  }
}
