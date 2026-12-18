import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Clock,
  Compass,
  Home,
  Monitor,
  Moon,
  Sun,
  Trophy,
  WifiOff,
} from 'lucide-react';
import { SHOW_BY_ID } from './data/shows';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  AlertItem,
  AppTab,
  PersistedState,
  RSSNewsItem,
  ThemeMode,
  UserPreferences,
} from './types';
import { THEME_KEY, loadState, saveState } from './utils';
import { AlertsView } from './components/AlertsView';
import { Wordmark } from './components/Badges';
import { MiniArticleSheet } from './components/MiniArticleSheet';
import { ShowDetailView } from './components/ShowDetailView';
import { CalendarView } from './components/views/CalendarView';
import { ExploreView } from './components/views/ExploreView';
import { HomeView } from './components/views/HomeView';
import { PredictionsView } from './components/views/PredictionsView';
import { UpcomingView } from './components/views/UpcomingView';

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'explorer', label: 'Explorer', icon: Compass },
  { id: 'bientot', label: 'Bientôt', icon: Clock },
  { id: 'calendrier', label: 'Calendrier', icon: Calendar },
  { id: 'pronostics', label: 'Pronostics', icon: Trophy },
];

const THEME_LABELS: Record<ThemeMode, string> = {
  dark: 'Thème sombre',
  light: 'Thème clair',
  system: 'Thème système',
};

