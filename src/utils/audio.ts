import { SpeechRate } from '../types/app';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  isPtPT: boolean;
}

const hasSpeech = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let cachedVoices: SpeechSynthesisVoice[] = [];
let listTimer: number | null = null;
let speakSeq = 0;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeech()) return [];
  try {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) cachedVoices = voices;
  } catch {
    // Ignore speechSynthesis errors in restricted contexts
  }
  return cachedVoices;
}

if (hasSpeech()) {
  refreshVoices();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
  } catch {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
}

export function getPortugueseVoices(): VoiceOption[] {
  const voices = refreshVoices();
  const pt = voices.filter((v) => v.lang.toLowerCase().startsWith('pt'));
  const mapped = pt.map((v) => ({
    voiceURI: v.voiceURI,
    name: v.name,
    lang: v.lang,
    isPtPT: /pt[-_]pt/i.test(v.lang),
  }));
  return mapped.sort((a, b) => Number(b.isPtPT) - Number(a.isPtPT) || a.name.localeCompare(b.name));
}

function pickVoice(preferredURI?: string): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  if (preferredURI) {
    const match = voices.find((v) => v.voiceURI === preferredURI);
    if (match) return match;
  }
  return (
    voices.find((v) => /pt[-_]pt/i.test(v.lang)) ||
    voices.find((v) => /portugu.*portugal/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('pt')) ||
    null
  );
}

export function cancelSpeech(): void {
  speakSeq++;
  if (listTimer !== null) {
    window.clearTimeout(listTimer);
    listTimer = null;
  }
  if (hasSpeech()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function speakText(
  text: string,
  options: {
    enabled: boolean;
    rate?: SpeechRate;
    voiceURI?: string;
    onEnd?: () => void;
    force?: boolean;
  }
): void {
  if ((!options.enabled && !options.force) || !hasSpeech()) {
    options.onEnd?.();
    return;
  }
  cancelSpeech();
  const seq = speakSeq;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(options.voiceURI);
    utter.lang = voice?.lang || 'pt-PT';
    if (voice) utter.voice = voice;
    utter.rate = options.rate ?? 0.85;
    utter.pitch = 1.02;
    let finished = false;
    const done = () => {
      if (finished || seq !== speakSeq) return;
      finished = true;
      options.onEnd?.();
    };
    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
    // Fallback timer in case browser drops onend
    window.setTimeout(done, Math.max(2200, text.length * 160));
  } catch {
    options.onEnd?.();
  }
}

export function speakSequence(
  items: string[],
  options: {
    enabled: boolean;
    rate?: SpeechRate;
    voiceURI?: string;
    gapMs?: number;
    onIndex?: (index: number) => void;
    onDone?: () => void;
  }
): void {
  cancelSpeech();
  if (!options.enabled || !hasSpeech() || items.length === 0) {
    // Still animate index briefly even if sound is muted
    let idx = 0;
    const stepVisual = () => {
      if (idx >= items.length) {
        options.onIndex?.(-1);
        options.onDone?.();
        return;
      }
      options.onIndex?.(idx);
      idx++;
      listTimer = window.setTimeout(stepVisual, 360);
    };
    stepVisual();
    return;
  }

  const seq = speakSeq;
  let i = 0;
  const gap = options.gapMs ?? 150;

  const next = () => {
    if (seq !== speakSeq) return;
    if (i >= items.length) {
      options.onIndex?.(-1);
      options.onDone?.();
      return;
    }
    const currentIndex = i;
    i++;
    options.onIndex?.(currentIndex);
    try {
      const utter = new SpeechSynthesisUtterance(items[currentIndex]);
      const voice = pickVoice(options.voiceURI);
      utter.lang = voice?.lang || 'pt-PT';
      if (voice) utter.voice = voice;
      utter.rate = options.rate ?? 0.85;
      let moved = false;
      const advance = () => {
        if (moved || seq !== speakSeq) return;
        moved = true;
        listTimer = window.setTimeout(next, gap);
      };
      utter.onend = advance;
      utter.onerror = advance;
      window.speechSynthesis.speak(utter);
      listTimer = window.setTimeout(advance, 2200);
    } catch {
      listTimer = window.setTimeout(next, 350);
    }
  };

  next();
}

// Gentle Web Audio feedback chimes (no external files)
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  delay = 0,
  volume = 0.08,
  type: OscillatorType = 'triangle'
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSfx(kind: 'ok' | 'try' | 'win' | 'tap', enabled: boolean): void {
  if (!enabled) return;
  try {
    if (kind === 'ok') {
      playTone(523.25, 0.14, 0, 0.09);
      playTone(659.25, 0.2, 0.09, 0.09);
    } else if (kind === 'try') {
      playTone(293.66, 0.14, 0, 0.06, 'sine');
      playTone(246.94, 0.18, 0.1, 0.05, 'sine');
    } else if (kind === 'win') {
      playTone(523.25, 0.15, 0, 0.09);
      playTone(659.25, 0.15, 0.11, 0.09);
      playTone(783.99, 0.15, 0.22, 0.09);
      playTone(1046.5, 0.34, 0.33, 0.1);
    } else {
      playTone(440, 0.05, 0, 0.035, 'sine');
    }
  } catch {
    // Ignore audio context errors
  }
}
