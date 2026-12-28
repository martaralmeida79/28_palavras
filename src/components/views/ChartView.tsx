import React, { useMemo, useState } from 'react';
import { Check, Search, Volume2 } from 'lucide-react';
import { GROUP_META, VOWELS, WORDS, formatWord, norm } from '../../data/words';
import { AppState, GroupId } from '../../types/app';
import { WordImage } from '../WordImage';

interface ChartViewProps {
  state: AppState;
  onOpenWord: (id: string) => void;
  onUpdateState: (patch: Partial<AppState>) => void;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
}

export const ChartView: React.FC<ChartViewProps> = ({
  state,
  onOpenWord,
  onUpdateState,
  speak,
  sfx,
}) => {
  const [groupFilter, setGroupFilter] = useState<GroupId | 0>(0);
  const [search, setSearch] = useState('');
  const [activeVowel, setActiveVowel] = useState<number | null>(null);
  const [onlyActiveLevel, setOnlyActiveLevel] = useState(false);

  const visibleWords = useMemo(() => {
    const q = norm(search.trim());
    return WORDS.filter((w) => {
      if (groupFilter !== 0 && w.g !== groupFilter) return false;
      if (onlyActiveLevel && w.n > state.level) return false;
      if (!q) return true;
      if (norm(w.label).includes(q)) return true;
      return w.rows.some((r) => r.some((s) => s !== '-' && norm(s).includes(q)));
    });
  }, [groupFilter, onlyActiveLevel, search, state.level]);

  return (
    <div className="animate-pop space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Quadro silábico</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Toca em qualquer palavra ou sílaba para ouvir. As palavras acima do nível {state.level} aparecem mais suaves.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUpdateState({ uppercase: !state.uppercase })}
          className={`h-10 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
            state.uppercase
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
          }`}
        >
          {state.uppercase ? 'MAIÚSCULAS' : 'minúsculas'}
        </button>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Procurar palavra ou sílaba..."
            aria-label="Procurar palavra ou sílaba"
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]/70"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setGroupFilter(0)}
            className={`h-9 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              groupFilter === 0
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)]'
            }`}
          >
            Todos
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
                    : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)]'
                }`}
              >
                G{gid}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setOnlyActiveLevel((v) => !v)}
            className={`ml-1 h-9 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              onlyActiveLevel
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-muted)]'
            }`}
          >
            Só até {state.level}
          </button>
        </div>
      </div>

      {/* Interactive Syllabic Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full min-w-[640px] border-collapse">
          <thead className="sticky top-0 z-10 bg-[var(--surface)] shadow-[0_1px_0_var(--border)]">
            <tr>
              <th className="w-48 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Palavra
              </th>
              {VOWELS.map((v, colIdx) => {
                const selected = activeVowel === colIdx;
                return (
                  <th key={v} className="px-1.5 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveVowel(selected ? null : colIdx)}
                      className={`font-read h-9 w-full max-w-[96px] rounded-lg text-sm font-bold transition-colors ${
                        selected
                          ? 'bg-[var(--accent)] text-white dark:text-slate-950'
                          : 'bg-[var(--surface-alt)] text-[var(--text)] hover:bg-[var(--border)]/60'
                      }`}
                    >
                      {formatWord(v, state.uppercase)}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {visibleWords.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm text-[var(--text-muted)]">
                  Nenhuma palavra corresponde à pesquisa.
                </td>
              </tr>
            ) : (
              visibleWords.map((w) => {
                const g = GROUP_META[w.g];
                const dimmed = w.n > state.level;
                const studied = state.studiedWords.includes(w.id);
                const sylSet = new Set(w.syl.map((s) => norm(s)));

                return (
                  <tr
                    key={w.id}
                    className={`transition-opacity ${dimmed ? 'opacity-45 hover:opacity-85' : ''}`}
                  >
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenWord(w.id)}
                          className="shrink-0 transition-transform hover:scale-105"
                          title={`Abrir lição de ${w.label}`}
                        >
                          <WordImage
                            id={w.img}
                            alt={w.label}
                            className="h-12 w-12 rounded-xl border border-[var(--border)] p-1"
                          />
                        </button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="tabular-nums text-[11px] font-medium text-[var(--text-muted)]">
                              {w.n}.
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                sfx('tap');
                                speak(w.label);
                              }}
                              className="font-read inline-flex items-center gap-1 text-base font-bold hover:underline"
                              style={{ color: g.ink }}
                            >
                              {formatWord(w.label, state.uppercase)}
                              <Volume2 className="h-3.5 w-3.5 opacity-60" />
                            </button>
                            {studied && (
                              <span
                                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white"
                                title="Palavra lida"
                              >
                                <Check className="h-2.5 w-2.5" strokeWidth={3} />
                              </span>
                            )}
                          </div>
                          <span className="font-read text-xs text-[var(--text-muted)]">
                            {w.syl.map((s) => formatWord(s, state.uppercase)).join('·')}
                          </span>
                        </div>
                      </div>
                    </td>

                    {VOWELS.map((_, colIdx) => {
                      const colHi = activeVowel === colIdx;
                      return (
                        <td
                          key={colIdx}
                          className={`px-1.5 py-2.5 text-center align-middle transition-colors ${
                            colHi ? 'bg-[var(--accent-soft)]/50' : ''
                          }`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            {w.rows.map((row, rIdx) => {
                              const syl = row[colIdx];
                              if (syl === '-') {
                                return (
                                  <span
                                    key={rIdx}
                                    className="flex h-8 w-full max-w-[96px] items-center justify-center text-xs text-[var(--border)]"
                                  >
                                    —
                                  </span>
                                );
                              }
                              const inWord = sylSet.has(norm(syl));
                              return (
                                <button
                                  key={rIdx}
                                  type="button"
                                  onClick={() => {
                                    sfx('tap');
                                    speak(syl);
                                  }}
                                  style={
                                    inWord
                                      ? {
                                          backgroundColor: g.soft,
                                          color: g.ink,
                                          borderColor: g.color,
                                        }
                                      : undefined
                                  }
                                  className={`font-read flex h-9 w-full max-w-[96px] items-center justify-center rounded-lg border text-sm font-bold transition-transform hover:scale-[1.04] active:scale-95 ${
                                    inWord
                                      ? ''
                                      : 'border-transparent bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)]/60'
                                  }`}
                                >
                                  {formatWord(syl, state.uppercase)}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
