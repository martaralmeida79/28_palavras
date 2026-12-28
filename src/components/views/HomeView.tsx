import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Grid3X3,
  PencilLine,
} from 'lucide-react';
import {
  ALL_ACTIVITIES,
  EXERCISES_META,
  GAMES_META,
  GROUP_META,
  WORDS,
  formatWord,
} from '../../data/words';
import { AppState, RouteId } from '../../types/app';
import { LevelBar } from '../LevelBar';
import { Stars } from '../Stars';
import { WordImage } from '../WordImage';

interface HomeViewProps {
  state: AppState;
  onNavigate: (route: RouteId) => void;
  onOpenWord: (wordId: string) => void;
  onLevelChange: (level: number) => void;
}

const FEATURED_IDS = ['menina', 'casa', 'girafa', 'flor'];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onNavigate,
  onOpenWord,
  onLevelChange,
}) => {
  const exStars = EXERCISES_META.reduce((s, a) => s + (state.stars[a.id] || 0), 0);
  const exMax = EXERCISES_META.length * 3;
  const gmStars = GAMES_META.reduce((s, a) => s + (state.stars[a.id] || 0), 0);
  const gmMax = GAMES_META.length * 3;
  const totalStars = exStars + gmStars;
  const totalMax = ALL_ACTIVITIES.length * 3;
  const studiedCount = state.studiedWords.length;
  const featured = FEATURED_IDS.map((id) => WORDS.find((w) => w.id === id)!).filter(Boolean);

  const navCards: Array<{
    route: RouteId;
    title: string;
    desc: string;
    meta: string;
    Icon: typeof BookOpen;
    soft: string;
    ink: string;
  }> = [
    {
      route: 'learn',
      title: 'Aprender',
      desc: 'Explora cada palavra, ouve as sílabas e descobre novas combinações.',
      meta: `${studiedCount} de 28 lidas`,
      Icon: BookOpen,
      soft: 'var(--g1-soft)',
      ink: 'var(--g1-ink)',
    },
    {
      route: 'exercises',
      title: 'Exercícios',
      desc: 'Som e letra, formar, completar, ordenar sílabas e ditado.',
      meta: `${exStars} de ${exMax} estrelas`,
      Icon: PencilLine,
      soft: 'var(--g2-soft)',
      ink: 'var(--g2-ink)',
    },
    {
      route: 'games',
      title: 'Jogos',
      desc: 'Memória, ligar palavras, adivinhar e caça-sílabas.',
      meta: `${gmStars} de ${gmMax} estrelas`,
      Icon: Gamepad2,
      soft: 'var(--g3-soft)',
      ink: 'var(--g3-ink)',
    },
    {
      route: 'chart',
      title: 'Quadro silábico',
      desc: 'Todas as 28 palavras e famílias silábicas para ouvir e comparar.',
      meta: `${state.level} ativas`,
      Icon: Grid3X3,
      soft: 'var(--g4-soft)',
      ink: 'var(--g4-ink)',
    },
  ];

  return (
    <div className="animate-pop space-y-8">
      {/* Hero */}
      <section className="grid items-center gap-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-5 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            Método das 28 palavras
          </p>
          <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--text)] sm:text-5xl">
            Aprender a ler, uma sílaba de cada vez.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            Descobre as 28 palavras ilustradas em português europeu, ouve cada família silábica e treina com exercícios e jogos ao teu ritmo.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] dark:text-slate-950"
            >
              <span>Começar a aprender</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chart')}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--border)]/60"
            >
              <span>Ver o quadro</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-sm text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2">
              <Stars value={Math.min(3, Math.round((totalStars / Math.max(1, totalMax)) * 3))} size="sm" />
              <span className="tabular-nums font-medium text-[var(--text)]">
                {totalStars}/{totalMax} estrelas
              </span>
            </span>
            <span aria-hidden="true" className="text-[var(--border)]">
              ·
            </span>
            <span className="tabular-nums">{studiedCount}/28 palavras lidas</span>
          </div>
        </div>

        {/* Interactive collage */}
        <div className="paper-dots rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-4 sm:p-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            {featured.map((w) => {
              const g = GROUP_META[w.g];
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onOpenWord(w.id)}
                  className="group flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 text-center transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <WordImage id={w.img} alt={w.label} className="h-20 w-20 sm:h-24 sm:w-24" />
                  <span
                    className="font-read mt-2 text-base font-bold"
                    style={{ color: g.ink }}
                  >
                    {formatWord(w.label, state.uppercase)}
                  </span>
                  <span className="font-read text-xs text-[var(--text-muted)]">
                    {w.syl.map((s) => formatWord(s, state.uppercase)).join('·')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Level control */}
      <LevelBar
        level={state.level}
        uppercase={state.uppercase}
        onChange={onLevelChange}
      />

      {/* Navigation tiles */}
      <section aria-label="Áreas da aplicação">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {navCards.map(({ route, title, desc, meta, Icon, soft, ink }) => (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              className="group flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: soft, color: ink }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[var(--text)]">{title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--text-muted)]">
                {desc}
              </p>
              <div className="mt-4 flex w-full items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-semibold">
                <span className="tabular-nums text-[var(--text-muted)]">{meta}</span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                  Abrir
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
