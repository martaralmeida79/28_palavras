import React, { useEffect, useState } from 'react';
import {
  Check,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_ACTIVITIES, GROUP_META, WORDS, formatWord } from '../data/words';
import { AppState, SpeechRate, ThemeMode } from '../types/app';
import { VoiceOption, getPortugueseVoices } from '../utils/audio';
import { Stars } from './Stars';

interface SettingsDrawerProps {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onUpdate: (patch: Partial<AppState>) => void;
  onTestVoice: () => void;
  onResetAll: () => void;
}

const RATES: Array<{ value: SpeechRate; label: string }> = [
  { value: 0.65, label: 'Lento' },
  { value: 0.85, label: 'Normal' },
  { value: 1.0, label: 'Rápido' },
];

const THEMES: Array<{ value: ThemeMode; label: string; Icon: typeof Sun }> = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Escuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Monitor },
];

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  state,
  onClose,
  onUpdate,
  onTestVoice,
  onResetAll,
}) => {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    setVoices(getPortugueseVoices());
    const timer = window.setTimeout(() => setVoices(getPortugueseVoices()), 250);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalStars = ALL_ACTIVITIES.reduce((acc, a) => acc + (state.stars[a.id] || 0), 0);
  const maxStars = ALL_ACTIVITIES.length * 3;
  const studiedCount = state.studiedWords.length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="adult-drawer-title"
    >
      <div
        className="animate-pop flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 id="adult-drawer-title" className="text-lg font-bold text-[var(--text)]">
              Área do adulto
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Definições de leitura, áudio e progresso
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar definições"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:bg-[var(--border)]/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Leitura */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Leitura e aspeto
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {THEMES.map(({ value, label, Icon }) => {
                const active = state.theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onUpdate({ theme: value })}
                    className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
                <div>
                  <span className="block text-sm font-medium text-[var(--text)]">
                    Letras maiúsculas
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    Mostrar palavras como MENINA em vez de menina
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={state.uppercase}
                  onChange={(e) => onUpdate({ uppercase: e.target.checked })}
                  className="h-5 w-5 accent-[var(--accent)]"
                />
              </label>

              <div className="border-t border-[var(--border)] pt-2">
                <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
                  <div>
                    <span className="block text-sm font-medium text-[var(--text)]">
                      Pontos entre sílabas
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      Separar sílabas visualmente (ex.: me·ni·na)
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.showSylDots}
                    onChange={(e) => onUpdate({ showSylDots: e.target.checked })}
                    className="h-5 w-5 accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Áudio */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Áudio em português
            </h3>

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
                <span className="text-sm font-medium text-[var(--text)]">
                  Leitura em voz alta
                </span>
                <input
                  type="checkbox"
                  checked={state.sound}
                  onChange={(e) => onUpdate({ sound: e.target.checked })}
                  className="h-5 w-5 accent-[var(--accent)]"
                />
              </label>
              <div className="border-t border-[var(--border)] pt-2">
                <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
                  <span className="text-sm font-medium text-[var(--text)]">
                    Efeitos sonoros suaves
                  </span>
                  <input
                    type="checkbox"
                    checked={state.sfx}
                    onChange={(e) => onUpdate({ sfx: e.target.checked })}
                    className="h-5 w-5 accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                Velocidade da voz
              </span>
              <div className="grid grid-cols-3 gap-2">
                {RATES.map((r) => {
                  const active = state.rate === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => onUpdate({ rate: r.value })}
                      className={`h-10 rounded-xl border text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voice-select"
                className="block text-xs font-medium text-[var(--text-muted)]"
              >
                Voz do navegador
              </label>
              <div className="flex gap-2">
                <select
                  id="voice-select"
                  value={state.voiceURI}
                  onChange={(e) => onUpdate({ voiceURI: e.target.value })}
                  className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--text)]"
                >
                  <option value="">Automática (pt-PT preferida)</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onTestVoice}
                  aria-label="Testar voz"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Testar</span>
                </button>
              </div>
              {voices.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">
                  Este dispositivo não reportou vozes em português. A leitura usa a voz predefinida do sistema.
                </p>
              )}
              {voices.length > 0 && !voices.some((v) => v.isPtPT) && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Não foi encontrada uma voz pt-PT; será usada uma voz portuguesa alternativa.
                </p>
              )}
            </div>
          </section>

          {/* Progresso */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Progresso
              </h3>
              <span className="tabular-nums text-xs text-[var(--text-muted)]">
                {totalStars}/{maxStars} estrelas · {studiedCount}/28 lidas
              </span>
            </div>

            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]">
              {ALL_ACTIVITIES.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                >
                  <span className="font-medium text-[var(--text)]">{act.title}</span>
                  <Stars value={state.stars[act.id] || 0} size="sm" />
                </div>
              ))}
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--text-muted)]">
                Palavras praticadas (até ao nível {state.level})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WORDS.slice(0, state.level).map((w) => {
                  const studied = state.studiedWords.includes(w.id);
                  const st = state.wordStats[w.id];
                  const g = GROUP_META[w.g];
                  return (
                    <span
                      key={w.id}
                      className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold"
                      style={{
                        borderColor: studied ? g.color : 'var(--border)',
                        backgroundColor: studied ? g.soft : 'var(--surface)',
                        color: studied ? g.ink : 'var(--text-muted)',
                      }}
                      title={
                        st
                          ? `${w.label}: ${st.hits} certas, ${st.misses} erros`
                          : `${w.label}`
                      }
                    >
                      {studied && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      <span className="font-read">{formatWord(w.label, state.uppercase)}</span>
                      {st && st.hits + st.misses > 0 && (
                        <span className="tabular-nums opacity-75">
                          {st.hits}/{st.hits + st.misses}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Repor */}
          <section className="border-t border-[var(--border)] pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-[var(--err-soft)] text-sm font-semibold text-[var(--err)] transition-colors hover:bg-rose-100 dark:border-rose-900 dark:hover:bg-rose-950/60"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Recomeçar progresso</span>
              </button>
            ) : (
              <div className="space-y-2.5 rounded-xl border border-rose-400 bg-[var(--err-soft)] p-3.5">
                <p className="text-xs font-medium text-[var(--err)]">
                  Tens a certeza? Isto apaga todas as estrelas, palavras lidas e volta ao nível 6.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="h-10 flex-1 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Sim, apagar tudo
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-10 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
