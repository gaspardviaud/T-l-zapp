import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  CalendarPlus,
  Eye,
  EyeOff,
  Heart,
  Lock,
  RefreshCw,
  Share2,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import type { PredictionEntry, RSSNewsItem, ShowDef, UserPreferences } from '../types';
import {
  buildGoogleCalendarUrl,
  downloadEventIcs,
  formatEventDate,
  formatRelativeTime,
  getEventCountdown,
  shareContent,
} from '../utils';
import { ChannelBadge, StatusLabel } from './Badges';
import { ShowArtwork } from './ShowArtwork';

interface ShowDetailViewProps {
  show: ShowDef;
  followed: boolean;
  reminders: Record<string, boolean>;
  rssItems: RSSNewsItem[];
  lastUpdated: string | null;
  isRefreshing: boolean;
  prefs: UserPreferences;
  favoriteVotes: Record<string, number>;
  userFavoritePick?: string;
  predictions: Record<string, PredictionEntry>;
  pollVotes: Record<string, string>;
  onBack: () => void;
  onToggleFollow: (showId: string) => void;
  onToggleReminder: (key: string, label: string, showId: string) => void;
  onRefreshShow: (showId: string) => void;
  onToggleAntiSpoiler: () => void;
  onOpenArticle: (article: RSSNewsItem) => void;
  onVoteFavorite: (showId: string, candidateId: string, candidateName: string) => void;
  onSubmitPrediction: (showId: string, predictionId: string, question: string, choice: string) => void;
  onVotePoll: (pollId: string, choice: string) => void;
  onToast: (msg: string) => void;
}

type DetailTab = 'resumes' | 'candidats' | 'spoilers';

