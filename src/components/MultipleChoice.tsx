import React, { useEffect, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { FeedbackBanner, FeedbackState } from './RoundShell';
import { WordImage } from './WordImage';
import { formatWord } from '../data/words';

export interface MCOption {
  id: string;
  label: string;
  img?: string | null;
  correct: boolean;
  speakText?: string;
}

interface MultipleChoiceProps {
  promptLabel: string;
  hero?: React.ReactNode;
  options: MCOption[];
  layout?: 'text-grid' | 'image-grid';
  uppercase: boolean;
  soundEnabled: boolean;
  speak: (text: string) => void;
  sfx: (kind: 'ok' | 'try' | 'win' | 'tap') => void;
  onResult: (firstTryOk: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
  maxTries?: number;
  revealSpeak?: string;
  listenPromptText?: string;
}

export const MultipleChoice: React.FC<MultipleChoiceProps> = ({
  promptLabel,
  hero,
  options,
  layout = 'text-grid',
  uppercase,
  soundEnabled,
  speak,
  sfx,
  onResult,
  onNext,
  nextLabel,
  maxTries = 2,
  revealSpeak,
  listenPromptText,
}) => {
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [rightId, setRightId] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const choose = (opt: MCOption) => {
    if (done || wrongIds.includes(opt.id)) return;
    if (opt.correct) {
      setDone(true);
      setRightId(opt.id);
      sfx('ok');
      const correctSpeak = revealSpeak || opt.speakText || opt.label;
      if (soundEnabled) speak(correctSpeak);
      setFeedback({
        tone: 'ok',
        text: `Muito bem! É «${formatWord(opt.label, uppercase)}».`,
      });
      onResult(tries === 0);
    } else {
      const nextTries = tries + 1;
      setTries(nextTries);
      setWrongIds((prev) => [...prev, opt.id]);
      setShakeId(opt.id);
      window.setTimeout(() => setShakeId(null), 380);
      sfx('try');

      if (nextTries >= maxTries) {
        const right = options.find((o) => o.correct);
        setDone(true);
        if (right) setRightId(right.id);
        setFeedback({
          tone: 'info',
          text: right
            ? `A resposta certa é «${formatWord(right.label, uppercase)}».`
            : 'Vamos passar à próxima.',
        });
        if (soundEnabled && (revealSpeak || right)) {
          speak(revealSpeak || right?.speakText || right?.label || '');
        }
        onResult(false);
      } else {
        setFeedback({
          tone: 'err',
          text: 'Quase! Ouve bem e tenta outra vez.',
        });
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (done && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNext();
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < options.length) {
        choose(options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const gridCols =
    layout === 'image-grid'
      ? 'grid-cols-2 sm:grid-cols-4'
      : options.length === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="animate-pop">
      <div className="flex flex-wrap items-center justify-center gap-3 text-center">
        <p className="text-lg font-semibold text-[var(--text)] sm:text-xl">{promptLabel}</p>
        {listenPromptText && (
          <button
            type="button"
            onClick={() => speak(listenPromptText)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
          >
            <Volume2 className="h-4 w-4 text-[var(--accent)]" />
            <span>Ouvir</span>
          </button>
        )}
      </div>

      {hero && <div className="my-5 flex justify-center">{hero}</div>}

      <div className={`mt-5 grid gap-3 sm:gap-4 ${gridCols}`}>
        {options.map((opt, idx) => {
          const isWrong = wrongIds.includes(opt.id);
          const isRight = rightId === opt.id;
          const isShaking = shakeId === opt.id;

          let cardClass =
            'relative flex flex-col items-center justify-center rounded-2xl border-2 p-4 transition-all ';
          if (isRight) {
            cardClass += 'border-emerald-500 bg-[var(--ok-soft)] text-[var(--ok)]';
          } else if (isWrong) {
            cardClass +=
              'border-rose-400 bg-[var(--err-soft)] text-[var(--err)] opacity-75 cursor-not-allowed';
          } else if (done) {
            cardClass += 'border-[var(--border)] bg-[var(--surface)] opacity-50 cursor-default';
          } else {
            cardClass +=
              'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 cursor-pointer';
          }
          if (isShaking) cardClass += ' animate-shake';

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => choose(opt)}
              disabled={done || isWrong}
              className={`${cardClass} ${layout === 'image-grid' ? 'min-h-[150px]' : 'min-h-[76px]'}`}
            >
              <span className="absolute left-2.5 top-2 hidden text-[11px] font-medium text-[var(--text-muted)] opacity-50 sm:inline">
                {idx + 1}
              </span>
              {isRight && (
                <span
                  className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
              {isWrong && (
                <span
                  className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white"
                  aria-hidden="true"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}

              {layout === 'image-grid' && opt.img ? (
                <>
                  <WordImage id={opt.img} alt={opt.label} className="h-24 w-24 sm:h-28 sm:w-28" />
                  {done && (
                    <span className="font-read mt-2 text-base font-bold">
                      {formatWord(opt.label, uppercase)}
                    </span>
                  )}
                </>
              ) : (
                <span className="font-read text-2xl font-bold tracking-wide sm:text-3xl">
                  {formatWord(opt.label, uppercase)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <FeedbackBanner
        feedback={feedback}
        onNext={done ? onNext : undefined}
        nextLabel={nextLabel}
      />
    </div>
  );
};