function applyTheme(mode: ThemeMode) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', isDark ? '#0D0D0F' : '#F3F0EA');
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('accueil');
  const [selectedShowId, setSelectedShowId] = useState<string | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);
  const [activeArticle, setActiveArticle] = useState<{ item: RSSNewsItem; fromDetail: boolean } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const isOnline = useOnlineStatus();

  // Persist state to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply and persist theme
  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const pushAlert = useCallback((alert: Omit<AlertItem, 'id' | 'timestamp' | 'read'>) => {
    const newAlert: AlertItem = {
      ...alert,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setState((prev) => ({
      ...prev,
      alerts: [newAlert, ...prev.alerts].slice(0, 60),
    }));
  }, []);

  const refreshNews = useCallback(
    async (showId?: string, silent = false) => {
      if (!navigator.onLine) {
        if (!silent) showToast('Mode hors-ligne — cache local conservé');
        return;
      }
      setIsRefreshing(true);
      try {
        const endpoint = showId
          ? `/api/news?show=${encodeURIComponent(showId)}&refresh=1`
          : `/api/news?refresh=${silent ? '0' : '1'}`;
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error('RSS fetch failed');
        const data = (await res.json()) as {
          showId?: string;
          items: RSSNewsItem[];
          fetchedAt: string;
        };

        setState((prev) => {
          const nextCache = { ...prev.rssCache };
          let newCount = 0;

          if (data.showId) {
            const existingIds = new Set((prev.rssCache[data.showId] || []).map((i) => i.id));
            newCount = data.items.filter((i) => !existingIds.has(i.id)).length;
            nextCache[data.showId] = data.items;
          } else {
            const grouped: Record<string, RSSNewsItem[]> = {};
            for (const item of data.items) {
              if (!grouped[item.showId]) grouped[item.showId] = [];
              grouped[item.showId].push(item);
            }
            for (const [id, list] of Object.entries(grouped)) {
              const existingIds = new Set((prev.rssCache[id] || []).map((i) => i.id));
              newCount += list.filter((i) => !existingIds.has(i.id)).length;
              nextCache[id] = list;
            }
          }

          const nextAlerts =
            !silent && newCount > 0
              ? [
                  {
                    id: `news-${Date.now()}`,
                    kind: 'news' as const,
                    title: `${newCount} nouvelle${newCount > 1 ? 's' : ''} actu${newCount > 1 ? 's' : ''}`,
                    body: data.showId && SHOW_BY_ID[data.showId]
                      ? `Flux actualisé pour ${SHOW_BY_ID[data.showId].title}.`
                      : 'Les flux Google News RSS ont été mis à jour.',
                    timestamp: new Date().toISOString(),
                    read: false,
                    showId: data.showId,
                  },
                  ...prev.alerts,
                ].slice(0, 60)
              : prev.alerts;

          return {
            ...prev,
            rssCache: nextCache,
            lastUpdated: data.fetchedAt || new Date().toISOString(),
            alerts: nextAlerts,
          };
        });

        if (!silent) showToast('Actualités mises à jour');
      } catch {
        if (!silent) showToast('Flux indisponible — infos de référence conservées');
      } finally {
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  // Auto-sync once on mount if enabled and cache is older than 15 minutes
  useEffect(() => {
    if (!state.prefs.autoSync) return;
    const last = state.lastUpdated ? new Date(state.lastUpdated).getTime() : 0;
    const stale = Date.now() - last > 15 * 60 * 1000;
    if (stale) {
      refreshNews(undefined, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cycleTheme = () => {
    const order: ThemeMode[] = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    showToast(THEME_LABELS[next]);
  };

  const unreadAlertsCount = useMemo(
    () => state.alerts.filter((a) => !a.read).length,
    [state.alerts]
  );

  const handleToggleFollow = (showId: string) => {
    const show = SHOW_BY_ID[showId];
    if (!show) return;
    setState((prev) => {
      const exists = prev.followedIds.includes(showId);
      const followedIds = exists
        ? prev.followedIds.filter((id) => id !== showId)
        : [showId, ...prev.followedIds];
      const alert: AlertItem = {
        id: `follow-${Date.now()}`,
        kind: 'follow',
        title: exists ? `Suivi retiré · ${show.title}` : `Suivi activé · ${show.title}`,
        body: exists
          ? `${show.title} n’apparaît plus dans Mes émissions.`
          : `${show.title} est ajoutée à Mes émissions et à vos suivis calendrier.`,
        timestamp: new Date().toISOString(),
        read: false,
        showId,
      };
      return {
        ...prev,
        followedIds,
        alerts: [alert, ...prev.alerts].slice(0, 60),
      };
    });
    showToast(
      state.followedIds.includes(showId)
        ? `${show.title} retirée de vos suivis`
        : `${show.title} ajoutée à vos suivis`
    );
  };

  const handleToggleReminder = (key: string, label: string, showId: string) => {
    const isOn = !!state.reminders[key];
    setState((prev) => {
      const nextReminders = { ...prev.reminders };
      if (isOn) delete nextReminders[key];
      else nextReminders[key] = true;
      return { ...prev, reminders: nextReminders };
    });
    pushAlert({
      kind: 'reminder',
      title: isOn ? 'Rappel désactivé' : 'Rappel activé',
      body: isOn ? `Rappel retiré pour ${label}.` : `Rappel local enregistré pour ${label}.`,
      showId,
    });
    showToast(isOn ? 'Rappel désactivé' : 'Rappel local activé');
  };

  const handleVoteFavorite = (showId: string, candidateId: string, candidateName: string) => {
    setState((prev) => {
      const previousPick = prev.userFavoritePick[showId];
      const showVotes = { ...(prev.favoriteVotes[showId] || {}) };

      if (previousPick === candidateId) {
        showVotes[candidateId] = Math.max(0, (showVotes[candidateId] || 1) - 1);
        const nextPick = { ...prev.userFavoritePick };
        delete nextPick[showId];
        return {
          ...prev,
          favoriteVotes: { ...prev.favoriteVotes, [showId]: showVotes },
          userFavoritePick: nextPick,
        };
      }

      if (previousPick) {
        showVotes[previousPick] = Math.max(0, (showVotes[previousPick] || 1) - 1);
      }
      showVotes[candidateId] = (showVotes[candidateId] || 0) + 1;

      return {
        ...prev,
        favoriteVotes: { ...prev.favoriteVotes, [showId]: showVotes },
        userFavoritePick: { ...prev.userFavoritePick, [showId]: candidateId },
      };
    });
    showToast(
      state.userFavoritePick[showId] === candidateId
        ? `Vote retiré pour ${candidateName}`
        : `Favori enregistré : ${candidateName}`
    );
  };

  const handleSubmitPrediction = (
    showId: string,
    predictionId: string,
    question: string,
    choice: string
  ) => {
    setState((prev) => {
      const existing = prev.predictions[predictionId];
      return {
        ...prev,
        predictions: {
          ...prev.predictions,
          [predictionId]: {
            predictionId,
            showId,
            question,
            choice,
            submittedAt: new Date().toISOString(),
            outcome: existing?.outcome || 'pending',
          },
        },
      };
    });
    showToast(`Pronostic enregistré : ${choice}`);
  };

  const handleMarkOutcome = (predictionId: string, outcome: 'correct' | 'wrong') => {
    setState((prev) => {
      const existing = prev.predictions[predictionId];
      if (!existing) return prev;
      return {
        ...prev,
        predictions: {
          ...prev.predictions,
          [predictionId]: { ...existing, outcome },
        },
      };
    });
    showToast(outcome === 'correct' ? 'Score mis à jour (+1)' : 'Marqué comme raté');
  };

  const handleVotePoll = (pollId: string, choice: string) => {
    setState((prev) => ({
      ...prev,
      pollVotes: { ...prev.pollVotes, [pollId]: choice },
    }));
    showToast(`Vote enregistré : ${choice}`);
  };

  const handleTogglePref = (key: keyof UserPreferences) => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, [key]: !prev.prefs[key] },
    }));
  };

  const handleOpenShow = (showId: string) => {
    setShowAlerts(false);
    setSelectedShowId(showId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNav = (tab: AppTab) => {
    setSelectedShowId(null);
    setShowAlerts(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const selectedShow = selectedShowId ? SHOW_BY_ID[selectedShowId] : null;

  return (
    <div className="min-h-dvh bg-[var(--tz-bg)] text-[var(--tz-text)] flex flex-col lg:flex-row">
      {/* Desktop Left Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[236px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r border-[var(--tz-border)] bg-[var(--tz-surface)] p-5 justify-between">
        <div className="space-y-8">
          <button
            type="button"
            onClick={() => handleNav('accueil')}
            className="text-left cursor-pointer focus-visible:outline-2 rounded-lg"
            aria-label="Accueil Télézapp"
          >
            <Wordmark />
          </button>

          <nav className="space-y-1" aria-label="Navigation principale">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = !showAlerts && !selectedShow && activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNav(id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)]'
                      : 'text-[var(--tz-muted)] hover:bg-[var(--tz-surface-high)] hover:text-[var(--tz-text)]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-[var(--tz-border)]">
          <button
            type="button"
            onClick={() => {
              setSelectedShowId(null);
              setShowAlerts((v) => !v);
            }}
            className={`w-full min-h-[42px] px-3.5 rounded-xl flex items-center justify-between text-sm font-semibold transition cursor-pointer ${
              showAlerts
                ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)]'
                : 'text-[var(--tz-muted)] hover:bg-[var(--tz-surface-high)] hover:text-[var(--tz-text)]'
            }`}
          >
            <span className="inline-flex items-center gap-3">
              <Bell className="w-[18px] h-[18px]" />
              Alertes
            </span>
            {unreadAlertsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-[11px] font-bold tz-tabular">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            className="w-full min-h-[42px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-[var(--tz-muted)] hover:bg-[var(--tz-surface-high)] hover:text-[var(--tz-text)] transition cursor-pointer"
          >
            <ThemeIcon className="w-[18px] h-[18px]" />
            <span>{THEME_LABELS[theme]}</span>
          </button>

          <p className="pt-2 px-3.5 text-[11px] text-[var(--tz-muted)] leading-snug">
            Sans compte · sans pub · 100 % gratuit
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between gap-3 border-b border-[var(--tz-border)] bg-[var(--tz-bg)]/92 backdrop-blur-md">
        <button
          type="button"
          onClick={() => handleNav('accueil')}
          className="cursor-pointer min-h-[40px] flex items-center"
          aria-label="Accueil Télézapp"
        >
          <Wordmark compact />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={THEME_LABELS[theme]}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl text-[var(--tz-text)] hover:bg-[var(--tz-surface)] transition cursor-pointer"
          >
            <ThemeIcon className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedShowId(null);
              setShowAlerts((v) => !v);
            }}
            aria-label="Alertes et réglages"
            className="relative min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl text-[var(--tz-text)] hover:bg-[var(--tz-surface)] transition cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadAlertsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-[10px] font-bold flex items-center justify-center tz-tabular">
                {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-5 lg:py-8 pb-24 lg:pb-12">
        <div className="mx-auto w-full max-w-[920px]">
          {showAlerts ? (
            <AlertsView
              alerts={state.alerts}
              prefs={state.prefs}
              onBack={() => setShowAlerts(false)}
              onMarkAllRead={() =>
                setState((prev) => ({
                  ...prev,
                  alerts: prev.alerts.map((a) => ({ ...a, read: true })),
                }))
              }
              onClearAll={() => setState((prev) => ({ ...prev, alerts: [] }))}
              onTogglePref={handleTogglePref}
              onOpenShow={handleOpenShow}
            />
          ) : selectedShow ? (
            <ShowDetailView
              show={selectedShow}
              followed={state.followedIds.includes(selectedShow.id)}
              reminders={state.reminders}
              rssItems={state.rssCache[selectedShow.id] || []}
              lastUpdated={state.lastUpdated}
              isRefreshing={isRefreshing}
              prefs={state.prefs}
              favoriteVotes={state.favoriteVotes[selectedShow.id] || {}}
              userFavoritePick={state.userFavoritePick[selectedShow.id]}
              predictions={state.predictions}
              pollVotes={state.pollVotes}
              onBack={() => setSelectedShowId(null)}
              onToggleFollow={handleToggleFollow}
              onToggleReminder={handleToggleReminder}
              onRefreshShow={(id) => refreshNews(id, false)}
              onToggleAntiSpoiler={() => handleTogglePref('antiSpoiler')}
              onOpenArticle={(item) => setActiveArticle({ item, fromDetail: true })}
              onVoteFavorite={handleVoteFavorite}
              onSubmitPrediction={handleSubmitPrediction}
              onVotePoll={handleVotePoll}
              onToast={showToast}
            />
          ) : activeTab === 'accueil' ? (
            <HomeView
              followedIds={state.followedIds}
              predictions={state.predictions}
              lastUpdated={state.lastUpdated}
              isRefreshing={isRefreshing}
              onRefresh={() => refreshNews(undefined, false)}
              onOpenShow={handleOpenShow}
              onToggleFollow={handleToggleFollow}
              onGoExplore={() => handleNav('explorer')}
              onGoPredictions={() => handleNav('pronostics')}
              onGoCalendar={() => handleNav('calendrier')}
            />
          ) : activeTab === 'explorer' ? (
            <ExploreView
              followedIds={state.followedIds}
              onOpenShow={handleOpenShow}
              onToggleFollow={handleToggleFollow}
            />
          ) : activeTab === 'bientot' ? (
            <UpcomingView
              reminders={state.reminders}
              onToggleReminder={handleToggleReminder}
              onOpenShow={handleOpenShow}
            />
          ) : activeTab === 'calendrier' ? (
            <CalendarView
              followedIds={state.followedIds}
              reminders={state.reminders}
              remindersEnabled={state.prefs.remindersEnabled}
              onToggleReminder={handleToggleReminder}
              onOpenShow={handleOpenShow}
              onToast={showToast}
            />
          ) : (
            <PredictionsView
              predictions={state.predictions}
              pollVotes={state.pollVotes}
              favoriteVotes={state.favoriteVotes}
              userFavoritePick={state.userFavoritePick}
              rssCache={state.rssCache}
              isRefreshing={isRefreshing}
              onRefresh={() => refreshNews(undefined, false)}
              onSubmitPrediction={handleSubmitPrediction}
              onMarkOutcome={handleMarkOutcome}
              onVotePoll={handleVotePoll}
              onOpenArticle={(item) => setActiveArticle({ item, fromDetail: false })}
              onOpenShow={handleOpenShow}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--tz-border)] bg-[var(--tz-surface)]/95 backdrop-blur-md tz-safe-bottom"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = !showAlerts && !selectedShow && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition cursor-pointer ${
                  active ? 'text-[var(--tz-accent)]' : 'text-[var(--tz-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight leading-none whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* In-app Mini-Article Drawer */}
      <MiniArticleSheet
        article={activeArticle?.item || null}
        openedFromShowDetail={activeArticle?.fromDetail}
        onClose={() => setActiveArticle(null)}
        onOpenShow={handleOpenShow}
        onToast={showToast}
      />

      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 z-40 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--tz-spoiler-bg)] text-[var(--tz-spoiler-text)] border border-[var(--tz-border)] text-xs font-semibold shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          Hors-ligne · Cache local actif
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] shadow-xl text-center sm:text-left tz-sheet-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
