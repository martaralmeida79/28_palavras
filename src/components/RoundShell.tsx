import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
  Info,
} from 'lucide-react';
import { Stars } from './Stars';

export interface FeedbackState {
  tone: 'ok' | 'err' | 'info';
  text: string;
}

interface RoundHeaderProps {
  title: string;
  current: number;
  total: number;
  results: Array<'ok' | 'miss' | null>;
  sound: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  extra?: React.ReactNode;
}

export const RoundHeader: React.FC<RoundHeaderProps> = ({
  title,
  current,
  total,
  results,
  sound,
  onToggleSound,
  onExit,
  extra,
}) => {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-alt)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">{title}</h2>
          <p className="tabular-nums text-xs text-[var(--text-muted)]">
            Ronda {Math.min(current + 1, total)} de {total}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {extra}
        <div className="flex items-center gap-1.5" aria-label="Progresso da ronda">
          {Array.from({ length: total }, (_, idx) => {
            const res = results[idx];
            const isNow = idx === current;
            let cls = 'h-2.5 w-2.5 rounded-full transition-all ';
            if (res === 'ok') cls += 'bg-emerald-500';
            else if (res === 'miss') cls += 'bg-rose-400';
            else if (isNow) cls += 'w-6 bg-[var(--accent)]';
            else cls += 'bg-[var(--border)]';
            return <span key={idx} className={cls} />;
          })}
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={sound ? 'Desligar leitura em voz alta' : 'Ligar leitura em voz alta'}
          title={sound ? 'Som ligado' : 'Som desligado'}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--surface-alt)]"
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
        </button>
      </div>
    </div>
  );
};

interface FeedbackBannerProps {
  feedback: FeedbackState | null;
  onNext?: () => void;
  nextLabel?: string;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  feedback,
  onNext,
  nextLabel = 'Próxima',
}) => {
  if (!feedback) return <div className="min-h-[56px]" />;

  const styleMap = {
    ok: {
      bg: 'bg-[var(--ok-soft)] border-emerald-500/30',
      text: 'text-[var(--ok)]',
      Icon: CheckCircle2,
    },
    err: {
      bg: 'bg-[var(--err-soft)] border-rose-500/30',
      text: 'text-[var(--err)]',
      Icon: XCircle,
    },
    info: {
      bg: 'bg-[var(--warn-soft)] border-amber-500/30',
      text: 'text-[var(--warn)]',
      Icon: Info,
    },
  }[feedback.tone];

  const { Icon } = styleMap;

  return (
    <div
      className={`animate-pop mt-5 flex min-h-[56px] flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${styleMap.bg}`}
      role="status"
      aria-live="polite"
    >
      <div className={`flex items-center gap-2.5 text-sm font-semibold sm:text-base ${styleMap.text}`}>
        <Icon className="h-5 w-5 shrink-0" />
        <span>{feedback.text}</span>
      </div>
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] dark:text-slate-950"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

interface RoundFinishProps {
  title: string;
  score: number;
  total: number;
  stars: number;
  message?: string;
  onReplay: () => void;
  onBack: () => void;
}

export const RoundFinish: React.FC<RoundFinishProps> = ({
  title,
  score,
  total,
  stars,
  message,
  onReplay,
  onBack,
}) => {
  const defaultMsg =
    stars === 3
      ? 'Excelente trabalho! Lê muito bem.'
      : stars === 2
        ? 'Muito bem! Mais um pouco de prática e ficas imbatível.'
        : 'Bom começo! Tenta outra vez para ganhar mais estrelas.';

  return (
    <div className="animate-pop mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center sm:px-10">
      <div className="flex justify-center">
        <Stars value={stars} size="lg" />
      </div>
      <h2 className="mt-4 text-2xl font-bold text-[var(--text)] sm:text-3xl">{title}</h2>
      <p className="tabular-nums mt-2 text-lg font-semibold text-[var(--accent)]">
        {score} de {total} certas
      </p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-muted)]">
        {message || defaultMsg}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] dark:text-slate-950"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Jogar outra vez</span>
        </button>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-6 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--border)]/60"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Escolher atividade</span>
        </button>
      </div>
    </div>
  );
};
