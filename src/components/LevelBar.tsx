import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { BANK, GROUP_META, WORDS, formatWord } from '../data/words';
import { WordImage } from './WordImage';

interface LevelBarProps {
  level: number;
  uppercase: boolean;
  onChange: (nextLevel: number) => void;
  compact?: boolean;
}

export const LevelBar: React.FC<LevelBarProps> = ({
  level,
  uppercase,
  onChange,
  compact = false,
}) => {
  const currentWord = WORDS[level - 1];
  const group = GROUP_META[currentWord.g];
  const unlockedExtra = BANK.filter((b) => !b.method && b.lvl <= level).length;
  const recent = WORDS.slice(Math.max(0, level - 4), level);

  return (
    <section
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
      aria-label="Nível de leitura"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <label
              htmlFor="level-slider"
              className="text-sm font-semibold text-[var(--text)]"
            >
              Palavras em estudo
            </label>
            <span className="tabular-nums text-sm text-[var(--text-muted)]">
              1 a {level} de 28
            </span>
            <span aria-hidden="true" className="text-[var(--border)]">
              ·
            </span>
            <span className="text-sm font-medium" style={{ color: group.ink }}>
              {group.name}
            </span>
            <span aria-hidden="true" className="text-[var(--border)]">
              ·
            </span>
            <span className="tabular-nums text-sm text-[var(--text-muted)]">
              +{unlockedExtra} palavras extra
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Última palavra incluída:{' '}
            <strong className="font-read font-bold text-[var(--text)]">
              {formatWord(currentWord.label, uppercase)}
            </strong>{' '}
            ({currentWord.n}.ª)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChange(Math.max(2, level - 1))}
            disabled={level <= 2}
            aria-label="Diminuir uma palavra"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] transition-colors hover:bg-[var(--border)]/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>

          <input
            id="level-slider"
            type="range"
            min={2}
            max={28}
            value={level}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-valuetext={`${level} de 28 palavras: até ${currentWord.label}`}
            className="h-2.5 w-full min-w-[120px] max-w-[240px] cursor-pointer appearance-none rounded-full bg-[var(--surface-alt)] accent-[var(--accent)]"
          />

          <button
            type="button"
            onClick={() => onChange(Math.min(28, level + 1))}
            disabled={level >= 28}
            aria-label="Aumentar uma palavra"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] transition-colors hover:bg-[var(--border)]/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3.5">
          <span className="mr-1 text-xs font-medium text-[var(--text-muted)]">
            Mais recentes:
          </span>
          {recent.map((w) => {
            const g = GROUP_META[w.g];
            return (
              <div
                key={w.id}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] py-1 pl-1 pr-2.5"
              >
                <WordImage id={w.img} alt={w.label} className="h-7 w-7 rounded-lg p-0.5" />
                <span className="font-read text-sm font-bold" style={{ color: g.ink }}>
                  {formatWord(w.label, uppercase)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
