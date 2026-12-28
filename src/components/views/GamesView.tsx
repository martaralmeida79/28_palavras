import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  HelpCircle,
  Link2,
  LayoutGrid,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  GAMES_META,
  GROUP_META,
  WORDS,
  formatWord,
  norm,
  rnd,
  shuffle,
  sylPoolFor,
} from '../../data/words';
import { AppState, GameId, WordEntry } from '../../types/app';
import { LevelBar } from '../LevelBar';
import { MCOption, MultipleChoice } from '../MultipleChoice';
import { FeedbackBanner, FeedbackState, RoundFinish, RoundHeader } from '../RoundShell';
import { Stars } from '../Stars';
import { WordImage } from '../WordImage';

interface GamesViewProps {
  state: AppState;
  onLevelChange: (level: number) => void;
  onToggleSound: () => void;
  onComplete: (id: GameId, stars: number, score: number, total: number) => void;
  onRecordWord: (wordId: string, hit: boolean) => void;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

const ICONS: Record<GameId, typeof LayoutGrid> = {
  memoria: LayoutGrid,
  ligar: Link2,
  qual: HelpCircle,
  caca: Sparkles,
};

function calcStars(score: number, total: number): number {
  const r = score / Math.max(1, total);
  if (r >= 0.85) return 3;
  if (r >= 0.5) return 2;
  return 1;
}

export const GamesView: React.FC<GamesViewProps> = ({
  state,
  onLevelChange,
  onToggleSound,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const [active, setActive] = useState<GameId | null>(null);
  const [runKey, setRunKey] = useState(0);

  const launch = (id: GameId) => {
    sfx('tap');
    setActive(id);
    setRunKey((k) => k + 1);
  };

  if (active === 'memoria') {
    return (
      <MemoryGame
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(stars, score, total) => onComplete('memoria', stars, score, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'ligar') {
    return (
      <MatchGame
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(stars, score, total) => onComplete('ligar', stars, score, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'qual') {
    return (
      <QualGame
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(stars, score, total) => onComplete('qual', stars, score, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'caca') {
    return (
      <CacaSilabasGame
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(stars, score, total) => onComplete('caca', stars, score, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  return (
    <div className="animate-pop space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Jogos</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Aprende a reconhecer palavras e famílias silábicas a brincar, sem pressa nem tempo a correr.
        </p>
      </div>

      <LevelBar
        level={state.level}
        uppercase={state.uppercase}
        onChange={onLevelChange}
        compact
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {GAMES_META.map((game) => {
          const Icon = ICONS[game.id as GameId];
          const stars = state.stars[game.id] || 0;
          const locked = state.level < game.minLevel;
          return (
            <button
              key={game.id}
              type="button"
              disabled={locked}
              onClick={() => launch(game.id as GameId)}
              className="group flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: game.softVar, color: game.inkVar }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <Stars value={stars} size="sm" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-[var(--text)]">{game.title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                {game.shortDesc}
              </p>
              <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-semibold">
                <span className="text-[var(--text-muted)]">
                  {locked ? `Requer nível ${game.minLevel}` : `Até ${state.level} palavras`}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                  Jogar
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface SubGameProps {
  state: AppState;
  onToggleSound: () => void;
  onExit: () => void;
  onReplay: () => void;
  onComplete: (stars: number, score: number, total: number) => void;
  onRecordWord: (wordId: string, hit: boolean) => void;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

// ---------------- 1. JOGO DA MEMÓRIA ----------------
interface MemCard {
  uid: string;
  word: WordEntry;
  kind: 'img' | 'txt';
}

const MemoryGame: React.FC<SubGameProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const maxPairs = Math.min(8, state.level);
  const [pairCount, setPairCount] = useState<number>(Math.min(6, maxPairs));
  const [seed, setSeed] = useState(0);

  const deck = useMemo<MemCard[]>(() => {
    const active = WORDS.filter((w) => w.n <= state.level);
    const chosen = shuffle(active).slice(0, pairCount);
    const cards: MemCard[] = [];
    chosen.forEach((w) => {
      cards.push({ uid: `${w.id}-img`, word: w, kind: 'img' });
      cards.push({ uid: `${w.id}-txt`, word: w, kind: 'txt' });
    });
    return shuffle(cards);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.level, pairCount, seed]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);

  const resetDeck = (nextPairs: number) => {
    setPairCount(nextPairs);
    setSeed((s) => s + 1);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setBusy(false);
    setFinished(false);
  };

  const handleFlip = (card: MemCard) => {
    if (busy || flipped.includes(card.uid) || matched.includes(card.word.id)) return;
    sfx('tap');
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (card.kind === 'txt') speak(card.word.label);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.uid === nextFlipped[0])!;
      if (first.word.id === card.word.id && first.kind !== card.kind) {
        sfx('ok');
        speak(card.word.label);
        onRecordWord(card.word.id, true);
        const nextMatched = [...matched, card.word.id];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === pairCount) {
          const stars = moves + 1 <= pairCount + 3 ? 3 : moves + 1 <= pairCount * 2 ? 2 : 1;
          window.setTimeout(() => {
            sfx('win');
            setFinished(true);
            onComplete(stars, pairCount, pairCount);
          }, 500);
        }
      } else {
        setBusy(true);
        sfx('try');
        window.setTimeout(() => {
          setFlipped([]);
          setBusy(false);
        }, 850);
      }
    }
  };

  if (finished) {
    const stars = moves <= pairCount + 3 ? 3 : moves <= pairCount * 2 ? 2 : 1;
    return (
      <RoundFinish
        title="Jogo da memória"
        score={pairCount}
        total={pairCount}
        stars={stars}
        message={`Encontraste todos os ${pairCount} pares em ${moves} jogadas!`}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const pairOptions = [4, 6, 8].filter((n) => n <= maxPairs);

  return (
    <div className="mx-auto max-w-4xl">
      <RoundHeader
        title="Jogo da memória"
        current={matched.length}
        total={pairCount}
        results={Array.from({ length: pairCount }, (_, i) => (i < matched.length ? 'ok' : null))}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
        extra={
          <div className="flex items-center gap-2">
            {pairOptions.length > 1 && (
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
                {pairOptions.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => resetDeck(n)}
                    className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                      pairCount === n
                        ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {n} pares
                  </button>
                ))}
              </div>
            )}
            <span className="tabular-nums text-xs font-semibold text-[var(--text-muted)]">
              {moves} jogadas
            </span>
          </div>
        }
      />

      <div
        className={`grid gap-3 ${
          pairCount === 8 ? 'grid-cols-4' : pairCount === 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4'
        }`}
      >
        {deck.map((card) => {
          const isMatched = matched.includes(card.word.id);
          const isOpen = isMatched || flipped.includes(card.uid);
          const g = GROUP_META[card.word.g];

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card)}
              disabled={isMatched}
              aria-label={isOpen ? card.word.label : 'Carta virada'}
              className="memory-scene aspect-[4/4.2] w-full rounded-2xl focus-visible:outline-offset-4"
            >
              <div className={`memory-card-inner relative h-full w-full ${isOpen ? 'is-flipped' : ''}`}>
                {/* Front (hidden face) */}
                <div className="memory-face absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)] transition-colors hover:border-[var(--accent)]">
                  <span className="font-read text-3xl font-bold opacity-70">?</span>
                </div>
                {/* Back (revealed content) */}
                <div
                  className={`memory-face memory-back absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 p-2 ${
                    isMatched
                      ? 'border-emerald-500 bg-[var(--ok-soft)]'
                      : 'border-[var(--accent)] bg-[var(--surface)]'
                  }`}
                >
                  {card.kind === 'img' ? (
                    <WordImage
                      id={card.word.img}
                      alt={card.word.label}
                      className="h-full w-full rounded-xl p-1"
                    />
                  ) : (
                    <span
                      className="font-read px-1 text-center text-lg font-bold leading-tight sm:text-2xl"
                      style={{ color: isMatched ? 'var(--ok)' : g.ink }}
                    >
                      {formatWord(card.word.label, state.uppercase)}
                    </span>
                  )}
                  {isMatched && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- 2. LIGA AS PALAVRAS ----------------
const MatchGame: React.FC<SubGameProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const count = Math.min(5, state.level);
  const { wordsList, imgsList } = useMemo(() => {
    const picked = shuffle(WORDS.filter((w) => w.n <= state.level)).slice(0, count);
    return {
      wordsList: picked,
      imgsList: shuffle(picked),
    };
  }, [state.level, count]);

  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [errors, setErrors] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finished, setFinished] = useState(false);

  const handleSelectImg = (w: WordEntry) => {
    if (!selectedWord || matched.includes(w.id)) return;
    if (selectedWord === w.id) {
      sfx('ok');
      speak(w.label);
      onRecordWord(w.id, true);
      const nextMatched = [...matched, w.id];
      setMatched(nextMatched);
      setSelectedWord(null);
      setFeedback({ tone: 'ok', text: `Certo! Ligaste «${formatWord(w.label, state.uppercase)}».` });
      if (nextMatched.length === count) {
        const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
        window.setTimeout(() => {
          sfx('win');
          setFinished(true);
          onComplete(stars, count, count);
        }, 500);
      }
    } else {
      setErrors((e) => e + 1);
      onRecordWord(selectedWord, false);
      setShakeId(w.id);
      sfx('try');
      setFeedback({ tone: 'err', text: 'Essa imagem não corresponde à palavra escolhida.' });
      window.setTimeout(() => setShakeId(null), 380);
    }
  };

  if (finished) {
    const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
    return (
      <RoundFinish
        title="Liga as palavras"
        score={Math.max(1, count - errors)}
        total={count}
        stars={stars}
        message={errors === 0 ? 'Sem nenhum erro! Extraordinário.' : `Concluído com ${errors} engano${errors > 1 ? 's' : ''}.`}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Liga as palavras"
        current={matched.length}
        total={count}
        results={Array.from({ length: count }, (_, i) => (i < matched.length ? 'ok' : null))}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <p className="mb-5 text-center text-sm font-medium text-[var(--text-muted)]">
          1. Escolhe uma palavra à esquerda · 2. Toca na sua imagem à direita
        </p>

        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-3">
            {wordsList.map((w) => {
              const isMatched = matched.includes(w.id);
              const isSelected = selectedWord === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => {
                    sfx('tap');
                    speak(w.label);
                    setSelectedWord(w.id);
                  }}
                  className={`font-read flex h-20 w-full items-center justify-between rounded-2xl border-2 px-4 text-left text-xl font-bold transition-all sm:h-24 sm:text-2xl ${
                    isMatched
                      ? 'border-emerald-500 bg-[var(--ok-soft)] text-[var(--ok)] opacity-80'
                      : isSelected
                        ? 'scale-[1.02] border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span>{formatWord(w.label, state.uppercase)}</span>
                  {isMatched ? (
                    <Check className="h-5 w-5 shrink-0" strokeWidth={3} />
                  ) : (
                    <Volume2 className="h-4 w-4 shrink-0 opacity-50" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {imgsList.map((w) => {
              const isMatched = matched.includes(w.id);
              const shaking = shakeId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isMatched || !selectedWord}
                  onClick={() => handleSelectImg(w)}
                  className={`relative flex h-20 w-full items-center justify-center rounded-2xl border-2 p-2 transition-all sm:h-24 ${
                    isMatched
                      ? 'border-emerald-500 bg-[var(--ok-soft)] opacity-80'
                      : selectedWord
                        ? 'border-[var(--border)] bg-white hover:border-[var(--accent)]'
                        : 'border-[var(--border)] bg-white opacity-85'
                  } ${shaking ? 'animate-shake border-rose-500' : ''}`}
                >
                  <WordImage id={w.img} alt={w.label} className="h-full w-full p-0.5" />
                  {isMatched && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <FeedbackBanner feedback={feedback} />
      </div>
    </div>
  );
};

// ---------------- 3. QUAL É? ----------------
const QualGame: React.FC<SubGameProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const TOTAL = 6;
  const questions = useMemo(() => {
    const active = WORDS.filter((w) => w.n <= state.level);
    return Array.from({ length: TOTAL }, (_, i) => {
      const target = rnd(active);
      const others = shuffle(active.filter((o) => o.id !== target.id)).slice(0, 3);
      const toImg = i % 2 === 0;
      const options: MCOption[] = shuffle([target, ...others]).map((item, oIdx) => ({
        id: `q-${i}-${oIdx}-${item.id}`,
        label: item.label,
        img: toImg ? item.img : null,
        correct: item.id === target.id,
        speakText: item.label,
      }));
      return { target, toImg, options };
    });
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(TOTAL).fill(null));
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const score = results.filter((r) => r === 'ok').length;

  if (finished) {
    return (
      <RoundFinish
        title="Qual é?"
        score={score}
        total={TOTAL}
        stars={calcStars(score, TOTAL)}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const handleNext = () => {
    if (idx + 1 >= TOTAL) {
      sfx('win');
      setFinished(true);
      onComplete(calcStars(score, TOTAL), score, TOTAL);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Qual é?"
        current={idx}
        total={TOTAL}
        results={results}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <MultipleChoice
          key={idx}
          promptLabel={q.toImg ? 'Lê a palavra e toca na imagem certa' : 'Qual é a palavra desta imagem?'}
          layout={q.toImg ? 'image-grid' : 'text-grid'}
          options={q.options}
          uppercase={state.uppercase}
          soundEnabled={state.sound}
          speak={speak}
          sfx={sfx}
          revealSpeak={q.target.label}
          hero={
            q.toImg ? (
              <button
                type="button"
                onClick={() => speak(q.target.label)}
                className="font-read inline-flex items-center gap-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-8 py-4 text-4xl font-bold text-[var(--accent)] transition-transform hover:scale-105 sm:text-5xl"
              >
                <span>{formatWord(q.target.label, state.uppercase)}</span>
                <Volume2 className="h-6 w-6 opacity-80" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => speak(q.target.label)}
                className="transition-transform hover:scale-105"
              >
                <WordImage
                  id={q.target.img}
                  alt="Imagem mistério"
                  className="h-44 w-44 rounded-2xl border border-[var(--border)] p-3"
                />
              </button>
            )
          }
          onResult={(firstTryOk) => {
            setResults((prev) => {
              const copy = prev.slice();
              copy[idx] = firstTryOk ? 'ok' : 'miss';
              return copy;
            });
            onRecordWord(q.target.id, firstTryOk);
          }}
          onNext={handleNext}
          nextLabel={idx + 1 >= TOTAL ? 'Ver resultado' : 'Próxima'}
        />
      </div>
    </div>
  );
};

// ---------------- 4. CAÇA-SÍLABAS (NOVO!) ----------------
const CacaSilabasGame: React.FC<SubGameProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const TOTAL_ROUNDS = 3;
  const rounds = useMemo(() => {
    const active = WORDS.filter((w) => w.n <= state.level);
    const allPool = sylPoolFor(state.level);
    const candidateRows: Array<{ word: WordEntry; family: string[] }> = [];

    active.forEach((w) => {
      w.rows.forEach((row) => {
        const clean = row.filter((s) => s !== '-');
        if (clean.length >= 3) {
          candidateRows.push({ word: w, family: clean });
        }
      });
    });

    return shuffle(candidateRows)
      .slice(0, TOTAL_ROUNDS)
      .map(({ word, family }) => {
        const famSet = new Set(family.map((s) => norm(s)));
        const targetCount = Math.min(family.length, 4);
        const targets = shuffle(family).slice(0, targetCount);
        const distractors = shuffle(allPool.filter((s) => !famSet.has(norm(s)))).slice(
          0,
          12 - targets.length
        );
        const grid = shuffle([
          ...targets.map((s, i) => ({ id: `t-${i}-${s}`, s, isTarget: true })),
          ...distractors.map((s, i) => ({ id: `d-${i}-${s}`, s, isTarget: false })),
        ]);
        const head = family[0];
        return { word, family, head, targets, grid };
      });
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(
    Array(rounds.length).fill(null)
  );
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finished, setFinished] = useState(false);

  const round = rounds[idx];
  const score = results.filter((r) => r === 'ok').length;

  useEffect(() => {
    setFoundIds([]);
    setWrongIds([]);
    setDone(false);
    setFeedback(null);
  }, [idx]);

  if (!round || finished) {
    return (
      <RoundFinish
        title="Caça-sílabas"
        score={score}
        total={rounds.length}
        stars={mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1}
        message={
          mistakes === 0
            ? 'Encontraste todas as sílabas sem falhar nenhuma!'
            : `Encontraste todas as famílias com ${mistakes} engano${mistakes > 1 ? 's' : ''}.`
        }
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const targetTotal = round.targets.length;

  const handleTap = (tile: { id: string; s: string; isTarget: boolean }) => {
    if (done || foundIds.includes(tile.id) || wrongIds.includes(tile.id)) return;
    speak(tile.s);
    if (tile.isTarget) {
      sfx('ok');
      const nextFound = [...foundIds, tile.id];
      setFoundIds(nextFound);
      if (nextFound.length === targetTotal) {
        setDone(true);
        const cleanRound = wrongIds.length === 0;
        setResults((prev) => {
          const copy = prev.slice();
          copy[idx] = cleanRound ? 'ok' : 'miss';
          return copy;
        });
        onRecordWord(round.word.id, cleanRound);
        setFeedback({
          tone: 'ok',
          text: `Encontraste todas as ${targetTotal} sílabas da família de «${formatWord(round.word.label, state.uppercase)}»!`,
        });
      } else {
        setFeedback({
          tone: 'ok',
          text: `Boa! Falta${targetTotal - nextFound.length > 1 ? 'm' : ''} ${targetTotal - nextFound.length}.`,
        });
      }
    } else {
      sfx('try');
      setMistakes((m) => m + 1);
      setWrongIds((prev) => [...prev, tile.id]);
      setFeedback({
        tone: 'err',
        text: `«${formatWord(tile.s, state.uppercase)}» não pertence a esta família.`,
      });
    }
  };

  const handleNext = () => {
    if (idx + 1 >= rounds.length) {
      sfx('win');
      setFinished(true);
      onComplete(mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1, score, rounds.length);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Caça-sílabas"
        current={idx}
        total={rounds.length}
        results={results}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
        extra={
          <span className="tabular-nums text-xs font-semibold text-[var(--text-muted)]">
            {foundIds.length}/{targetTotal} encontradas
          </span>
        }
      />

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-base font-semibold text-[var(--text)] sm:text-lg">
            Encontra as <strong className="text-[var(--accent)]">{targetTotal} sílabas</strong> da família de{' '}
            <strong className="font-read text-[var(--accent)]">
              {formatWord(round.head, state.uppercase)}
            </strong>{' '}
            (da palavra «{formatWord(round.word.label, state.uppercase)}»)
          </p>
          <div className="flex items-center gap-3">
            <WordImage
              id={round.word.img}
              alt={round.word.label}
              className="h-14 w-14 rounded-xl border border-[var(--border)] p-1"
            />
            <span className="font-read text-sm text-[var(--text-muted)]">
              Exemplo:{' '}
              {round.family.slice(0, 3).map((s) => formatWord(s, state.uppercase)).join(', ')}...
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {round.grid.map((tile) => {
            const found = foundIds.includes(tile.id);
            const wrong = wrongIds.includes(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={found || wrong || done}
                onClick={() => handleTap(tile)}
                className={`font-read relative flex h-16 items-center justify-center rounded-2xl border-2 text-2xl font-bold transition-all sm:h-20 ${
                  found
                    ? 'border-emerald-500 bg-[var(--ok-soft)] text-[var(--ok)]'
                    : wrong
                      ? 'border-rose-300 bg-[var(--err-soft)] text-[var(--err)] opacity-60'
                      : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:-translate-y-0.5 hover:border-[var(--accent)]'
                }`}
              >
                {formatWord(tile.s, state.uppercase)}
                {found && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <FeedbackBanner
          feedback={feedback}
          onNext={done ? handleNext : undefined}
          nextLabel={idx + 1 >= rounds.length ? 'Ver resultado' : 'Próxima família'}
        />
      </div>
    </div>
  );
};
