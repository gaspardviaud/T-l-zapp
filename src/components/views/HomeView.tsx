import React, { useMemo } from 'react';
import { ArrowRight, RefreshCw, Trophy, Calendar } from 'lucide-react';
import { SHOWS, SHOW_BY_ID } from '../../data/shows';
import type { PredictionEntry, ShowDef } from '../../types';
import { formatEventDate, formatRelativeTime, getEventCountdown } from '../../utils';
import { ChannelBadge, StatusLabel } from '../Badges';
import { ShowArtwork } from '../ShowArtwork';
import { PWAInstallButton } from '../PWAInstallButton';

interface HomeViewProps {
  followedIds: string[];
  predictions: Record<string, PredictionEntry>;
  lastUpdated: string | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenShow: (showId: string) => void;
  onToggleFollow: (showId: string) => void;
  onGoExplore: () => void;
  onGoPredictions: () => void;
  onGoCalendar: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  followedIds,
  predictions,
  lastUpdated,
  isRefreshing,
  onRefresh,
  onOpenShow,
  onToggleFollow,
  onGoExplore,
  onGoPredictions,
  onGoCalendar,
}) => {
  const followedShows = useMemo(
    () => followedIds.map((id) => SHOW_BY_ID[id]).filter((s): s is ShowDef => !!s),
    [followedIds]
  );

  const upcomingEvents = useMemo(() => {
    const all = SHOWS.flatMap((show) => show.events.map((ev) => ({ ev, show })));
    return all
      .filter(({ ev }) => !getEventCountdown(ev.dateTime).isPast)
      .sort((a, b) => new Date(a.ev.dateTime).getTime() - new Date(b.ev.dateTime).getTime())
      .slice(0, 4);
  }, []);

  const score = useMemo(() => {
    const entries = Object.values(predictions);
    const correct = entries.filter((e) => e.outcome === 'correct').length;
    const wrong = entries.filter((e) => e.outcome === 'wrong').length;
    const resolved = correct + wrong;
    const pending = entries.filter((e) => e.outcome === 'pending').length;
    const pct = resolved > 0 ? Math.round((correct / resolved) * 100) : 0;
    return { correct, resolved, pending, pct };
  }, [predictions]);

  return (
    <div className="space-y-6 tz-fade-in">
      {/* Freshness + Install strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs text-[var(--tz-muted)]">
          <span>Mis à jour {formatRelativeTime(lastUpdated)}</span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg tz-surface text-[var(--tz-text)] font-semibold hover:border-[var(--tz-accent)] disabled:opacity-60 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
        <PWAInstallButton variant="compact" />
      </div>

      {/* Prediction score recap card */}
      <button
        type="button"
        onClick={onGoPredictions}
        className="w-full text-left rounded-2xl tz-surface p-5 hover:border-[var(--tz-accent)] transition cursor-pointer flex items-center justify-between gap-4"
      >
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-semibold text-[var(--tz-accent)] flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" />
            Vos pronostics
          </p>
          <p className="tz-display text-3xl sm:text-4xl font-bold leading-none text-[var(--tz-text)] tz-tabular">
            {score.correct} / {score.resolved}
            <span className="ml-2.5 text-xl text-[var(--tz-muted)] font-semibold">
              {score.resolved > 0 ? `${score.pct} %` : '—'}
            </span>
          </p>
          <p className="text-xs text-[var(--tz-muted)] tz-tabular">
            {score.pending} en attente · Touchez pour pronostiquer
          </p>
        </div>
        <ArrowRight className="w-5 h-5 text-[var(--tz-muted)] shrink-0" />
      </button>

      {/* Prochains rendez-vous */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
            Prochains rendez-vous
          </h2>
          <button
            type="button"
            onClick={onGoCalendar}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tz-accent)] hover:underline cursor-pointer min-h-[36px] px-1"
          >
            <Calendar className="w-3.5 h-3.5" />
            Calendrier
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {upcomingEvents.map(({ ev, show }) => {
            const countdown = getEventCountdown(ev.dateTime);
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenShow(show.id)}
                className="text-left rounded-2xl tz-surface p-4 hover:border-[var(--tz-accent)] transition cursor-pointer flex items-center gap-3.5"
              >
                <div
                  className={`min-w-[58px] h-[58px] rounded-xl flex flex-col items-center justify-center shrink-0 tz-tabular ${
                    countdown.isToday
                      ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                      : 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)]'
                  }`}
                >
                  <span className="tz-display text-lg font-bold leading-none">
                    {countdown.label}
                  </span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <ChannelBadge channel={show.channel} />
                    <span className="text-xs text-[var(--tz-muted)] truncate tz-tabular">
                      {formatEventDate(ev)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[var(--tz-text)] truncate">
                    {ev.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mes émissions suivies */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
            Mes émissions <span className="text-[var(--tz-muted)] tz-tabular">({followedShows.length})</span>
          </h2>
        </div>

        {followedShows.length === 0 ? (
          <div className="rounded-2xl tz-surface p-6 text-center space-y-3">
            <p className="text-sm text-[var(--tz-muted)]">
              Vous ne suivez encore aucune émission. Explorez le catalogue pour composer votre sélection.
            </p>
            <button
              type="button"
              onClick={onGoExplore}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-sm font-semibold cursor-pointer"
            >
              Tout explorer ({SHOWS.length})
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {followedShows.map((show) => (
              <div
                key={show.id}
                className="rounded-2xl tz-surface overflow-hidden flex flex-col hover:border-[var(--tz-accent)] transition"
              >
                <button
                  type="button"
                  onClick={() => onOpenShow(show.id)}
                  className="text-left group cursor-pointer flex-1 flex flex-col"
                >
                  <div className="relative aspect-[4/3] max-h-[168px] w-full overflow-hidden">
                    <ShowArtwork
                      show={show}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <StatusLabel status={show.status} onMedia />
                      <ChannelBadge channel={show.channel} />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="tz-display text-[26px] font-bold leading-none text-white">
                        {show.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/85">{show.seasonLabel}</p>
                    </div>
                  </div>
                </button>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--tz-muted)] truncate">
                    {show.nextBroadcastLabel || show.broadcastInfo || show.seasonLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(show.id)}
                    className="min-h-[36px] px-3 rounded-lg bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-muted)] hover:text-[var(--tz-text)] transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Ne plus suivre
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Shortcut to explore all 16 shows */}
      <button
        type="button"
        onClick={onGoExplore}
        className="w-full min-h-[50px] px-4 rounded-2xl tz-surface-high flex items-center justify-between text-sm font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer"
      >
        <span>Tout explorer ({SHOWS.length})</span>
        <ArrowRight className="w-4 h-4 text-[var(--tz-accent)]" />
      </button>
    </div>
  );
};
