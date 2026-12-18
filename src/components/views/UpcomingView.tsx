import React, { useMemo, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { ALL_CHANNELS, SHOWS } from '../../data/shows';
import type { Channel, ShowDef } from '../../types';
import { ChannelBadge } from '../Badges';
import { ShowArtwork } from '../ShowArtwork';

interface UpcomingViewProps {
  reminders: Record<string, boolean>;
  onToggleReminder: (key: string, label: string, showId: string) => void;
  onOpenShow: (showId: string) => void;
}

export const UpcomingView: React.FC<UpcomingViewProps> = ({
  reminders,
  onToggleReminder,
  onOpenShow,
}) => {
  const [channelFilter, setChannelFilter] = useState<'all' | Channel>('all');

  const { announced, unannounced } = useMemo(() => {
    const base = SHOWS.filter(
      (s) => s.status !== 'en-cours' && (channelFilter === 'all' || s.channel === channelFilter)
    );
    return {
      announced: base.filter((s) => s.upcomingBucket === 'announced'),
      unannounced: base.filter((s) => s.upcomingBucket !== 'announced'),
    };
  }, [channelFilter]);

  const renderCard = (show: ShowDef) => {
    const remKey = `show:${show.id}`;
    const hasReminder = !!reminders[remKey];
    return (
      <div
        key={show.id}
        className="rounded-2xl tz-surface overflow-hidden flex items-stretch gap-0 hover:border-[var(--tz-accent)] transition"
      >
        <button
          type="button"
          onClick={() => onOpenShow(show.id)}
          className="w-28 sm:w-36 shrink-0 cursor-pointer relative overflow-hidden"
        >
          <ShowArtwork show={show} className="w-full h-full min-h-[104px]" />
        </button>
        <div className="p-3.5 flex-1 min-w-0 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenShow(show.id)}
            className="text-left min-w-0 flex-1 space-y-1 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ChannelBadge channel={show.channel} />
              <span className="text-[11px] text-[var(--tz-muted)] truncate">
                {show.seasonLabel}
              </span>
            </div>
            <h3 className="tz-display text-2xl font-bold leading-none text-[var(--tz-text)] truncate">
              {show.title}
            </h3>
            <p className="text-xs text-[var(--tz-muted)] line-clamp-1">
              {show.broadcastInfo || show.shortDescription}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onToggleReminder(remKey, show.title, show.id)}
            className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl transition cursor-pointer shrink-0 ${
              hasReminder
                ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)] border border-[var(--tz-accent)]/40'
                : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
            }`}
            aria-label={hasReminder ? `Retirer le rappel pour ${show.title}` : `Activer le rappel pour ${show.title}`}
          >
            {hasReminder ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 tz-fade-in">
      <div>
        <h1 className="tz-display text-3xl sm:text-4xl font-bold leading-none text-[var(--tz-text)]">
          Bientôt
        </h1>
        <p className="mt-1 text-sm text-[var(--tz-muted)]">
          Retours confirmés et programmes en attente d’annonce officielle.
        </p>
      </div>

      {/* Channel filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto tz-hide-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setChannelFilter('all')}
          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
            channelFilter === 'all'
              ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
              : 'tz-surface text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
          }`}
        >
          Toutes chaînes
        </button>
        {ALL_CHANNELS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setChannelFilter(ch)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              channelFilter === ch
                ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                : 'tz-surface text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      {announced.length === 0 && unannounced.length === 0 ? (
        <div className="rounded-2xl tz-surface p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[var(--tz-text)]">
            Aucune émission à venir sur {channelFilter} pour le moment.
          </p>
          <button
            type="button"
            onClick={() => setChannelFilter('all')}
            className="inline-flex items-center min-h-[40px] px-4 rounded-xl tz-surface-high text-xs font-semibold text-[var(--tz-accent)] cursor-pointer"
          >
            Afficher toutes les chaînes
          </button>
        </div>
      ) : (
        <>
          {announced.length > 0 && (
            <section className="space-y-3">
              <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
                Retour annoncé <span className="text-[var(--tz-muted)] tz-tabular">({announced.length})</span>
              </h2>
              <div className="space-y-3">{announced.map(renderCard)}</div>
            </section>
          )}

          {unannounced.length > 0 && (
            <section className="space-y-3">
              <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
                Pas encore annoncé <span className="text-[var(--tz-muted)] tz-tabular">({unannounced.length})</span>
              </h2>
              <div className="space-y-3">{unannounced.map(renderCard)}</div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
