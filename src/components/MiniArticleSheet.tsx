import React from 'react';
import { ExternalLink, ShieldAlert, Share2, X, ArrowRight } from 'lucide-react';
import { SHOW_BY_ID } from '../data/shows';
import type { RSSNewsItem } from '../types';
import { formatEventDate, formatRelativeTime, isSafeExternalUrl, shareContent } from '../utils';
import { ChannelBadge } from './Badges';
import { ShowArtwork } from './ShowArtwork';

interface MiniArticleSheetProps {
  article: RSSNewsItem | null;
  openedFromShowDetail?: boolean;
  onClose: () => void;
  onOpenShow: (showId: string) => void;
  onToast: (message: string) => void;
}

export const MiniArticleSheet: React.FC<MiniArticleSheetProps> = ({
  article,
  openedFromShowDetail = false,
  onClose,
  onOpenShow,
  onToast,
}) => {
  if (!article) return null;

  const show = SHOW_BY_ID[article.showId];
  if (!show) return null;

  const nextEvent = show.events[0];
  const safeHighlight = show.referenceFacts[0];
  const safeUrl = isSafeExternalUrl(article.url) ? article.url : null;

  const handleShare = async () => {
    const res = await shareContent(
      article.title,
      `${show.title} — ${article.title} (via ${article.source})`,
      safeUrl || undefined
    );
    if (res === 'copied') onToast('Lien copié dans le presse-papiers');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4 tz-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-[620px] max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--tz-surface)] border border-[var(--tz-border)] overflow-hidden shadow-2xl tz-sheet-in">
        {/* Banner artwork */}
        <div className="relative h-44 sm:h-52 shrink-0">
          <ShowArtwork show={show} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />

          {/* Top bar over banner */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChannelBadge channel={show.channel} />
              <span className="text-xs font-semibold text-white/95 drop-shadow">
                {show.title}
              </span>
              {article.isSpoiler && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-[#332612] text-[#FBD38D] text-[11px] font-semibold">
                  <ShieldAlert className="w-3 h-3" />
                  Spoiler
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l’article"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Source & relative time */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-white/90 min-w-0">
              <span className="font-semibold truncate">{article.source}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{formatRelativeTime(article.publishedAt)}</span>
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-black/55 hover:bg-black/80 text-white text-xs font-medium transition cursor-pointer shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              Partager
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <h2 className="tz-display text-[26px] sm:text-[30px] leading-[1.12] font-bold text-[var(--tz-text)] text-balance">
            {article.title}
          </h2>

          {/* En bref */}
          <section className="space-y-2">
            <h3 className="tz-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--tz-accent)]">
              En bref
            </h3>
            <p className="text-[15px] leading-relaxed text-[var(--tz-text)]">
              {article.excerpt
                ? article.excerpt
                : `Actualité publiée par ${article.source} à propos de ${show.title}. Ce flux ne fournit pas d’extrait détaillé ; consultez l’article d’origine ci-dessous pour découvrir l’ensemble des informations.`}
            </p>
          </section>

          {/* Repères sur l'émission */}
          <section className="pt-4 border-t border-[var(--tz-border)] space-y-2.5">
            <h3 className="tz-display text-sm font-bold uppercase tracking-[0.06em] text-[var(--tz-muted)]">
              Repères sur l’émission
            </h3>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--tz-text)]">
              <span className="font-semibold">{show.channel}</span>
              <span className="text-[var(--tz-muted)]" aria-hidden="true">·</span>
              <span>{show.seasonLabel}</span>
              {nextEvent && (
                <>
                  <span className="text-[var(--tz-muted)]" aria-hidden="true">·</span>
                  <span className="text-[var(--tz-muted)]">
                    Prochain rendez-vous : {formatEventDate(nextEvent)}
                  </span>
                </>
              )}
            </div>
            {safeHighlight && (
              <p className="text-sm leading-relaxed text-[var(--tz-muted)]">
                {safeHighlight.text}
              </p>
            )}
          </section>

          {/* Copyright notice */}
          <p className="text-xs leading-relaxed text-[var(--tz-muted)] pt-3 border-t border-[var(--tz-border)]">
            Aperçu éditorial respectueux des droits d’auteur : Télézapp ne reproduit jamais l’article intégral d’un média et renvoie directement vers {article.source}.
          </p>
        </div>

        {/* Bottom action bar */}
        <div className="p-4 border-t border-[var(--tz-border)] bg-[var(--tz-surface-high)] flex flex-col sm:flex-row gap-2.5 shrink-0 tz-safe-bottom">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-sm font-semibold hover:opacity-90 transition"
            >
              Lire sur {article.source}
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          )}
          {!openedFromShowDetail && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShow(show.id);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-xl bg-[var(--tz-surface)] border border-[var(--tz-border)] text-[var(--tz-text)] text-sm font-semibold hover:border-[var(--tz-accent)] transition cursor-pointer"
            >
              Voir la fiche
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
