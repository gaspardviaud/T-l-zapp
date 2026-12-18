import React, { useMemo } from 'react';
import { Check, Heart, Newspaper, RefreshCw, X } from 'lucide-react';
import { SHOWS, SHOW_BY_ID } from '../../data/shows';
import type { AutoPoll, PredictionEntry, RSSNewsItem } from '../../types';
import { generateDailyAutoPolls } from '../../utils';
import { ChannelBadge } from '../Badges';

interface PredictionsViewProps {
  predictions: Record<string, PredictionEntry>;
  pollVotes: Record<string, string>;
  favoriteVotes: Record<string, Record<string, number>>;
  userFavoritePick: Record<string, string>;
  rssCache: Record<string, RSSNewsItem[]>;
  isRefreshing: boolean;
  onRefresh: () => void;
  onSubmitPrediction: (showId: string, predictionId: string, question: string, choice: string) => void;
  onMarkOutcome: (predictionId: string, outcome: 'correct' | 'wrong') => void;
  onVotePoll: (pollId: string, choice: string) => void;
  onOpenArticle: (article: RSSNewsItem) => void;
  onOpenShow: (showId: string) => void;
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({
  predictions,
  pollVotes,
  favoriteVotes,
  userFavoritePick,
  rssCache,
  isRefreshing,
  onRefresh,
  onSubmitPrediction,
  onMarkOutcome,
  onVotePoll,
  onOpenArticle,
  onOpenShow,
}) => {
  const scoredList = useMemo(
    () =>
      SHOWS.flatMap((show) =>
        show.predictions
          .filter((p) => p.kind === 'scored')
          .map((pred) => ({ pred, show }))
      ),
    []
  );

  const weeklyPolls = useMemo(
    () =>
      SHOWS.flatMap((show) =>
        show.predictions
          .filter((p) => p.kind === 'poll')
          .map((poll) => ({ poll, show }))
      ),
    []
  );

  const dailyAutoPolls: AutoPoll[] = useMemo(() => generateDailyAutoPolls(rssCache), [rssCache]);

  const historyEntries = useMemo(
    () =>
      Object.values(predictions).sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ),
    [predictions]
  );

  const score = useMemo(() => {
    const correct = historyEntries.filter((e) => e.outcome === 'correct').length;
    const wrong = historyEntries.filter((e) => e.outcome === 'wrong').length;
    const pending = historyEntries.filter((e) => e.outcome === 'pending').length;
    const resolved = correct + wrong;
    const pct = resolved > 0 ? Math.round((correct / resolved) * 100) : 0;
    return { correct, resolved, pending, pct };
  }, [historyEntries]);

  const favoritesList = useMemo(() => {
    return Object.entries(userFavoritePick)
      .map(([showId, candId]) => {
        const show = SHOW_BY_ID[showId];
        const cand = show?.candidates.find((c) => c.id === candId);
        if (!show || !cand) return null;
        return { show, cand, votes: favoriteVotes[showId]?.[candId] || 0 };
      })
      .filter((x): x is NonNullable<typeof x> => !!x);
  }, [userFavoritePick, favoriteVotes]);

  const findArticleById = (showId: string, articleId?: string): RSSNewsItem | null => {
    if (!articleId) return null;
    const items = rssCache[showId] || [];
    return items.find((i) => i.id === articleId) || null;
  };

