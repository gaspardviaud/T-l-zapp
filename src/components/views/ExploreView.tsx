import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { ALL_CHANNELS, SHOWS } from '../../data/shows';
import type { Channel } from '../../types';
import { normalizeSearch } from '../../utils';
import { ChannelBadge, StatusLabel } from '../Badges';
import { ShowArtwork } from '../ShowArtwork';

interface ExploreViewProps {
  followedIds: string[];
  onOpenShow: (showId: string) => void;
  onToggleFollow: (showId: string) => void;
}

type StatusFilter = 'all' | 'en-cours' | 'bientot';

export const ExploreView: React.FC<ExploreViewProps> = ({
  followedIds,
  onOpenShow,
  onToggleFollow,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | Channel>('all');

  const hasFilters = query.trim() !== '' || statusFilter !== 'all' || channelFilter !== 'all';

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return SHOWS.filter((show) => {
      if (statusFilter !== 'all' && show.status !== statusFilter) return false;
      if (channelFilter !== 'all' && show.channel !== channelFilter) return false;
      if (!q) return true;
      const haystack = normalizeSearch(
        [
          show.title,
          show.channel,
          show.seasonLabel,
          show.host || '',
          show.juryOrTeam || '',
          ...(show.searchKeywords || []),
          ...show.candidates.map((c) => `${c.name} ${c.city || ''} ${c.notes || ''}`),
        ].join(' ')
      );
      return haystack.includes(q);
    });
  }, [query, statusFilter, channelFilter]);

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setChannelFilter('all');
  };

  return (
    <div className="space-y-5 tz-fade-in">
      <div>
        <h1 className="tz-display text-3xl sm:text-4xl font-bold leading-none text-[var(--tz-text)]">
          Explorer
        </h1>
        <p className="mt-1 text-sm text-[var(--tz-muted)]">
          Les 16 émissions cultes et actuelles de la téléréalité française.
        </p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--tz-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une émission, chaîne ou candidat…"
          className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)] text-sm text-[var(--tz-text)] placeholder:text-[var(--tz-muted)] focus:border-[var(--tz-accent)] focus:outline-none transition"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Effacer la recherche"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-[var(--tz-muted)] hover:text-[var(--tz-text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter bars */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto tz-hide-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'Toutes' },
              { id: 'en-cours', label: 'En cours' },
              { id: 'bientot', label: 'Bientôt' },
            ] as Array<{ id: StatusFilter; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === item.id
                  ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                  : 'tz-surface text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto tz-hide-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setChannelFilter('all')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
              channelFilter === 'all'
                ? 'bg-[var(--tz-surface-high)] border border-[var(--tz-accent)] text-[var(--tz-text)]'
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
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                channelFilter === ch
                  ? 'bg-[var(--tz-surface-high)] border border-[var(--tz-accent)] text-[var(--tz-text)]'
                  : 'tz-surface text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Counter & reset */}
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--tz-muted)]">
        <span className="tz-tabular">
          {filtered.length} résultat{filtered.length > 1 ? 's' : ''} sur {SHOWS.length}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-semibold text-[var(--tz-accent)] hover:underline cursor-pointer min-h-[36px] px-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        )}
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl tz-surface p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[var(--tz-text)]">
            Aucune émission ne correspond à votre recherche.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-xs font-semibold cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((show) => {
            const isFollowed = followedIds.includes(show.id);
            return (
              <div
                key={show.id}
                className="rounded-2xl tz-surface overflow-hidden flex flex-col hover:border-[var(--tz-accent)] transition"
              >
                <button
                  type="button"
                  onClick={() => onOpenShow(show.id)}
                  className="text-left group cursor-pointer"
                >
                  <div className="relative aspect-[4/3] max-h-[160px] w-full overflow-hidden">
                    <ShowArtwork
                      show={show}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <StatusLabel status={show.status} onMedia />
                      <ChannelBadge channel={show.channel} />
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <h2 className="tz-display text-2xl font-bold leading-none text-white">
                        {show.title}
                      </h2>
                      <p className="mt-1 text-xs text-white/85">{show.seasonLabel}</p>
                    </div>
                  </div>
                </button>
                <div className="p-3.5 flex items-center justify-between gap-3 flex-1">
                  <p className="text-xs text-[var(--tz-muted)] line-clamp-2 flex-1">
                    {show.shortDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(show.id)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 whitespace-nowrap ${
                      isFollowed
                        ? 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)]'
                        : 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                    }`}
                  >
                    {isFollowed ? 'Suivie' : 'Suivre'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
