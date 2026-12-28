import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  Grid3X3,
  Home,
  PencilLine,
  SlidersHorizontal,
} from 'lucide-react';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ChartView } from './components/views/ChartView';
import { ExercisesView } from './components/views/ExercisesView';
import { GamesView } from './components/views/GamesView';
import { HomeView } from './components/views/HomeView';
import { LearnView } from './components/views/LearnView';
import { WORDS } from './data/words';
import { ActivityId, AppState, RouteId } from './types/app';
import { cancelSpeech, playSfx, speakSequence, speakText } from './utils/audio';
import { DEFAULT_STATE, clearState, loadState, saveState } from './utils/storage';

const NAV_ITEMS: Array<{ id: RouteId; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'Início', Icon: Home },
  { id: 'learn', label: 'Aprender', Icon: BookOpen },
  { id: 'exercises', label: 'Exercícios', Icon: PencilLine },
  { id: 'games', label: 'Jogos', Icon: Gamepad2 },
  { id: 'chart', label: 'Quadro', Icon: Grid3X3 },
];

function readHashRoute(): RouteId {
  const hash = window.location.hash.replace('#', '').split('/')[0];
  if (hash === 'learn' || hash === 'exercises' || hash === 'games' || hash === 'chart') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [route, setRoute] = useState<RouteId>(() =>
    typeof window !== 'undefined' ? readHashRoute() : 'home'
  );
  const [activeWordId, setActiveWordId] = useState<string>(WORDS[0].id);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persist changes to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply light/dark theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = state.theme === 'dark' || (state.theme === 'system' && mq.matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    if (state.theme === 'system') {
      mq.addEventListener?.('change', apply);
      return () => mq.removeEventListener?.('change', apply);
    }
  }, [state.theme]);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const onHash = () => {
      cancelSpeech();
      setRoute(readHashRoute());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const updateState = useCallback((patch: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const navigate = useCallback((nextRoute: RouteId) => {
    cancelSpeech();
    setRoute(nextRoute);
    window.location.hash = nextRoute === 'home' ? '' : nextRoute;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openWord = useCallback(
    (wordId: string) => {
      cancelSpeech();
      setActiveWordId(wordId);
      navigate('learn');
    },
    [navigate]
  );

  const speak = useCallback(
    (text: string) => {
      speakText(text, {
        enabled: state.sound,
        rate: state.rate,
        voiceURI: state.voiceURI,
      });
    },
    [state.sound, state.rate, state.voiceURI]
  );

  const speakSyls = useCallback(
    (syls: string[], onIdx: (i: number) => void) => {
      speakSequence(syls, {
        enabled: state.sound,
        rate: state.rate,
        voiceURI: state.voiceURI,
        onIndex: onIdx,
      });
    },
    [state.sound, state.rate, state.voiceURI]
  );

  const sfx = useCallback(
    (kind: 'ok' | 'try' | 'win' | 'tap') => {
      playSfx(kind, state.sfx);
    },
    [state.sfx]
  );

  const handleToggleStudied = useCallback((wordId: string) => {
    setState((prev) => {
      const exists = prev.studiedWords.includes(wordId);
      return {
        ...prev,
        studiedWords: exists
          ? prev.studiedWords.filter((id) => id !== wordId)
          : [...prev.studiedWords, wordId],
      };
    });
  }, []);

  const handleRecordWord = useCallback((wordId: string, hit: boolean) => {
    setState((prev) => {
      const current = prev.wordStats[wordId] || { hits: 0, misses: 0 };
      return {
        ...prev,
        wordStats: {
          ...prev.wordStats,
          [wordId]: {
            hits: current.hits + (hit ? 1 : 0),
            misses: current.misses + (hit ? 0 : 1),
          },
        },
      };
    });
  }, []);

  const handleCompleteActivity = useCallback(
    (id: ActivityId, stars: number, score: number) => {
      setState((prev) => ({
        ...prev,
        totalRounds: prev.totalRounds + 1,
        stars: {
          ...prev.stars,
          [id]: Math.max(prev.stars[id] || 0, stars),
        },
        bestScores: {
          ...prev.bestScores,
          [id]: Math.max(prev.bestScores[id] || 0, score),
        },
      }));
    },
    []
  );

  const handleResetAll = useCallback(() => {
    cancelSpeech();
    clearState();
    setState({ ...DEFAULT_STATE });
    setActiveWordId(WORDS[0].id);
    setSettingsOpen(false);
    navigate('home');
  }, [navigate]);

  const handleTrainUpTo = useCallback(
    (level: number) => {
      updateState({ level: Math.max(2, Math.min(28, level)) });
      navigate('exercises');
    },
    [updateState, navigate]
  );

  const handleTestVoice = useCallback(() => {
    speakText('Olá! Vamos aprender a ler com as 28 palavras.', {
      enabled: true,
      force: true,
      rate: state.rate,
      voiceURI: state.voiceURI,
    });
  }, [state.rate, state.voiceURI]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] font-read text-sm font-bold text-white dark:text-slate-950">
              28
            </span>
            <span className="text-base font-bold tracking-tight text-[var(--text)]">
              As 28 Palavras
            </span>
          </button>

          {/* Zone 2: Primary nav (desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single utility action */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[var(--accent)]" />
            <span>Adultos</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        {route === 'home' && (
          <HomeView
            state={state}
            onNavigate={navigate}
            onOpenWord={openWord}
            onLevelChange={(level) => updateState({ level })}
          />
        )}

        {route === 'learn' && (
          <LearnView
            state={state}
            activeWordId={activeWordId}
            onSelectWord={(id) => {
              cancelSpeech();
              setActiveWordId(id);
            }}
            onToggleStudied={handleToggleStudied}
            onUpdateState={updateState}
            onTrainUpTo={handleTrainUpTo}
            speak={speak}
            speakSyls={speakSyls}
            sfx={sfx}
          />
        )}

        {route === 'exercises' && (
          <ExercisesView
            state={state}
            onLevelChange={(level) => updateState({ level })}
            onToggleSound={() => updateState({ sound: !state.sound })}
            onComplete={handleCompleteActivity}
            onRecordWord={handleRecordWord}
            speak={speak}
            sfx={sfx}
          />
        )}

        {route === 'games' && (
          <GamesView
            state={state}
            onLevelChange={(level) => updateState({ level })}
            onToggleSound={() => updateState({ sound: !state.sound })}
            onComplete={handleCompleteActivity}
            onRecordWord={handleRecordWord}
            speak={speak}
            sfx={sfx}
          />
        )}

        {route === 'chart' && (
          <ChartView
            state={state}
            onOpenWord={openWord}
            onUpdateState={updateState}
            speak={speak}
            sfx={sfx}
          />
        )}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Navegação móvel"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Adult / Teacher drawer */}
      <SettingsDrawer
        open={settingsOpen}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onUpdate={updateState}
        onTestVoice={handleTestVoice}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
