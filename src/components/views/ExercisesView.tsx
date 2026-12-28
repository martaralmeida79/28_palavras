import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Eraser,
  Headphones,
  Keyboard,
  Layers,
  Lightbulb,
  ListOrdered,
  Puzzle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  ALLWORDS,
  BANK,
  EXERCISES_META,
  WORDS,
  distract,
  formatWord,
  methodWordByImg,
  norm,
  rnd,
  shuffle,
  sylPoolFor,
} from '../../data/words';
import { AppState, BankWord, ExerciseId } from '../../types/app';
import { LevelBar } from '../LevelBar';
import { MCOption, MultipleChoice } from '../MultipleChoice';
import { FeedbackBanner, FeedbackState, RoundFinish, RoundHeader } from '../RoundShell';
import { Stars } from '../Stars';
import { WordImage } from '../WordImage';

interface ExercisesViewProps {
  state: AppState;
  onLevelChange: (level: number) => void;
  onToggleSound: () => void;
  onComplete: (id: ExerciseId, stars: number, score: number, total: number) => void;
  onRecordWord: (wordId: string, hit: boolean) => void;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

const ICONS: Record<ExerciseId, typeof Headphones> = {
  som: Headphones,
  formar: Puzzle,
  completar: Sparkles,
  ordenar: ListOrdered,
  ditado: Keyboard,
};

function calcStars(score: number, total: number): number {
  const ratio = score / Math.max(1, total);
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  state,
  onLevelChange,
  onToggleSound,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const [active, setActive] = useState<ExerciseId | null>(null);
  const [runKey, setRunKey] = useState(0);

  const launch = (id: ExerciseId) => {
    sfx('tap');
    setActive(id);
    setRunKey((k) => k + 1);
  };

  if (active === 'som') {
    return (
      <SomExercise
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(s, total) => onComplete('som', calcStars(s, total), s, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'formar') {
    return (
      <FormarExercise
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(s, total) => onComplete('formar', calcStars(s, total), s, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'completar') {
    return (
      <CompletarExercise
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(s, total) => onComplete('completar', calcStars(s, total), s, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'ordenar') {
    return (
      <OrdenarExercise
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(s, total) => onComplete('ordenar', calcStars(s, total), s, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  if (active === 'ditado') {
    return (
      <DitadoExercise
        key={runKey}
        state={state}
        onToggleSound={onToggleSound}
        onExit={() => setActive(null)}
        onReplay={() => setRunKey((k) => k + 1)}
        onComplete={(s, total) => onComplete('ditado', calcStars(s, total), s, total)}
        onRecordWord={onRecordWord}
        speak={speak}
        sfx={sfx}
      />
    );
  }

  return (
    <div className="animate-pop space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Exercícios</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Todos os exercícios usam apenas as palavras e sílabas até ao teu nível atual.
        </p>
      </div>

      <LevelBar
        level={state.level}
        uppercase={state.uppercase}
        onChange={onLevelChange}
        compact
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EXERCISES_META.map((ex) => {
          const Icon = ICONS[ex.id as ExerciseId];
          const stars = state.stars[ex.id] || 0;
          const locked = state.level < ex.minLevel;
          return (
            <button
              key={ex.id}
              type="button"
              disabled={locked}
              onClick={() => launch(ex.id as ExerciseId)}
              className="group flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ backgroundColor: ex.softVar, color: ex.inkVar }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <Stars value={stars} size="sm" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[var(--text)]">{ex.title}</h2>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                {ex.shortDesc}
              </p>
              <div className="mt-4 flex w-full items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-semibold">
                <span className="text-[var(--text-muted)]">
                  {locked ? `Requer nível ${ex.minLevel}` : `Até ${state.level} palavras`}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                  Começar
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

// ---------------- 1. SOM E LETRA ----------------
interface SubExerciseProps {
  state: AppState;
  onToggleSound: () => void;
  onExit: () => void;
  onReplay: () => void;
  onComplete: (score: number, total: number) => void;
  onRecordWord: (wordId: string, hit: boolean) => void;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

interface SomQuestion {
  mode: 'img-syl' | 'syl-img' | 'snd-syl';
  prompt: string;
  wordId: string;
  targetSyl: string;
  img?: string;
  speakText: string;
  options: MCOption[];
}

const SomExercise: React.FC<SubExerciseProps> = ({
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
  const questions = useMemo<SomQuestion[]>(() => {
    const activeWords = WORDS.filter((w) => w.n <= state.level);
    const pool = sylPoolFor(state.level);
    const modes: Array<'img-syl' | 'syl-img' | 'snd-syl'> = ['img-syl', 'syl-img', 'snd-syl'];
    const qs: SomQuestion[] = [];

    for (let i = 0; i < TOTAL; i++) {
      const mode = modes[i % modes.length];
      if (mode === 'img-syl') {
        const w = rnd(activeWords);
        const target = w.syl[0];
        const ds = distract(target, 3, pool);
        const options: MCOption[] = shuffle([target, ...ds]).map((s, idx) => ({
          id: `o-${i}-${idx}-${s}`,
          label: s,
          correct: norm(s) === norm(target),
          speakText: s,
        }));
        qs.push({
          mode,
          prompt: 'Com que sílaba começa esta palavra?',
          wordId: w.id,
          targetSyl: target,
          img: w.img,
          speakText: w.label,
          options,
        });
      } else if (mode === 'syl-img') {
        const w = rnd(activeWords);
        const target = w.syl[0];
        const others = shuffle(
          activeWords.filter((o) => o.id !== w.id && norm(o.syl[0]) !== norm(target))
        ).slice(0, 3);
        // Fallback if level is very small
        const filled = others.length >= 3
          ? others
          : shuffle(activeWords.filter((o) => o.id !== w.id)).slice(0, 3);
        const options: MCOption[] = shuffle([w, ...filled]).map((item, idx) => ({
          id: `o-${i}-${idx}-${item.id}`,
          label: item.label,
          img: item.img,
          correct: item.id === w.id,
          speakText: item.label,
        }));
        qs.push({
          mode,
          prompt: 'Qual imagem começa por esta sílaba?',
          wordId: w.id,
          targetSyl: target,
          speakText: target,
          options,
        });
      } else {
        const target = rnd(pool);
        const ds = distract(target, 3, pool);
        const options: MCOption[] = shuffle([target, ...ds]).map((s, idx) => ({
          id: `o-${i}-${idx}-${s}`,
          label: s,
          correct: norm(s) === norm(target),
          speakText: s,
        }));
        qs.push({
          mode,
          prompt: 'Ouve o som e escolhe a sílaba certa.',
          wordId: '',
          targetSyl: target,
          speakText: target,
          options,
        });
      }
    }
    return qs;
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(TOTAL).fill(null));
  const [finished, setFinished] = useState(false);

  const current = questions[idx];

  useEffect(() => {
    if (!finished && current && current.mode === 'snd-syl' && state.sound) {
      const t = window.setTimeout(() => speak(current.speakText), 180);
      return () => window.clearTimeout(t);
    }
  }, [idx, finished, current, state.sound, speak]);

  const score = results.filter((r) => r === 'ok').length;

  if (finished) {
    return (
      <RoundFinish
        title="Som e letra"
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
      onComplete(score, TOTAL);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Som e letra"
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
          promptLabel={current.prompt}
          layout={current.mode === 'syl-img' ? 'image-grid' : 'text-grid'}
          options={current.options}
          uppercase={state.uppercase}
          soundEnabled={state.sound}
          speak={speak}
          sfx={sfx}
          listenPromptText={current.mode === 'img-syl' ? undefined : current.speakText}
          revealSpeak={current.speakText}
          hero={
            current.mode === 'img-syl' && current.img ? (
              <button
                type="button"
                onClick={() => speak(current.speakText)}
                className="transition-transform hover:scale-105"
                title="Ouvir palavra"
              >
                <WordImage
                  id={current.img}
                  alt={current.speakText}
                  className="h-40 w-40 rounded-2xl border border-[var(--border)] p-3 sm:h-44 sm:w-44"
                />
              </button>
            ) : current.mode === 'snd-syl' ? (
              <button
                type="button"
                onClick={() => speak(current.speakText)}
                className="inline-flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] transition-transform hover:scale-105 active:scale-95"
                aria-label="Repetir som"
              >
                <Volume2 className="h-9 w-9" />
                <span className="text-xs font-semibold">Ouvir</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => speak(current.targetSyl)}
                className="font-read inline-flex h-20 items-center gap-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-8 text-4xl font-bold text-[var(--accent)] transition-transform hover:scale-105"
              >
                <span>{formatWord(current.targetSyl, state.uppercase)}</span>
                <Volume2 className="h-6 w-6 opacity-80" />
              </button>
            )
          }
          onResult={(firstTryOk) => {
            setResults((prev) => {
              const copy = prev.slice();
              copy[idx] = firstTryOk ? 'ok' : 'miss';
              return copy;
            });
            if (current.wordId) onRecordWord(current.wordId, firstTryOk);
          }}
          onNext={handleNext}
          nextLabel={idx + 1 >= TOTAL ? 'Ver resultado' : 'Próxima'}
        />
      </div>
    </div>
  );
};

// ---------------- 2. FORMAR PALAVRAS ----------------
const FormarExercise: React.FC<SubExerciseProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const TOTAL = 3;
  const rounds = useMemo(() => {
    const eligible = BANK.filter((b) => b.lvl <= state.level && b.syl.length >= 2 && b.syl.length <= 4);
    const pool = sylPoolFor(state.level);
    const picked = shuffle(eligible).slice(0, TOTAL);
    return picked.map((target) => {
      const targetNorms = new Set(target.syl.map((s) => norm(s)));
      const extras = shuffle(pool.filter((s) => !targetNorms.has(norm(s)))).slice(
        0,
        Math.max(3, 8 - target.syl.length)
      );
      return {
        target,
        tiles: shuffle([...target.syl, ...extras]).map((s, i) => ({ id: `${i}-${s}`, s })),
      };
    });
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [usedHint, setUsedHint] = useState(false);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(TOTAL).fill(null));
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finished, setFinished] = useState(false);

  const round = rounds[idx];
  const score = results.filter((r) => r === 'ok').length;

  useEffect(() => {
    setSelectedIds([]);
    setUsedHint(false);
    setDone(false);
    setFeedback(null);
  }, [idx]);

  if (!round || finished) {
    return (
      <RoundFinish
        title="Formar palavras"
        score={score}
        total={rounds.length}
        stars={calcStars(score, rounds.length)}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const chosenTiles = selectedIds
    .map((id) => round.tiles.find((t) => t.id === id))
    .filter((t): t is { id: string; s: string } => Boolean(t));
  const builtStr = chosenTiles.map((t) => t.s).join('');

  const handleCheck = () => {
    if (!chosenTiles.length || done) return;
    const builtNorm = norm(builtStr);
    const isTarget = builtNorm === norm(round.target.label);
    const isValidExtra = ALLWORDS.has(builtNorm);

    if (isTarget || isValidExtra) {
      setDone(true);
      sfx('ok');
      speak(builtStr);
      const firstOk = !usedHint;
      setResults((prev) => {
        const copy = prev.slice();
        copy[idx] = firstOk ? 'ok' : 'miss';
        return copy;
      });
      const methodWord = methodWordByImg(round.target.img);
      if (methodWord) onRecordWord(methodWord.id, firstOk);
      setFeedback({
        tone: 'ok',
        text: isTarget
          ? `Fantástico! Formaste «${formatWord(round.target.label, state.uppercase)}».`
          : `Boa! «${formatWord(builtStr, state.uppercase)}» também é uma palavra verdadeira!`,
      });
    } else {
      sfx('try');
      setFeedback({
        tone: 'err',
        text: `«${formatWord(builtStr, state.uppercase)}» não está na nossa lista. Tenta mudar as sílabas.`,
      });
    }
  };

  const handleHint = () => {
    if (done) return;
    setUsedHint(true);
    speak(round.target.label);
    const firstSyl = round.target.syl[0];
    setFeedback({
      tone: 'info',
      text: `Pista: a palavra tem ${round.target.syl.length} sílabas e começa por «${formatWord(firstSyl, state.uppercase)}».`,
    });
  };

  const handleNext = () => {
    if (idx + 1 >= rounds.length) {
      sfx('win');
      setFinished(true);
      onComplete(score, rounds.length);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Formar palavras"
        current={idx}
        total={rounds.length}
        results={results}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div className="text-center">
          <p className="text-lg font-semibold text-[var(--text)]">
            Junta as sílabas para formar uma palavra
          </p>
          {round.target.img ? (
            <button
              type="button"
              onClick={() => speak(round.target.label)}
              className="mx-auto mt-4 block transition-transform hover:scale-105"
            >
              <WordImage
                id={round.target.img}
                alt="Imagem de apoio"
                className="h-36 w-36 rounded-2xl border border-[var(--border)] p-3"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => speak(round.target.label)}
              className="mx-auto mt-4 inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-5 text-sm font-semibold text-[var(--accent)]"
            >
              <Volume2 className="h-4 w-4" />
              <span>Ouvir a palavra escondida</span>
            </button>
          )}
        </div>

        {/* Construction Tray */}
        <div className="mt-6 flex min-h-[76px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-alt)] p-3">
          {chosenTiles.length === 0 ? (
            <span className="text-sm text-[var(--text-muted)]">
              Toca nas sílabas abaixo para montar a palavra
            </span>
          ) : (
            chosenTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                disabled={done}
                onClick={() => setSelectedIds((prev) => prev.filter((x) => x !== tile.id))}
                className="font-read h-12 rounded-xl border-2 border-[var(--accent)] bg-[var(--surface)] px-4 text-2xl font-bold text-[var(--accent)] transition-transform hover:scale-105"
              >
                {formatWord(tile.s, state.uppercase)}
              </button>
            ))
          )}
        </div>

        {/* Syllable Bank */}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {round.tiles.map((tile) => {
            const used = selectedIds.includes(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={used || done}
                onClick={() => {
                  sfx('tap');
                  speak(tile.s);
                  setSelectedIds((prev) => [...prev, tile.id]);
                }}
                className={`font-read h-14 min-w-[68px] rounded-xl border-2 px-4 text-2xl font-bold transition-all ${
                  used
                    ? 'border-transparent bg-[var(--surface-alt)] opacity-30'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:-translate-y-0.5 hover:border-[var(--accent)]'
                }`}
              >
                {formatWord(tile.s, state.uppercase)}
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            disabled={done || chosenTiles.length === 0}
            onClick={() => speak(builtStr)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 text-sm font-semibold text-[var(--text)] disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            <span>Ouvir</span>
          </button>
          <button
            type="button"
            disabled={done || chosenTiles.length === 0}
            onClick={() => {
              setSelectedIds([]);
              setFeedback(null);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 text-sm font-semibold text-[var(--text)] disabled:opacity-40"
          >
            <Eraser className="h-4 w-4" />
            <span>Limpar</span>
          </button>
          <button
            type="button"
            disabled={done}
            onClick={handleHint}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 text-sm font-semibold text-[var(--text)] disabled:opacity-40"
          >
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <span>Pista</span>
          </button>
          <button
            type="button"
            disabled={done || chosenTiles.length === 0}
            onClick={handleCheck}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-40 dark:text-slate-950"
          >
            <Check className="h-4 w-4" />
            <span>Verificar</span>
          </button>
        </div>

        <FeedbackBanner
          feedback={feedback}
          onNext={done ? handleNext : undefined}
          nextLabel={idx + 1 >= rounds.length ? 'Ver resultado' : 'Próxima palavra'}
        />
      </div>
    </div>
  );
};

// ---------------- 3. COMPLETAR PALAVRAS ----------------
const CompletarExercise: React.FC<SubExerciseProps> = ({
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
    const eligible = BANK.filter((b) => b.lvl <= state.level && b.syl.length >= 2);
    const pool = sylPoolFor(state.level);
    return Array.from({ length: TOTAL }, (_, i) => {
      const bw: BankWord = rnd(eligible);
      const gap = Math.floor(Math.random() * bw.syl.length);
      const answer = bw.syl[gap];
      // Reject distractors that accidentally form another valid word
      const ds = distract(answer, 3, pool, (cand) => {
        const test = bw.syl.slice();
        test[gap] = cand;
        return ALLWORDS.has(norm(test.join('')));
      });
      const options: MCOption[] = shuffle([answer, ...ds]).map((s, oIdx) => ({
        id: `c-${i}-${oIdx}-${s}`,
        label: s,
        correct: norm(s) === norm(answer),
        speakText: s,
      }));
      return { bw, gap, answer, options };
    });
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(TOTAL).fill(null));
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const score = results.filter((r) => r === 'ok').length;

  useEffect(() => {
    setAnswered(false);
  }, [idx]);

  if (finished) {
    return (
      <RoundFinish
        title="Completar palavras"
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
      onComplete(score, TOTAL);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Completar palavras"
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
          promptLabel="Que sílaba falta para completar a palavra?"
          options={q.options}
          uppercase={state.uppercase}
          soundEnabled={state.sound}
          speak={speak}
          sfx={sfx}
          listenPromptText={q.bw.label}
          revealSpeak={q.bw.label}
          hero={
            <div className="flex flex-col items-center gap-4">
              {q.bw.img && (
                <button
                  type="button"
                  onClick={() => speak(q.bw.label)}
                  className="transition-transform hover:scale-105"
                >
                  <WordImage
                    id={q.bw.img}
                    alt={q.bw.label}
                    className="h-32 w-32 rounded-2xl border border-[var(--border)] p-2.5 sm:h-36 sm:w-36"
                  />
                </button>
              )}
              <div className="font-read flex flex-wrap items-center justify-center gap-1.5 text-3xl font-bold sm:text-4xl">
                {q.bw.syl.map((s, sIdx) => {
                  const isGap = sIdx === q.gap;
                  if (isGap && !answered) {
                    return (
                      <span
                        key={sIdx}
                        className="inline-flex h-14 min-w-[72px] items-center justify-center rounded-xl border-2 border-dashed border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-[var(--accent)]"
                      >
                        ?
                      </span>
                    );
                  }
                  return (
                    <span
                      key={sIdx}
                      className={`inline-flex h-14 items-center justify-center rounded-xl px-2.5 ${
                        isGap
                          ? 'border-2 border-emerald-500 bg-[var(--ok-soft)] text-[var(--ok)]'
                          : 'bg-[var(--surface-alt)] text-[var(--text)]'
                      }`}
                    >
                      {formatWord(s, state.uppercase)}
                    </span>
                  );
                })}
              </div>
            </div>
          }
          onResult={(firstTryOk) => {
            setAnswered(true);
            setResults((prev) => {
              const copy = prev.slice();
              copy[idx] = firstTryOk ? 'ok' : 'miss';
              return copy;
            });
            const m = methodWordByImg(q.bw.img);
            if (m) onRecordWord(m.id, firstTryOk);
          }}
          onNext={handleNext}
          nextLabel={idx + 1 >= TOTAL ? 'Ver resultado' : 'Próxima'}
        />
      </div>
    </div>
  );
};

// ---------------- 4. ORDENAR SÍLABAS ----------------
const OrdenarExercise: React.FC<SubExerciseProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const TOTAL = 5;
  const questions = useMemo(() => {
    const eligible = BANK.filter((b) => b.lvl <= state.level && b.syl.length >= 2 && b.syl.length <= 4);
    return shuffle(eligible)
      .slice(0, TOTAL)
      .map((bw) => {
        let scrambled = shuffle(bw.syl.map((s, i) => ({ id: `${i}-${s}`, s })));
        if (bw.syl.length > 1 && scrambled.map((x) => x.s).join('') === bw.syl.join('')) {
          scrambled = scrambled.reverse();
        }
        return { bw, scrambled };
      });
  }, [state.level]);

  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(TOTAL).fill(null));
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const score = results.filter((r) => r === 'ok').length;

  useEffect(() => {
    setPlaced([]);
    setTries(0);
    setDone(false);
    setFeedback(null);
  }, [idx]);

  if (!q || finished) {
    return (
      <RoundFinish
        title="Ordenar sílabas"
        score={score}
        total={questions.length}
        stars={calcStars(score, questions.length)}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const placedTiles = placed
    .map((id) => q.scrambled.find((t) => t.id === id))
    .filter((t): t is { id: string; s: string } => Boolean(t));

  const placeTile = (id: string, syl: string) => {
    if (done || placed.includes(id)) return;
    sfx('tap');
    speak(syl);
    const nextPlaced = [...placed, id];
    setPlaced(nextPlaced);

    if (nextPlaced.length === q.bw.syl.length) {
      const attempt = nextPlaced
        .map((pid) => q.scrambled.find((t) => t.id === pid)?.s || '')
        .join('');
      if (norm(attempt) === norm(q.bw.label)) {
        setDone(true);
        sfx('ok');
        speak(q.bw.label);
        const firstOk = tries === 0;
        setResults((prev) => {
          const copy = prev.slice();
          copy[idx] = firstOk ? 'ok' : 'miss';
          return copy;
        });
        const m = methodWordByImg(q.bw.img);
        if (m) onRecordWord(m.id, firstOk);
        setFeedback({
          tone: 'ok',
          text: `Correto! A palavra é «${formatWord(q.bw.label, state.uppercase)}».`,
        });
      } else {
        const nextTries = tries + 1;
        setTries(nextTries);
        sfx('try');
        if (nextTries >= 3) {
          setDone(true);
          setResults((prev) => {
            const copy = prev.slice();
            copy[idx] = 'miss';
            return copy;
          });
          const m = methodWordByImg(q.bw.img);
          if (m) onRecordWord(m.id, false);
          speak(q.bw.label);
          setFeedback({
            tone: 'info',
            text: `A ordem certa é «${q.bw.syl.map((s) => formatWord(s, state.uppercase)).join('·')}».`,
          });
        } else {
          setFeedback({
            tone: 'err',
            text: 'Ainda não está na ordem certa. Toca numa sílaba para a tirar e tenta outra vez.',
          });
        }
      }
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      sfx('win');
      setFinished(true);
      onComplete(score, questions.length);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Ordenar sílabas"
        current={idx}
        total={questions.length}
        results={results}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div className="text-center">
          <p className="text-lg font-semibold text-[var(--text)]">
            Põe as sílabas na ordem certa
          </p>
          {q.bw.img ? (
            <button
              type="button"
              onClick={() => speak(q.bw.label)}
              className="mx-auto mt-4 block transition-transform hover:scale-105"
            >
              <WordImage
                id={q.bw.img}
                alt={q.bw.label}
                className="h-36 w-36 rounded-2xl border border-[var(--border)] p-3"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => speak(q.bw.label)}
              className="mx-auto mt-4 inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-5 text-sm font-semibold text-[var(--accent)]"
            >
              <Volume2 className="h-4 w-4" />
              <span>Ouvir a palavra</span>
            </button>
          )}
        </div>

        {/* Target slots */}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {q.bw.syl.map((_, slotIdx) => {
            const tile = placedTiles[slotIdx];
            return (
              <button
                key={slotIdx}
                type="button"
                disabled={!tile || done}
                onClick={() => {
                  if (!tile) return;
                  setPlaced((prev) => prev.filter((x) => x !== tile.id));
                  setFeedback(null);
                }}
                className={`font-read flex h-16 min-w-[78px] items-center justify-center rounded-xl border-2 px-4 text-2xl font-bold transition-all ${
                  tile
                    ? done
                      ? 'border-emerald-500 bg-[var(--ok-soft)] text-[var(--ok)]'
                      : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] hover:scale-105'
                    : 'border-dashed border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)]'
                }`}
              >
                {tile ? formatWord(tile.s, state.uppercase) : slotIdx + 1}
              </button>
            );
          })}
        </div>

        {/* Scrambled tray */}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {q.scrambled.map((tile) => {
            const used = placed.includes(tile.id);
            return (
              <button
                key={tile.id}
                type="button"
                disabled={used || done}
                onClick={() => placeTile(tile.id, tile.s)}
                className={`font-read h-14 min-w-[78px] rounded-xl border-2 px-4 text-2xl font-bold transition-all ${
                  used
                    ? 'border-transparent bg-[var(--surface-alt)] opacity-30'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:-translate-y-0.5 hover:border-[var(--accent)]'
                }`}
              >
                {formatWord(tile.s, state.uppercase)}
              </button>
            );
          })}
        </div>

        <FeedbackBanner
          feedback={feedback}
          onNext={done ? handleNext : undefined}
          nextLabel={idx + 1 >= questions.length ? 'Ver resultado' : 'Próxima palavra'}
        />
      </div>
    </div>
  );
};

// ---------------- 5. DITADO (NOVO!) ----------------
const DitadoExercise: React.FC<SubExerciseProps> = ({
  state,
  onToggleSound,
  onExit,
  onReplay,
  onComplete,
  onRecordWord,
  speak,
  sfx,
}) => {
  const TOTAL = 5;
  const words = useMemo(() => {
    const active = WORDS.filter((w) => w.n <= state.level);
    return shuffle(active).slice(0, Math.min(TOTAL, active.length));
  }, [state.level]);

  const [mode, setMode] = useState<'type' | 'syl'>('syl');
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<Array<'ok' | 'miss' | null>>(Array(words.length).fill(null));
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finished, setFinished] = useState(false);

  const word = words[idx];
  const score = results.filter((r) => r === 'ok').length;

  const sylTiles = useMemo(() => {
    if (!word) return [];
    const pool = sylPoolFor(state.level);
    const own = new Set(word.syl.map((s) => norm(s)));
    const distractors = shuffle(pool.filter((s) => !own.has(norm(s)))).slice(
      0,
      Math.max(3, 6 - word.syl.length)
    );
    return shuffle([...word.syl, ...distractors]).map((s, i) => ({ id: `${idx}-${i}-${s}`, s }));
  }, [word, idx, state.level]);

  useEffect(() => {
    setInput('');
    setSelectedIds([]);
    setTries(0);
    setDone(false);
    setFeedback(null);
    if (word && !finished && state.sound) {
      const t = window.setTimeout(() => speak(word.label), 220);
      return () => window.clearTimeout(t);
    }
  }, [idx, word, finished, state.sound, speak]);

  if (!word || finished) {
    return (
      <RoundFinish
        title="Ditado"
        score={score}
        total={words.length}
        stars={calcStars(score, words.length)}
        onReplay={onReplay}
        onBack={onExit}
      />
    );
  }

  const chosenText =
    mode === 'type'
      ? input.trim()
      : selectedIds
          .map((id) => sylTiles.find((t) => t.id === id)?.s || '')
          .join('');

  const handleCheck = () => {
    if (done || !chosenText) return;
    if (norm(chosenText) === norm(word.label)) {
      setDone(true);
      sfx('ok');
      speak(word.label);
      const firstOk = tries === 0;
      setResults((prev) => {
        const copy = prev.slice();
        copy[idx] = firstOk ? 'ok' : 'miss';
        return copy;
      });
      onRecordWord(word.id, firstOk);
      setFeedback({
        tone: 'ok',
        text: `Muito bem! Escreveste «${formatWord(word.label, state.uppercase)}».`,
      });
    } else {
      const nextTries = tries + 1;
      setTries(nextTries);
      sfx('try');
      if (nextTries >= 2) {
        setDone(true);
        setResults((prev) => {
          const copy = prev.slice();
          copy[idx] = 'miss';
          return copy;
        });
        onRecordWord(word.id, false);
        speak(word.label);
        setFeedback({
          tone: 'info',
          text: `Escreve-se «${formatWord(word.label, state.uppercase)}».`,
        });
      } else {
        setFeedback({
          tone: 'err',
          text: `Ouve de novo. Dica: começa por «${formatWord(word.syl[0], state.uppercase)}».`,
        });
      }
    }
  };

  const handleNext = () => {
    if (idx + 1 >= words.length) {
      sfx('win');
      setFinished(true);
      onComplete(score, words.length);
    } else {
      setIdx((n) => n + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <RoundHeader
        title="Ditado"
        current={idx}
        total={words.length}
        results={results}
        sound={state.sound}
        onToggleSound={onToggleSound}
        onExit={onExit}
        extra={
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('syl');
                setSelectedIds([]);
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                mode === 'syl'
                  ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Sílabas</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('type');
                setInput('');
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                mode === 'type'
                  ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>Teclado</span>
            </button>
          </div>
        }
      />

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-lg font-semibold text-[var(--text)]">
            Ouve a palavra e escreve-a
          </p>
          <button
            type="button"
            onClick={() => speak(word.label)}
            className="inline-flex h-20 items-center gap-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-8 text-base font-semibold text-[var(--accent)] transition-transform hover:scale-105 active:scale-95"
          >
            <Volume2 className="h-7 w-7" />
            <span>Ouvir palavra</span>
          </button>
          {done && (
            <WordImage
              id={word.img}
              alt={word.label}
              className="animate-pop h-28 w-28 rounded-2xl border border-[var(--border)] p-2"
            />
          )}
        </div>

        {mode === 'type' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCheck();
            }}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={input}
              disabled={done}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escreve aqui..."
              autoComplete="off"
              spellCheck={false}
              className="font-read h-14 flex-1 rounded-xl border-2 border-[var(--border)] bg-[var(--surface-alt)] px-4 text-center text-2xl font-bold text-[var(--text)] focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={done || !input.trim()}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-40 dark:text-slate-950"
            >
              <Check className="h-4 w-4" />
              <span>Verificar</span>
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex min-h-[68px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-alt)] p-3">
              {selectedIds.length === 0 ? (
                <span className="text-sm text-[var(--text-muted)]">
                  Escolhe as sílabas que ouves
                </span>
              ) : (
                selectedIds.map((id) => {
                  const tile = sylTiles.find((t) => t.id === id);
                  if (!tile) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedIds((prev) => prev.filter((x) => x !== id))}
                      className="font-read h-12 rounded-xl border-2 border-[var(--accent)] bg-[var(--surface)] px-4 text-2xl font-bold text-[var(--accent)]"
                    >
                      {formatWord(tile.s, state.uppercase)}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              {sylTiles.map((tile) => {
                const used = selectedIds.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used || done}
                    onClick={() => {
                      sfx('tap');
                      speak(tile.s);
                      setSelectedIds((prev) => [...prev, tile.id]);
                    }}
                    className={`font-read h-14 min-w-[72px] rounded-xl border-2 px-4 text-2xl font-bold transition-all ${
                      used
                        ? 'border-transparent bg-[var(--surface-alt)] opacity-30'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:-translate-y-0.5 hover:border-[var(--accent)]'
                    }`}
                  >
                    {formatWord(tile.s, state.uppercase)}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center gap-2.5">
              <button
                type="button"
                disabled={done || selectedIds.length === 0}
                onClick={() => setSelectedIds([])}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 text-sm font-semibold text-[var(--text)] disabled:opacity-40"
              >
                <Eraser className="h-4 w-4" />
                <span>Limpar</span>
              </button>
              <button
                type="button"
                disabled={done || selectedIds.length === 0}
                onClick={handleCheck}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-40 dark:text-slate-950"
              >
                <Check className="h-4 w-4" />
                <span>Verificar</span>
              </button>
            </div>
          </div>
        )}

        <FeedbackBanner
          feedback={feedback}
          onNext={done ? handleNext : undefined}
          nextLabel={idx + 1 >= words.length ? 'Ver resultado' : 'Próxima palavra'}
        />
      </div>
    </div>
  );
};
