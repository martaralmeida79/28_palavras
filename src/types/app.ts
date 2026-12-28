export type RouteId = 'home' | 'learn' | 'exercises' | 'games' | 'chart';

export type GroupId = 1 | 2 | 3 | 4 | 5 | 6;

export type ThemeMode = 'light' | 'dark' | 'system';

export type SpeechRate = 0.65 | 0.85 | 1.0;

export interface WordEntry {
  id: string;
  label: string;
  syl: string[];
  img: string;
  g: GroupId;
  rows: string[][];
  n: number;
}

export interface BankWord {
  label: string;
  syl: string[];
  img: string | null;
  lvl: number;
  method: boolean;
  g?: GroupId;
}

export type ExerciseId = 'som' | 'formar' | 'completar' | 'ordenar' | 'ditado';
export type GameId = 'memoria' | 'ligar' | 'qual' | 'caca';
export type ActivityId = ExerciseId | GameId;

export interface WordStat {
  hits: number;
  misses: number;
}

export interface AppState {
  level: number;
  sound: boolean;
  sfx: boolean;
  rate: SpeechRate;
  voiceURI: string;
  uppercase: boolean;
  showSylDots: boolean;
  theme: ThemeMode;
  stars: Partial<Record<ActivityId, number>>;
  bestScores: Partial<Record<ActivityId, number>>;
  studiedWords: string[];
  wordStats: Record<string, WordStat>;
  totalRounds: number;
}

export interface ActivityMeta {
  id: ActivityId;
  title: string;
  shortDesc: string;
  kind: 'exercise' | 'game';
  minLevel: number;
  accentVar: string;
  softVar: string;
  inkVar: string;
}
