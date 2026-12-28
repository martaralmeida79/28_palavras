import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GROUP_META,
  VOWELS,
  WORDS,
  extraWordsUnlockedAt,
  formatWord,
  norm,
} from '../../data/words';
import { AppState, GroupId } from '../../types/app';
import { WordImage } from '../WordImage';

interface LearnViewProps {
  state: AppState;
  activeWordId: string;
  onSelectWord: (id: string) => void;
  onToggleStudied: (id: string) => void;
  onUpdateState: (patch: Partial<AppState>) => void;
  onTrainUpTo: (level: number) => void;
  speak: (text: string) => void;
  speakSyls: (syls: string[], onIdx: (i: number) => void) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  state,
  activeWordId,
  onSelectWord,
  onToggleStudied,
  onUpdateState,
  onTrainUpTo,
  speak,
  speakSyls,
  sfx,
}) => {
  const [groupFilter, setGroupFilter] = useState<GroupId | 0>(0);
  const [highlightIdx, setHighlightIdx] = useState<number>(-1);
  const [playingRow, setPlayingRow] = useState<string | null>(null);
  const [activeVowel, setActiveVowel] = useState<number | null>(null);

  const wordIndex = Math.max(
    0,
    WORDS.findIndex((w) => w.id === activeWordId)
  );
  const word = WORDS[wordIndex];
  const group = GROUP_META[word.g];
  const isStudied = state.studiedWords.includes(word.id);
  const unlockedExtras = useMemo(() => extraWordsUnlockedAt(word.n), [word.n]);
  const wordSylSet = useMemo(() => new Set(word.syl.map((s) => norm(s))), [word]);

  const filteredWords = useMemo(
    () => (groupFilter === 0 ? WORDS : WORDS.filter((w) => w.g === groupFilter)),
    [groupFilter]
  );

  useEffect(() => {
    setHighlightIdx(-1);
    setPlayingRow(null);
  }, [word.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' && wordIndex < WORDS.length - 1) {
        onSelectWord(WORDS[wordIndex + 1].id);
      } else if (e.key === 'ArrowLeft' && wordIndex > 0) {
        onSelectWord(WORDS[wordIndex - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wordIndex, onSelectWord]);

  const handleHearSyllables = () => {
    sfx('tap');
    speakSyls(word.syl, (idx) => {
      setHighlightIdx(idx);
      if (idx === -1) {
        // After blending syllables, read the complete word gently
        window.setTimeout(() => {
          if (state.sound) speak(word.label);
        }, 120);
      }
    });
  };

  const handleHearRow = (row: string[], rowKey: string) => {
    const items = row.filter((s) => s !== '-');
    sfx('tap');
    speakSyls(items, (idx) => {
      setPlayingRow(idx === -1 ? null : `${rowKey}:${items[idx]}`);
    });
  };

  return (
    <div className="animate-pop space-y-6">
      {/* Compact toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Aprender</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Toca numa sílaba ou no botão Ouvir para escutar. Usa as setas ← → para avançar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateState({ uppercase: !state.uppercase })}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              state.uppercase
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
            }`}
            title="Alternar entre minúsculas e maiúsculas"
          >
            {state.uppercase ? 'ABC' : 'abc'}
          </button>
          <button
            type="button"
            onClick={() => onUpdateState({ showSylDots: !state.showSylDots })}
            className={`h-10 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              state.showSylDots
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
            }`}
            title="Mostrar ou esconder pontos entre sílabas"
          >
            me·ni·na
          </button>
          <button
            type="button"
            onClick={() => onUpdateState({ sound: !state.sound })}
            aria-label={state.sound ? 'Desligar áudio' : 'Ligar áudio'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          >
            {state.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
          </button>
        </div>
      </div>

      {/* Two-zone lesson stage */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Left: Main Word Card */}
        <div className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span style={{ color: group.ink }}>
              {word.n}.ª palavra · {group.name}
            </span>
            <button
              type="button"
              onClick={() => {
                sfx('tap');
                onToggleStudied(word.id);
              }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                isStudied
                  ? 'border-emerald-500/50 bg-[var(--ok-soft)] text-[var(--ok)]'
                  : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={isStudied ? 3 : 2} />
              <span>{isStudied ? 'Lida' : 'Marcar lida'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => speak(word.label)}
            className="mx-auto my-5 transition-transform hover:scale-[1.03] active:scale-[0.98]"
            aria-label={`Ouvir a palavra ${word.label}`}
          >
            <WordImage
              id={word.img}
              alt={word.label}
              className="h-44 w-44 rounded-2xl border border-[var(--border)] p-4 sm:h-52 sm:w-52"
            />
          </button>

          {/* Word & syllable highlight */}
          <div className="text-center">
            <div
              className="font-read flex flex-wrap items-center justify-center text-4xl font-bold leading-tight tracking-wide sm:text-5xl"
              style={{ color: group.ink }}
            >
              {word.syl.map((s, idx) => {
                const active = highlightIdx === idx;
                return (
                  <React.Fragment key={`${word.id}-${idx}`}>
                    {idx > 0 && state.showSylDots && (
                      <span
                        className="mx-0.5 opacity-35"
                        aria-hidden="true"
                      >
                        ·
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setHighlightIdx(idx);
                        speak(s);
                        window.setTimeout(() => setHighlightIdx(-1), 500);
                      }}
                      className={`rounded-xl px-1.5 py-0.5 transition-transform ${
                        active ? 'animate-bump scale-105 bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-alt)]'
                      }`}
                    >
                      {formatWord(s, state.uppercase)}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {word.syl.length === 1
                ? '1 sílaba'
                : `${word.syl.length} sílabas`}
            </p>
          </div>

          {/* Primary speech actions */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => speak(word.label)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] dark:text-slate-950"
            >
              <Volume2 className="h-4 w-4" />
              <span>Ouvir palavra</span>
            </button>
            <button
              type="button"
              onClick={handleHearSyllables}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            >
              <Play className="h-4 w-4" />
              <span>Por sílabas</span>
            </button>
          </div>

          {/* Prev / Next word */}
          <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={() => onSelectWord(WORDS[Math.max(0, wordIndex - 1)].id)}
              disabled={wordIndex === 0}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--border)]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={() => onTrainUpTo(word.n)}
              className="text-xs font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
            >
              Treinar até aqui
            </button>

            <button
              type="button"
              onClick={() =>
                onSelectWord(WORDS[Math.min(WORDS.length - 1, wordIndex + 1)].id)
              }
              disabled={wordIndex === WORDS.length - 1}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--border)]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Seguinte</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Syllable Families & Unlocked Extra Words */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--text)]">
                Famílias silábicas
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Toca numa vogal para destacar a coluna
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] border-separate border-spacing-1.5">
                <thead>
                  <tr>
                    {VOWELS.map((v, colIdx) => {
                      const selected = activeVowel === colIdx;
                      return (
                        <th key={v} className="p-0">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveVowel(selected ? null : colIdx)
                            }
                            className={`font-read h-9 w-full rounded-lg text-sm font-bold transition-colors ${
                              selected
                                ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                                : 'bg-[var(--surface-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
                            }`}
                          >
                            {formatWord(v, state.uppercase)}
                          </button>
                        </th>
                      );
                    })}
                    <th className="w-11 p-0">
                      <span className="sr-only">Ouvir linha</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {word.rows.map((row, rIdx) => {
                    const rowKey = `${word.id}-r${rIdx}`;
                    return (
                      <tr key={rowKey}>
                        {row.map((syl, cIdx) => {
                          if (syl === '-') {
                            return (
                              <td
                                key={cIdx}
                                className="h-14 rounded-xl bg-[var(--surface-alt)]/50 text-center text-sm text-[var(--border)]"
                              >
                                —
                              </td>
                            );
                          }
                          const isWordSyl = wordSylSet.has(norm(syl));
                          const isPlaying = playingRow === `${rowKey}:${syl}`;
                          const isColHi = activeVowel === cIdx;
                          return (
                            <td key={cIdx} className="p-0">
                              <button
                                type="button"
                                onClick={() => {
                                  sfx('tap');
                                  speak(syl);
                                  setPlayingRow(`${rowKey}:${syl}`);
                                  window.setTimeout(() => setPlayingRow(null), 500);
                                }}
                                style={
                                  isWordSyl
                                    ? {
                                        backgroundColor: group.soft,
                                        borderColor: group.color,
                                        color: group.ink,
                                      }
                                    : undefined
                                }
                                className={`font-read flex h-14 w-full items-center justify-center rounded-xl border-2 text-lg font-bold transition-all sm:text-xl ${
                                  isPlaying ? 'scale-105 shadow-sm' : ''
                                } ${
                                  isWordSyl
                                    ? ''
                                    : isColHi
                                      ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--text)]'
                                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]'
                                }`}
                              >
                                {formatWord(syl, state.uppercase)}
                              </button>
                            </td>
                          );
                        })}
                        <td className="p-0">
                          <button
                            type="button"
                            onClick={() => handleHearRow(row, rowKey)}
                            aria-label="Ouvir toda a família silábica"
                            title="Ouvir linha"
                            className="flex h-14 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Newly unlocked extra words */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="text-base font-bold text-[var(--text)]">
              Novas palavras que já consegues ler
            </h2>
            {unlockedExtras.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Continua a descobrir as próximas palavras para formar novas combinações de sílabas.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {unlockedExtras.map((bw) => (
                  <button
                    key={bw.label}
                    type="button"
                    onClick={() => {
                      sfx('tap');
                      speak(bw.label);
                    }}
                    className="font-read inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 text-base font-bold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                  >
                    <span>
                      {state.showSylDots
                        ? bw.syl.map((s) => formatWord(s, state.uppercase)).join('·')
                        : formatWord(bw.label, state.uppercase)}
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent)] opacity-75" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full 28-word picker */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[var(--text)]">Todas as 28 palavras</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por grupo">
            <button
              type="button"
              onClick={() => setGroupFilter(0)}
              className={`h-9 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                groupFilter === 0
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
              }`}
            >
              Todas (28)
            </button>
            {([1, 2, 3, 4, 5, 6] as GroupId[]).map((gid) => {
              const g = GROUP_META[gid];
              const active = groupFilter === gid;
              return (
                <button
                  key={gid}
                  type="button"
                  onClick={() => setGroupFilter(gid)}
                  style={
                    active
                      ? { backgroundColor: g.soft, borderColor: g.color, color: g.ink }
                      : undefined
                  }
                  className={`h-9 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? ''
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  G{gid}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
          {filteredWords.map((w) => {
            const g = GROUP_META[w.g];
            const active = w.id === word.id;
            const studied = state.studiedWords.includes(w.id);
            const beyondLevel = w.n > state.level;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  onSelectWord(w.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={
                  active
                    ? { borderColor: g.color, backgroundColor: g.soft }
                    : undefined
                }
                className={`relative flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition-all hover:-translate-y-0.5 ${
                  active
                    ? 'shadow-sm'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/60'
                } ${beyondLevel && !active ? 'opacity-65' : ''}`}
              >
                <span className="tabular-nums absolute left-2 top-1.5 text-[10px] font-semibold text-[var(--text-muted)]">
                  {w.n}
                </span>
                {studied && (
                  <span
                    className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white"
                    aria-label="Palavra lida"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                )}
                <WordImage id={w.img} alt={w.label} className="mt-2 h-14 w-14 rounded-lg p-1" />
                <span
                  className="font-read mt-1.5 text-xs font-bold leading-tight"
                  style={{ color: active ? g.ink : 'var(--text)' }}
                >
                  {formatWord(w.label, state.uppercase)}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