  return (
    <div className="space-y-6 tz-fade-in">
      <div>
        <h1 className="tz-display text-3xl sm:text-4xl font-bold leading-none text-[var(--tz-text)]">
          Pronostics
        </h1>
        <p className="mt-1 text-sm text-[var(--tz-muted)]">
          Pronostiquez les primes, votez aux sondages du jour et validez vos scores.
        </p>
      </div>

      {/* Score card */}
      <section className="rounded-2xl tz-surface p-5 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="tz-display text-3xl sm:text-4xl font-bold text-[var(--tz-text)] tz-tabular">
            {score.correct}/{score.resolved}
          </p>
          <p className="text-xs text-[var(--tz-muted)] mt-0.5">Score</p>
        </div>
        <div className="border-x border-[var(--tz-border)]">
          <p className="tz-display text-3xl sm:text-4xl font-bold text-[var(--tz-accent)] tz-tabular">
            {score.resolved > 0 ? `${score.pct} %` : '—'}
          </p>
          <p className="text-xs text-[var(--tz-muted)] mt-0.5">Réussite</p>
        </div>
        <div>
          <p className="tz-display text-3xl sm:text-4xl font-bold text-[var(--tz-text)] tz-tabular">
            {score.pending}
          </p>
          <p className="text-xs text-[var(--tz-muted)] mt-0.5">En attente</p>
        </div>
      </section>

      {/* À pronostiquer */}
      <section className="space-y-3">
        <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">À pronostiquer</h2>
        <div className="space-y-3">
          {scoredList.map(({ pred, show }) => {
            const current = predictions[pred.id];
            return (
              <div key={pred.id} className="rounded-2xl tz-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenShow(show.id)}
                    className="inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ChannelBadge channel={show.channel} />
                    <span className="text-xs font-semibold text-[var(--tz-text)]">{show.title}</span>
                  </button>
                  <span className="text-xs text-[var(--tz-muted)] tz-tabular">
                    Échéance {pred.deadline}
                  </span>
                </div>
                <p className="text-base font-semibold text-[var(--tz-text)]">{pred.question}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {pred.options.map((opt) => {
                    const selected = current?.choice === opt;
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
              </div>
            );
          })}
        </div>
      </section>

      {/* Sondages du jour · Auto */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
            Sondages du jour · Auto
          </h2>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg tz-surface text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] disabled:opacity-60 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        </div>

        <div className="space-y-3">
          {dailyAutoPolls.map((poll) => {
            const show = SHOW_BY_ID[poll.showId];
            const picked = pollVotes[poll.id];
            const sourceArticle = findArticleById(poll.showId, poll.articleId);
            return (
              <div key={poll.id} className="rounded-2xl tz-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {show && <ChannelBadge channel={show.channel} />}
                    <span className="text-xs text-[var(--tz-muted)] truncate">
                      {poll.sourceLabel}
                    </span>
                  </div>
                  {sourceArticle && (
                    <button
                      type="button"
                      onClick={() => onOpenArticle(sourceArticle)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tz-accent)] hover:underline cursor-pointer shrink-0 min-h-[34px]"
                    >
                      <Newspaper className="w-3.5 h-3.5" />
                      Mini-article
                    </button>
                  )}
                </div>
                <p className="text-sm font-semibold text-[var(--tz-text)] leading-snug">
                  {poll.question}
                </p>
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
      </section>

      {/* Sondages de la semaine (hors score) */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
            Sondages de la semaine
          </h2>
          <span className="text-xs text-[var(--tz-muted)]">Hors score</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {weeklyPolls.map(({ poll, show }) => {
            const picked = pollVotes[poll.id];
            return (
              <div key={poll.id} className="rounded-2xl tz-surface p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <ChannelBadge channel={show.channel} />
                  <span className="text-xs font-semibold text-[var(--tz-muted)]">{show.title}</span>
                </div>
                <p className="text-sm font-semibold text-[var(--tz-text)]">{poll.question}</p>
                <div className="flex flex-wrap gap-2">
                  {poll.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onVotePoll(poll.id, opt)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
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
      </section>

      {/* Mes favoris */}
      <section className="space-y-3">
        <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">Mes favoris</h2>
        {favoritesList.length === 0 ? (
          <div className="rounded-2xl tz-surface p-5 text-sm text-[var(--tz-muted)]">
            Votez pour votre candidat favori depuis l’onglet Candidats d’une émission pour le retrouver ici.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoritesList.map(({ show, cand, votes }) => (
              <button
                key={`${show.id}-${cand.id}`}
                type="button"
                onClick={() => onOpenShow(show.id)}
                className="text-left rounded-2xl tz-surface p-4 hover:border-[var(--tz-accent)] transition cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[var(--tz-muted)]">{show.title}</p>
                  <p className="tz-display text-2xl font-bold text-[var(--tz-text)] leading-tight">
                    {cand.name}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tz-accent)] tz-tabular shrink-0">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  {votes}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Historique */}
      <section className="space-y-3">
        <h2 className="tz-display text-2xl font-bold text-[var(--tz-text)]">Historique</h2>
        {historyEntries.length === 0 ? (
          <div className="rounded-2xl tz-surface p-5 text-sm text-[var(--tz-muted)]">
            Vos pronostics enregistrés apparaîtront ici. Après diffusion, vous pourrez indiquer s’ils étaient bons ou ratés.
          </div>
        ) : (
          <div className="space-y-3">
            {historyEntries.map((entry) => {
              const show = SHOW_BY_ID[entry.showId];
              return (
                <div key={entry.predictionId} className="rounded-2xl tz-surface p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs text-[var(--tz-muted)]">{show?.title || 'Émission'}</p>
                      <p className="text-sm font-semibold text-[var(--tz-text)]">{entry.question}</p>
                      <p className="text-xs text-[var(--tz-accent)] font-semibold">
                        Votre choix : {entry.choice}
                      </p>
                    </div>
                    {entry.outcome !== 'pending' && (
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                          entry.outcome === 'correct'
                            ? 'bg-[var(--tz-success-bg)] text-[var(--tz-success)]'
                            : 'bg-[var(--tz-surface-max)] text-[var(--tz-danger)]'
                        }`}
                      >
                        {entry.outcome === 'correct' ? 'Bon' : 'Raté'}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onMarkOutcome(entry.predictionId, 'correct')}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                        entry.outcome === 'correct'
                          ? 'bg-[var(--tz-success-bg)] text-[var(--tz-success)] border border-[var(--tz-success)]/40'
                          : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)] hover:border-[var(--tz-success)]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      C’était bon
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkOutcome(entry.predictionId, 'wrong')}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                        entry.outcome === 'wrong'
                          ? 'bg-[var(--tz-surface-max)] text-[var(--tz-danger)] border border-[var(--tz-danger)]/40'
                          : 'bg-[var(--tz-surface-high)] border border-[var(--tz-border)] text-[var(--tz-text)] hover:border-[var(--tz-danger)]'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Raté
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
