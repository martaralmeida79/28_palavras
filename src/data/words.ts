import { ActivityMeta, BankWord, GroupId, WordEntry } from '../types/app';

// Palavras, sílabas do quadro e ordem exatamente como no método das 28 palavras.
// '-' representa uma célula vazia na família silábica.
type RawWord = [string, string, string, string, GroupId, string[]];

const WORDS_RAW: RawWord[] = [
  ['menina', 'menina', 'me-ni-na', 'menina', 1, ['ma me mi mo mu', 'na ne ni no nu']],
  ['menino', 'menino', 'me-ni-no', 'menino', 1, ['ma me mi mo mu', 'na ne ni no nu']],
  ['sapato', 'sapato', 'sa-pa-to', 'sapato', 1, ['sa se si so su', 'pa pe pi po pu', 'ta te ti to tu']],
  ['bota', 'bota', 'bo-ta', 'bota', 1, ['ba be bi bo bu', 'ta te ti to tu']],
  ['uva', 'uva', 'u-va', 'uva', 1, ['a e i o u', 'va ve vi vo vu']],
  ['dedo', 'dedo', 'de-do', 'dedo', 2, ['da de di do du', 'da de di do du']],
  ['leque', 'leque', 'le-que', 'leque', 2, ['la le li lo lu', '- que qui - -']],
  ['casa', 'casa', 'ca-sa', 'casa', 2, ['ca - - co cu', 'sa se si so su']],
  ['janela', 'janela', 'ja-ne-la', 'janela', 2, ['ja je ji jo ju', 'na ne ni no nu', 'la le li lo lu']],
  ['telhado', 'telhado', 'te-lha-do', 'telhado', 3, ['ta te ti to tu', 'lha lhe lhi lho lhu', 'da de di do du']],
  ['escada', 'escada', 'es-ca-da', 'escada', 3, ['as es is os us', 'ca - - co cu', 'da de di do du']],
  ['chave', 'chave', 'cha-ve', 'chave', 3, ['cha che chi cho chu', 'va ve vi vo vu']],
  ['galinha', 'galinha', 'ga-li-nha', 'galinha', 3, ['ga - - go gu', 'la le li lo lu', 'nha nhe nhi nho nhu']],
  ['gema', 'gema', 'ge-ma', 'gema', 4, ['- ge gi - -', 'ma me mi mo mu']],
  ['rato', 'rato', 'ra-to', 'rato', 4, ['ra re ri ro ru', 'ta te ti to tu']],
  ['cenoura', 'cenoura', 'ce-nou-ra', 'cenoura', 4, ['- ce ci - -', 'nau neu niu nou -', 'ra re ri ro ru']],
  ['girafa', 'girafa', 'gi-ra-fa', 'girafa', 4, ['- ge gi - -', 'ra re ri ro ru', 'fa fe fi fo fu']],
  ['palhaco', 'palhaço', 'pa-lha-ço', 'palhaco', 5, ['pa pe pi po pu', 'lha lhe lhi lho lhu', 'ça - - ço çu']],
  ['zebra', 'zebra', 'ze-bra', 'zebra', 5, ['za ze zi zo zu', 'bra bre bri bro bru']],
  ['bandeira', 'bandeira', 'ban-dei-ra', 'bandeira', 5, ['ban ben bin bon bun', 'dai dei - doi dui', 'ra re ri ro ru']],
  ['funil', 'funil', 'fu-nil', 'funil', 6, ['fa fe fi fo fu', 'nal nel nil nol nul']],
  ['arvore', 'árvore', 'ár-vo-re', 'arvore', 6, ['ar er ir or ur', 'va ve vi vo vu', 'ra re ri ro ru']],
  ['quadro', 'quadro', 'qua-dro', 'quadro', 6, ['qua - - quo -', 'dra dre dri dro dru']],
  ['passarinho', 'passarinho', 'pa-ssa-ri-nho', 'passarinho', 6, ['pa pe pi po pu', 'ssa sse ssi sso ssu', 'ra re ri ro ru', 'nha nhe nhi nho nhu']],
  ['peixe', 'peixe', 'pei-xe', 'peixe', 6, ['pai pei - poi pui', 'xa xe xi xo xu']],
  ['cigarra', 'cigarra', 'ci-ga-rra', 'cigarra', 6, ['- ce ci - -', 'ga - - go gu', 'rra rre rri rro rru']],
  ['fogueira', 'fogueira', 'fo-guei-ra', 'fogueira', 6, ['fa fe fi fo fu', '- guei - - -', 'ra re ri ro ru']],
  ['flor', 'flor', 'flor', 'flor', 6, ['fla fle fli flo flu']],
];