export const ShowDetailView: React.FC<ShowDetailViewProps> = ({
  show,
  followed,
  reminders,
  rssItems,
  lastUpdated,
  isRefreshing,
  prefs,
  favoriteVotes,
  userFavoritePick,
  predictions,
  pollVotes,
  onBack,
  onToggleFollow,
  onToggleReminder,
  onRefreshShow,
  onToggleAntiSpoiler,
  onOpenArticle,
  onVoteFavorite,
  onSubmitPrediction,
  onVotePoll,
  onToast,
}) => {
  const [tab, setTab] = useState<DetailTab>('resumes');
  const [sortMode, setSortMode] = useState<'initial' | 'ranking'>('initial');
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});
  const [confirmSpoilerId, setConfirmSpoilerId] = useState<string | null>(null);

  const safeNews = useMemo(() => rssItems.filter((n) => !n.isSpoiler), [rssItems]);
  const spoilerNews = useMemo(() => rssItems.filter((n) => n.isSpoiler), [rssItems]);

  const allSpoilerIds = useMemo(
    () => [
      ...show.spoilers.map((s) => s.id),
      ...spoilerNews.map((n) => `rss-${n.id}`),
    ],
    [show.spoilers, spoilerNews]
  );

  const nextEvent = useMemo(() => {
    const upcoming = show.events.filter((ev) => !getEventCountdown(ev.dateTime).isPast);
    return upcoming[0] || show.events[0] || null;
  }, [show.events]);

  const sortedCandidates = useMemo(() => {
    if (sortMode === 'initial') return show.candidates;
    return [...show.candidates].sort(
      (a, b) => (favoriteVotes[b.id] || 0) - (favoriteVotes[a.id] || 0)
    );
  }, [show.candidates, sortMode, favoriteVotes]);

  const totalVotes = useMemo(
    () => show.candidates.reduce((sum, c) => sum + (favoriteVotes[c.id] || 0), 0),
    [show.candidates, favoriteVotes]
  );

  const scoredPredictions = useMemo(
    () => show.predictions.filter((p) => p.kind === 'scored'),
    [show.predictions]
  );
  const bonusPolls = useMemo(
    () => show.predictions.filter((p) => p.kind === 'poll'),
    [show.predictions]
  );

  const handleShareShow = async () => {
    const res = await shareContent(
      `${show.title} — Télézapp`,
      `${show.title} (${show.channel}) · ${show.seasonLabel}. ${show.shortDescription}`
    );
    if (res === 'copied') onToast('Fiche copiée dans le presse-papiers');
  };

  const handleShareRanking = async () => {
    const ranking = [...show.candidates]
      .sort((a, b) => (favoriteVotes[b.id] || 0) - (favoriteVotes[a.id] || 0))
      .map((c, idx) => `${idx + 1}. ${c.name} (${favoriteVotes[c.id] || 0} votes)`)
      .join('\n');
    const res = await shareContent(
      `Classement ${show.title}`,
      `Mes favoris ${show.title} sur Télézapp :\n${ranking}`
    );
    if (res === 'copied') onToast('Classement copié dans le presse-papiers');
  };

  const requestReveal = (id: string) => {
    if (revealedSpoilers[id]) {
      setRevealedSpoilers((prev) => ({ ...prev, [id]: false }));
      return;
    }
    if (prefs.antiSpoiler) {
      setConfirmSpoilerId(id);
    } else {
      setRevealedSpoilers((prev) => ({ ...prev, [id]: true }));
    }
  };

  const revealAll = () => {
    const next: Record<string, boolean> = {};
    allSpoilerIds.forEach((id) => {
      next[id] = true;
    });
    setRevealedSpoilers(next);
  };

  const hideAll = () => setRevealedSpoilers({});

  return (
    <div className="space-y-5 tz-fade-in">
      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[var(--tz-border)] min-h-[240px] sm:min-h-[280px] flex flex-col justify-between">
        <div className="absolute inset-0">
          <ShowArtwork show={show} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/35" />
        </div>

        {/* Top actions */}
        <div className="relative z-10 p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-black/55 hover:bg-black/75 text-white text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
          <button
            type="button"
            onClick={handleShareShow}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-black/55 hover:bg-black/75 text-white text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Partager
          </button>
        </div>

        {/* Bottom show title & CTA */}
        <div className="relative z-10 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <StatusLabel status={show.status} onMedia />
              <ChannelBadge channel={show.channel} />
            </div>
            <h1 className="tz-display text-4xl sm:text-5xl font-bold leading-[0.98] text-white text-balance">
              {show.title}
            </h1>
            <p className="text-sm font-medium text-white/90">{show.seasonLabel}</p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFollow(show.id)}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl text-sm font-semibold transition cursor-pointer shrink-0 whitespace-nowrap ${
              followed
                ? 'bg-white/18 text-white border border-white/35 backdrop-blur-xs hover:bg-white/28'
                : 'bg-[var(--tz-accent)] text-[#0D0D0F] hover:opacity-90'
            }`}
          >
            {followed ? 'Suivie' : show.status === 'bientot' ? 'Me prévenir' : 'Suivre'}
          </button>
        </div>
      </div>

      {/* Next broadcast & freshness bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {nextEvent ? (
          <div className="rounded-2xl tz-surface p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="tz-display text-xs font-bold uppercase tracking-[0.06em] text-[var(--tz-accent)]">
                  Prochain rendez-vous
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--tz-text)]">{nextEvent.title}</p>
                <p className="text-xs text-[var(--tz-muted)] tz-tabular">
                  {formatEventDate(nextEvent)} · {getEventCountdown(nextEvent.dateTime).label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleReminder(nextEvent.id, nextEvent.title, show.id)}
                className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl transition cursor-pointer shrink-0 ${
                  reminders[nextEvent.id]
                    ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)] border border-[var(--tz-accent)]/40'
                    : 'bg-[var(--tz-surface-high)] text-[var(--tz-muted)] border border-[var(--tz-border)] hover:text-[var(--tz-text)]'
                }`}
                aria-label={reminders[nextEvent.id] ? 'Retirer le rappel' : 'Activer le rappel 1h avant'}
              >
                {reminders[nextEvent.id] ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadEventIcs(nextEvent, show.title, prefs.remindersEnabled);
                  onToast('Fichier agenda .ics téléchargé');
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Ajouter (.ics)
              </button>
              <a
                href={buildGoogleCalendarUrl(nextEvent)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition"
              >
                Google Agenda
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl tz-surface p-4 flex items-center justify-between gap-3">
            <div>
              <p className="tz-display text-xs font-bold uppercase tracking-[0.06em] text-[var(--tz-muted)]">
                Diffusion
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--tz-text)]">
                {show.broadcastInfo || show.seasonLabel}
              </p>
              {show.host && (
                <p className="text-xs text-[var(--tz-muted)] mt-0.5">Présentation : {show.host}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onToggleReminder(`show:${show.id}`, show.title, show.id)}
              className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl transition cursor-pointer shrink-0 ${
                reminders[`show:${show.id}`]
                  ? 'bg-[var(--tz-accent-container)] text-[var(--tz-accent)] border border-[var(--tz-accent)]/40'
                  : 'bg-[var(--tz-surface-high)] text-[var(--tz-muted)] border border-[var(--tz-border)] hover:text-[var(--tz-text)]'
              }`}
              aria-label="Activer le rappel retour"
            >
              {reminders[`show:${show.id}`] ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </button>
          </div>
        )}

        <div className="rounded-2xl tz-surface p-4 flex items-center justify-between gap-3">
          <div>
            <p className="tz-display text-xs font-bold uppercase tracking-[0.06em] text-[var(--tz-muted)]">
              Fraîcheur des actus
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--tz-text)]">
              Mis à jour {formatRelativeTime(lastUpdated)}
            </p>
            <p className="text-xs text-[var(--tz-muted)] mt-0.5">
              {rssItems.length} actu{rssItems.length > 1 ? 's' : ''} en cache local
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRefreshShow(show.id)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] disabled:opacity-60 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>
      </div>

      {/* 3 Sub-tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)]">
        {(
          [
            { id: 'resumes', label: 'Résumés' },
            { id: 'candidats', label: `Candidats${show.candidates.length ? ` (${show.candidates.length})` : ''}` },
            { id: 'spoilers', label: `Spoilers${allSpoilerIds.length ? ` (${allSpoilerIds.length})` : ''}` },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[42px] px-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap truncate ${
              tab === item.id
                ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                : 'text-[var(--tz-muted)] hover:text-[var(--tz-text)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB: Résumés */}
      {tab === 'resumes' && (
        <div className="space-y-5">
          {/* Anti-spoiler inline toggle */}
          <div className="rounded-2xl tz-surface px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldAlert className="w-4 h-4 text-[var(--tz-spoiler-text)] shrink-0" />
              <span className="text-sm font-semibold text-[var(--tz-text)]">Mode anti-spoiler</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.antiSpoiler}
              onClick={onToggleAntiSpoiler}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                prefs.antiSpoiler ? 'bg-[var(--tz-accent)]' : 'bg-[var(--tz-surface-max)]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  prefs.antiSpoiler ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Live RSS News */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">Actus en direct</h2>
              <span className="text-xs text-[var(--tz-muted)]">Sans spoiler</span>
            </div>

            {safeNews.length === 0 ? (
              <div className="rounded-2xl tz-surface p-5 text-sm text-[var(--tz-muted)] leading-relaxed">
                Aucune actu récente non-spoiler en cache pour {show.title}. Appuyez sur « Actualiser » pour interroger le flux Google News RSS, ou consultez la fiche de référence ci-dessous.
              </div>
            ) : (
              <div className="rounded-2xl tz-surface divide-y divide-[var(--tz-border)] overflow-hidden">
                {safeNews.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenArticle(item)}
                    className="w-full text-left p-4 hover:bg-[var(--tz-surface-high)] transition cursor-pointer space-y-1"
                  >
                    <p className="text-xs text-[var(--tz-muted)]">
                      {item.source} · {formatRelativeTime(item.publishedAt)}
                    </p>
                    <p className="text-[15px] font-semibold text-[var(--tz-text)] leading-snug">
                      {item.title}
                    </p>
                    {item.excerpt && (
                      <p className="text-xs text-[var(--tz-muted)] line-clamp-2 leading-relaxed">
                        {item.excerpt}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Reference facts */}
          <section className="space-y-3">
            <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">Fiche de référence</h2>
            <div className="rounded-2xl tz-surface p-4 sm:p-5 space-y-4">
              <p className="text-sm leading-relaxed text-[var(--tz-text)]">{show.shortDescription}</p>
              {(show.host || show.juryOrTeam) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--tz-border)] text-sm">
                  {show.host && (
                    <div>
                      <p className="text-xs text-[var(--tz-muted)]">Présentation</p>
                      <p className="font-semibold text-[var(--tz-text)] mt-0.5">{show.host}</p>
                    </div>
                  )}
                  {show.juryOrTeam && (
                    <div>
                      <p className="text-xs text-[var(--tz-muted)]">Équipe / Jury</p>
                      <p className="font-semibold text-[var(--tz-text)] mt-0.5">{show.juryOrTeam}</p>
                    </div>
                  )}
                </div>
              )}
              {show.referenceFacts.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-[var(--tz-border)]">
                  {show.referenceFacts.map((fact) => (
                    <div key={fact.id}>
                      <p className="text-sm font-semibold text-[var(--tz-text)]">{fact.title}</p>
                      <p className="text-sm text-[var(--tz-muted)] leading-relaxed mt-0.5">{fact.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Sources */}
          <section className="flex flex-wrap items-center gap-2 text-xs text-[var(--tz-muted)]">
            <span className="font-semibold text-[var(--tz-text)]">Sources :</span>
            {show.sources.map((src, i) => (
              <React.Fragment key={src}>
                <span>{src}</span>
                {i < show.sources.length - 1 && <span aria-hidden="true">·</span>}
              </React.Fragment>
            ))}
          </section>
        </div>
      )}

      {/* TAB: Candidats */}
      {tab === 'candidats' && (
        <div className="space-y-5">
          {show.candidates.length === 0 ? (
            <div className="rounded-2xl tz-surface p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-[var(--tz-text)]">
                Casting détaillé non publié
              </p>
              <p className="text-xs text-[var(--tz-muted)]">
                Les profils complets de {show.title} seront ajoutés dès leur annonce officielle.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)]">
                  <button
                    type="button"
                    onClick={() => setSortMode('initial')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      sortMode === 'initial'
                        ? 'bg-[var(--tz-surface-high)] text-[var(--tz-text)]'
                        : 'text-[var(--tz-muted)]'
                    }`}
                  >
                    Ordre initial
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortMode('ranking')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      sortMode === 'ranking'
                        ? 'bg-[var(--tz-surface-high)] text-[var(--tz-text)]'
                        : 'text-[var(--tz-muted)]'
                    }`}
                  >
                    Classement
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShareRanking}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl tz-surface text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Partager le classement
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sortedCandidates.map((cand, index) => {
                  const votes = favoriteVotes[cand.id] || 0;
                  const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                  const isPicked = userFavoritePick === cand.id;
                  return (
                    <div
                      key={cand.id}
                      className={`rounded-2xl tz-surface p-4 space-y-3 transition ${
                        isPicked ? 'border-[var(--tz-accent)]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {sortMode === 'ranking' && (
                              <span className="tz-display text-lg font-bold text-[var(--tz-accent)] tz-tabular">
                                #{index + 1}
                              </span>
                            )}
                            <h3 className="tz-display text-2xl font-bold leading-none text-[var(--tz-text)]">
                              {cand.name}
                            </h3>
                            {cand.nominated && (
                              <span className="px-2 py-0.5 rounded-[5px] bg-[var(--tz-spoiler-bg)] text-[var(--tz-spoiler-text)] text-[11px] font-semibold">
                                Nommé(e)
                              </span>
                            )}
                            {cand.immunity && (
                              <span className="px-2 py-0.5 rounded-[5px] bg-[var(--tz-success-bg)] text-[var(--tz-success)] text-[11px] font-semibold">
                                Immunité
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[var(--tz-muted)]">
                            {[
                              cand.age ? `${cand.age} ans` : null,
                              cand.city || null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'Candidat(e)'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onVoteFavorite(show.id, cand.id, cand.name)}
                          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                            isPicked
                              ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                              : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)] hover:border-[var(--tz-accent)]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isPicked ? 'fill-current' : ''}`} />
                          {isPicked ? 'Favori' : 'Voter'}
                        </button>
                      </div>

                      {cand.notes && (
                        <p className="text-xs leading-relaxed text-[var(--tz-muted)]">{cand.notes}</p>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[var(--tz-muted)] tz-tabular">
                          <span>{votes} vote{votes > 1 ? 's' : ''} locaux</span>
                          <span>{pct} %</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--tz-surface-max)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--tz-accent)] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Open prediction block */}
          {scoredPredictions.map((pred) => {
            const entry = predictions[pred.id];
            return (
              <section key={pred.id} className="rounded-2xl tz-surface p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 text-[var(--tz-accent)]">
                  <Trophy className="w-4 h-4" />
                  <span className="tz-display text-sm font-bold uppercase tracking-[0.06em]">
                    Pronostic ouvert · Échéance {pred.deadline}
                  </span>
                </div>
                <p className="text-base font-semibold text-[var(--tz-text)]">{pred.question}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {pred.options.map((opt) => {
                    const selected = entry?.choice === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onSubmitPrediction(show.id, pred.id, pred.question, opt)}
                        className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                          selected
                            ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                            : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)] hover:border-[var(--tz-accent)]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Bonus polls */}
          {bonusPolls.length > 0 && (
            <div className="space-y-3">
              <h3 className="tz-display text-xl font-bold text-[var(--tz-text)]">Sondages bonus</h3>
              {bonusPolls.map((poll) => {
                const picked = pollVotes[poll.id];
                return (
                  <div key={poll.id} className="rounded-2xl tz-surface p-4 space-y-3">
                    <p className="text-sm font-semibold text-[var(--tz-text)]">{poll.question}</p>
                    <div className="flex flex-wrap gap-2">
                      {poll.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onVotePoll(poll.id, opt)}
                          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            picked === opt
                              ? 'bg-[var(--tz-accent)] text-[var(--tz-accent-text)]'
                              : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)] hover:border-[var(--tz-accent)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: Spoilers */}
      {tab === 'spoilers' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[var(--tz-spoiler-bg)] text-[var(--tz-spoiler-text)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                Zone résultats &amp; éliminations. Les cartes restent verrouillées tant que vous ne choisissez pas de les afficher.
              </p>
            </div>
            {allSpoilerIds.length > 0 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={revealAll}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg bg-black/15 hover:bg-black/25 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Tout révéler
                </button>
                <button
                  type="button"
                  onClick={hideAll}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg bg-black/15 hover:bg-black/25 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Tout recacher
                </button>
              </div>
            )}
          </div>

          {allSpoilerIds.length === 0 ? (
            <div className="rounded-2xl tz-surface p-6 text-center text-sm text-[var(--tz-muted)]">
              Aucun spoiler référencé ou détecté dans les actus pour {show.title}.
            </div>
          ) : (
            <div className="space-y-3">
              {show.spoilers.map((sp) => {
                const isOpen = !!revealedSpoilers[sp.id];
                return (
                  <div key={sp.id} className="rounded-2xl tz-surface p-4 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[var(--tz-text)]">{sp.label}</p>
                        {sp.date && <p className="text-xs text-[var(--tz-muted)]">{sp.date}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => requestReveal(sp.id)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer shrink-0"
                      >
                        {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        {isOpen ? 'Masquer' : 'Révéler'}
                      </button>
                    </div>
                    {isOpen ? (
                      <p className="text-sm leading-relaxed text-[var(--tz-text)] pt-2 border-t border-[var(--tz-border)]">
                        {sp.content}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--tz-muted)] italic">
                        Contenu masqué par protection anti-spoiler.
                      </p>
                    )}
                  </div>
                );
              })}

              {spoilerNews.map((item) => {
                const key = `rss-${item.id}`;
                const isOpen = !!revealedSpoilers[key];
                return (
                  <div key={key} className="rounded-2xl tz-surface p-4 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[var(--tz-muted)]">
                        Actu RSS détectée · {item.source} · {formatRelativeTime(item.publishedAt)}
                      </p>
                      <button
                        type="button"
                        onClick={() => requestReveal(key)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer shrink-0"
                      >
                        {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        {isOpen ? 'Masquer' : 'Révéler'}
                      </button>
                    </div>
                    {isOpen ? (
                      <button
                        type="button"
                        onClick={() => onOpenArticle(item)}
                        className="w-full text-left pt-2 border-t border-[var(--tz-border)] text-sm font-semibold text-[var(--tz-text)] hover:text-[var(--tz-accent)] transition cursor-pointer"
                      >
                        {item.title}
                      </button>
                    ) : (
                      <p className="text-xs text-[var(--tz-muted)] italic">
                        Titre masqué — mot-clé de résultat ou d’élimination détecté.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Confirmation modal for spoiler reveal */}
      {confirmSpoilerId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-4 tz-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmer l’affichage du spoiler"
        >
          <div className="w-full max-w-sm rounded-2xl tz-surface-high p-5 shadow-2xl space-y-4 tz-sheet-in">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[var(--tz-spoiler-bg)] text-[var(--tz-spoiler-text)] shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
                  Révéler ce spoiler ?
                </h3>
                <p className="mt-1 text-sm text-[var(--tz-muted)] leading-relaxed">
                  Le mode anti-spoiler est activé. Ce bloc peut dévoiler une élimination ou le nom d’un gagnant.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSpoilerId(null)}
                className="flex-1 min-h-[44px] rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)] text-sm font-semibold text-[var(--tz-text)] cursor-pointer"
              >
                Garder masqué
              </button>
              <button
                type="button"
                onClick={() => {
                  setRevealedSpoilers((prev) => ({ ...prev, [confirmSpoilerId]: true }));
                  setConfirmSpoilerId(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-sm font-semibold cursor-pointer"
              >
                Afficher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
