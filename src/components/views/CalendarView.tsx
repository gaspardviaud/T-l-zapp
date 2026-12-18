import React, { useMemo, useState } from 'react';
import { Bell, BellOff, CalendarPlus, ExternalLink } from 'lucide-react';
import { SHOWS } from '../../data/shows';
import type { ShowDef, ShowEvent } from '../../types';
import {
  buildGoogleCalendarUrl,
  downloadEventIcs,
  formatEventDate,
  formatMonthHeading,
  getEventCountdown,
} from '../../utils';
import { ChannelBadge } from '../Badges';

interface CalendarViewProps {
  followedIds: string[];
  reminders: Record<string, boolean>;
  remindersEnabled: boolean;
  onToggleReminder: (key: string, label: string, showId: string) => void;
  onOpenShow: (showId: string) => void;
  onToast: (msg: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  followedIds,
  reminders,
  remindersEnabled,
  onToggleReminder,
  onOpenShow,
  onToast,
}) => {
  const [scope, setScope] = useState<'all' | 'followed'>('all');

  const groupedEvents = useMemo(() => {
    const flat: Array<{ ev: ShowEvent; show: ShowDef }> = SHOWS.flatMap((show) =>
      show.events.map((ev) => ({ ev, show }))
    )
      .filter(({ show }) => (scope === 'all' ? true : followedIds.includes(show.id)))
      .sort((a, b) => new Date(a.ev.dateTime).getTime() - new Date(b.ev.dateTime).getTime());

    const map = new Map<string, Array<{ ev: ShowEvent; show: ShowDef }>>();
    for (const item of flat) {
      const heading = formatMonthHeading(item.ev.dateTime);
      const list = map.get(heading) || [];
      list.push(item);
      map.set(heading, list);
    }
    return Array.from(map.entries());
  }, [scope, followedIds]);

  return (
    <div className="space-y-6 tz-fade-in">
      <div>
        <h1 className="tz-display text-3xl sm:text-4xl font-bold leading-none text-[var(--tz-text)]">
          Calendrier
        </h1>
        <p className="mt-1 text-sm text-[var(--tz-muted)]">
          Primes, portraits et tournées à ajouter dans votre agenda.
        </p>
      </div>

      {/* Scope segmented toggle */}
      <div className="inline-flex p-1 rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)]">
        <button
          type="button"
          onClick={() => setScope('all')}
          className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
            scope === 'all'
              ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
              : 'text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
          }`}
        >
          Toutes les dates
        </button>
        <button
          type="button"
          onClick={() => setScope('followed')}
          className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
            scope === 'followed'
              ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
              : 'text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
          }`}
        >
          Mes suivies
        </button>
      </div>

      {groupedEvents.length === 0 ? (
        <div className="rounded-2xl tz-surface p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--tz-text)]">
            Aucune date programmée pour vos émissions suivies.
          </p>
          <button
            type="button"
            onClick={() => setScope('all')}
            className="inline-flex items-center min-h-[40px] px-4 rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-xs font-semibold cursor-pointer"
          >
            Voir toutes les dates
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedEvents.map(([month, items]) => (
            <section key={month} className="space-y-3">
              <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)] border-b border-[var(--tz-border)] pb-1.5">
                {month}
              </h2>
              <div className="space-y-3">
                {items.map(({ ev, show }) => {
                  const countdown = getEventCountdown(ev.dateTime);
                  const hasReminder = !!reminders[ev.id];
                  return (
                    <div key={ev.id} className="rounded-2xl tz-surface p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenShow(show.id)}
                          className="text-left space-y-1 min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <ChannelBadge channel={show.channel} />
                            <span className="text-xs font-semibold text-[var(--tz-accent)] tz-tabular">
                              {countdown.label}
                            </span>
                            <span className="text-xs text-[var(--tz-muted)] tz-tabular">
                              · {formatEventDate(ev)}
                            </span>
                          </div>
                          <h3 className="tz-display text-2xl font-bold leading-tight text-[var(--tz-text)]">
                            {ev.title}
                          </h3>
                          {ev.description && (
                            <p className="text-xs text-[var(--tz-muted)] leading-relaxed">
                              {ev.description}
                            </p>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleReminder(ev.id, ev.title, show.id)}
                          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                            hasReminder
                              ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)] border border-[var(--tz-accent)]/40'
                              : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
                          }`}
                          aria-label={hasReminder ? 'Désactiver le rappel 1h avant' : 'Rappel 1h avant'}
                        >
                          {hasReminder ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{hasReminder ? 'Rappel -1h' : 'Rappel 1h'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--tz-border)]">
                        <button
                          type="button"
                          onClick={() => {
                            downloadEventIcs(ev, show.title, hasReminder || remindersEnabled);
                            onToast('Fichier .ics prêt pour iPhone, Android ou Outlook');
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          Ajouter (.ics)
                        </button>
                        <a
                          href={buildGoogleCalendarUrl(ev)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition"
                        >
                          Google Agenda
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