// Palavras extra formadas só com sílabas do quadro; desbloqueiam-se à medida que as sílabas são estudadas.
const EXTRA_RAW =
  'me-sa pa-to pa-ta ta-pe-te ta-pa ba-ta ba-la bo-la bo-lo bo-ca ma-la ma-pa ma-go sa-po sa-la sa-la-da po-te da-do da-ma na-da na-ta no-me fo-me la-do la-go la-ta la-ma lo-bo lu-va lu-a lu-ta va-ca ca-bo ca-ma ca-na ca-da ca-ba-na ca-ne-ta pe-na pa-no pi-pa tu-bo ve-la vi-da di-a a-ve o-vo co-la go-la bi-co mo-la na-ve ja-to to-ma-te pa-ne-la re-de se-de ro-sa ro-ta re-mo ra-mo fa-da fi-ta fi-go fa-ma ga-to ga-lo chu-va mi-nho-ca u-nha ni-nho so-nho bo-lha fo-lha te-lha mi-lho i-lha ma-lha pa-lha qui-lo ce-bo-la ci-da-de ge-lo ze-ro ca-ça la-ço xa-le pai ba-na-na be-be'.split(
    ' '
  );

export const GROUP_META: Record<
  GroupId,
  { name: string; range: string; color: string; ink: string; soft: string }
> = {
  1: { name: 'Grupo 1', range: '1–5', color: 'var(--g1)', ink: 'var(--g1-ink)', soft: 'var(--g1-soft)' },
  2: { name: 'Grupo 2', range: '6–9', color: 'var(--g2)', ink: 'var(--g2-ink)', soft: 'var(--g2-soft)' },
  3: { name: 'Grupo 3', range: '10–13', color: 'var(--g3)', ink: 'var(--g3-ink)', soft: 'var(--g3-soft)' },
  4: { name: 'Grupo 4', range: '14–17', color: 'var(--g4)', ink: 'var(--g4-ink)', soft: 'var(--g4-soft)' },
  5: { name: 'Grupo 5', range: '18–20', color: 'var(--g5)', ink: 'var(--g5-ink)', soft: 'var(--g5-soft)' },
  6: { name: 'Grupo 6', range: '21–28', color: 'var(--g6)', ink: 'var(--g6-ink)', soft: 'var(--g6-soft)' },
};

export const VOWELS = ['a', 'e', 'i', 'o', 'u'] as const;

