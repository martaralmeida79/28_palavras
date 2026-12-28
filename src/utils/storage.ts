import { AppState, SpeechRate, ThemeMode } from '../types/app';

const STORAGE_KEY = 'as28palavras';

export const DEFAULT_STATE: AppState = {
  level: 6,
  sound: true,
  sfx: true,
  rate: 0.85,
  voiceURI: '',
  uppercase: false,
  showSylDots: true,
  theme: 'light',
  stars: {},
  bestScores: {},
  studiedWords: [],
  wordStats: {},
  totalRounds: 0,
};

function clampLevel(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return DEFAULT_STATE.level;
  return Math.max(2, Math.min(28, Math.round(num)));
}

function safeRate(val: unknown): SpeechRate {
  if (val === 0.65 || val === 0.85 || val === 1.0) return val;
  return DEFAULT_STATE.rate;
}

function safeTheme(val: unknown): ThemeMode {
  if (val === 'light' || val === 'dark' || val === 'system') return val;
  return DEFAULT_STATE.theme;
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      level: clampLevel(parsed.level),
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : DEFAULT_STATE.sound,
      sfx: typeof parsed.sfx === 'boolean' ? parsed.sfx : DEFAULT_STATE.sfx,
      rate: safeRate(parsed.rate),
      voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
      uppercase: typeof parsed.uppercase === 'boolean' ? parsed.uppercase : false,
      showSylDots: typeof parsed.showSylDots === 'boolean' ? parsed.showSylDots : true,
      theme: safeTheme(parsed.theme),
      stars: parsed.stars && typeof parsed.stars === 'object' ? { ...parsed.stars } : {},
      bestScores:
        parsed.bestScores && typeof parsed.bestScores === 'object'
          ? { ...parsed.bestScores }
          : {},
      studiedWords: Array.isArray(parsed.studiedWords)
        ? parsed.studiedWords.filter((x): x is string => typeof x === 'string')
        : [],
      wordStats:
        parsed.wordStats && typeof parsed.wordStats === 'object' ? { ...parsed.wordStats } : {},
      totalRounds:
        typeof parsed.totalRounds === 'number' && Number.isFinite(parsed.totalRounds)
          ? parsed.totalRounds
          : 0,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