export const norm = (s: string): string =>
  s
    .replace(/ç/gi, '\u0001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'ç')
    .toLowerCase();

export const WORDS: WordEntry[] = WORDS_RAW.map((r, i) => ({
  id: r[0],
  label: r[1],
  syl: r[2].split('-'),
  img: r[3],
  g: r[4],
  rows: r[5].map((row) => row.split(' ')),
  n: i + 1,
}));

export const firstLevel: Record<string, number> = {};
WORDS.forEach((w) => {
  w.rows.forEach((row) =>
    row.forEach((s) => {
      if (s !== '-') {
        const k = norm(s);
        if (!firstLevel[k]) firstLevel[k] = w.n;
      }
    })
  );
  w.syl.forEach((s) => {
    const k = norm(s);
    if (!firstLevel[k]) firstLevel[k] = w.n;
  });
});

export const BANK: BankWord[] = WORDS.map((w) => ({
  label: w.label,
  syl: w.syl,
  img: w.img,
  lvl: w.n,
  method: true,
  g: w.g,
}));

EXTRA_RAW.forEach((entry) => {
  const syl = entry.split('-');
  const label = syl.join('');
  if (BANK.some((b) => norm(b.label) === norm(label))) return;
  const lv = Math.max(...syl.map((s) => firstLevel[norm(s)] || 99));
  BANK.push({ label, syl, img: null, lvl: lv, method: false });
});

export const ALLWORDS = new Set(BANK.map((b) => norm(b.label)));

export const EXERCISES_META: ActivityMeta[] = [
  {
    id: 'som',
    title: 'Som e letra',
    shortDesc: 'Associa a sílaba à imagem ou ao som que ouves.',
    kind: 'exercise',
    minLevel: 2,
    accentVar: 'var(--g1)',
    softVar: 'var(--g1-soft)',
    inkVar: 'var(--g1-ink)',
  },
  {
    id: 'formar',
    title: 'Formar palavras',
    shortDesc: 'Junta sílabas para construir palavras reais.',
    kind: 'exercise',
    minLevel: 3,
    accentVar: 'var(--g2)',
    softVar: 'var(--g2-soft)',
    inkVar: 'var(--g2-ink)',
  },
  {
    id: 'completar',
    title: 'Completar palavras',
    shortDesc: 'Descobre a sílaba que falta em cada palavra.',
    kind: 'exercise',
    minLevel: 2,
    accentVar: 'var(--g3)',
    softVar: 'var(--g3-soft)',
    inkVar: 'var(--g3-ink)',
  },
  {
    id: 'ordenar',
    title: 'Ordenar sílabas',
    shortDesc: 'Coloca as sílabas baralhadas na ordem certa.',
    kind: 'exercise',
    minLevel: 2,
    accentVar: 'var(--g4)',
    softVar: 'var(--g4-soft)',
    inkVar: 'var(--g4-ink)',
  },
  {
    id: 'ditado',
    title: 'Ditado',
    shortDesc: 'Ouve a palavra e escreve-a com sílabas ou teclado.',
    kind: 'exercise',
    minLevel: 2,
    accentVar: 'var(--g6)',
    softVar: 'var(--g6-soft)',
    inkVar: 'var(--g6-ink)',
  },
];

export const GAMES_META: ActivityMeta[] = [
  {
    id: 'memoria',
    title: 'Jogo da memória',
    shortDesc: 'Encontra os pares entre a palavra escrita e a imagem.',
    kind: 'game',
    minLevel: 4,
    accentVar: 'var(--g1)',
    softVar: 'var(--g1-soft)',
    inkVar: 'var(--g1-ink)',
  },
  {
    id: 'ligar',
    title: 'Liga as palavras',
    shortDesc: 'Escolhe uma palavra e liga-a à sua ilustração.',
    kind: 'game',
    minLevel: 2,
    accentVar: 'var(--g3)',
    softVar: 'var(--g3-soft)',
    inkVar: 'var(--g3-ink)',
  },
  {
    id: 'qual',
    title: 'Qual é?',
    shortDesc: 'Lê depressa e acerta na imagem ou palavra certa.',
    kind: 'game',
    minLevel: 2,
    accentVar: 'var(--g4)',
    softVar: 'var(--g4-soft)',
    inkVar: 'var(--g4-ink)',
  },
  {
    id: 'caca',
    title: 'Caça-sílabas',
    shortDesc: 'Encontra todas as sílabas da mesma família no tabuleiro.',
    kind: 'game',
    minLevel: 2,
    accentVar: 'var(--g5)',
    softVar: 'var(--g5-soft)',
    inkVar: 'var(--g5-ink)',
  },
];

export const ALL_ACTIVITIES: ActivityMeta[] = [...EXERCISES_META, ...GAMES_META];

export const rnd = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sylPoolFor(level: number): string[] {
  const seen = new Map<string, string>();
  WORDS.filter((w) => w.n <= level).forEach((w) => {
    w.rows.forEach((row) =>
      row.forEach((s) => {
        if (s !== '-' && !seen.has(norm(s))) seen.set(norm(s), s);
      })
    );
    w.syl.forEach((s) => {
      if (!seen.has(norm(s))) seen.set(norm(s), s);
    });
  });
  return [...seen.values()];
}

export function distract(
  correct: string,
  n: number,
  poolArr: string[],
  reject?: (candidate: string) => boolean
): string[] {
  const c = norm(correct);
  const scores = new Map<string, number>();
  const cand = [...new Set(poolArr)].filter((s) => norm(s) !== c && !(reject && reject(s)));
  cand.forEach((s) => {
    const a = norm(s);
    let score = Math.random();
    if (a[0] === c[0]) score += 2;
    if (a.slice(-1) === c.slice(-1)) score += 1.5;
    if (a.length === c.length) score += 0.3;
    scores.set(s, score);
  });
  return cand.sort((x, y) => (scores.get(y) ?? 0) - (scores.get(x) ?? 0)).slice(0, n);
}

export function formatWord(text: string, uppercase: boolean): string {
  return uppercase ? text.toLocaleUpperCase('pt-PT') : text;
}

export function formatSyllables(syl: string[], uppercase: boolean, dots: boolean): string {
  const joined = dots ? syl.join('·') : syl.join('');
  return uppercase ? joined.toLocaleUpperCase('pt-PT') : joined;
}

export function extraWordsUnlockedAt(level: number): BankWord[] {
  return BANK.filter((b) => !b.method && b.lvl === level);
}

export function methodWordByImg(imgId: string | null): WordEntry | undefined {
  if (!imgId) return undefined;
  return WORDS.find((w) => w.img === imgId);
}
