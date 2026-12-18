import React from 'react';
import { ArrowLeft, Bell, CheckCheck, Shield, Trash2, RefreshCw, Info } from 'lucide-react';
import type { AlertItem, UserPreferences } from '../types';
import { formatRelativeTime } from '../utils';
import { PWAInstallButton } from './PWAInstallButton';

interface AlertsViewProps {
  alerts: AlertItem[];
  prefs: UserPreferences;
  onBack: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onTogglePref: (key: keyof UserPreferences) => void;
  onOpenShow: (showId: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  prefs,
  onBack,
  onMarkAllRead,
  onClearAll,
  onTogglePref,
  onOpenShow,
}) => {
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <div className="space-y-6 tz-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl tz-surface text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer shrink-0"
            aria-label="Retour"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="tz-display text-3xl font-bold leading-none text-[var(--tz-text)]">
              Alertes &amp; réglages
            </h1>
            <p className="mt-1 text-xs text-[var(--tz-muted)]">
              {unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Tout est à jour'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg tz-surface text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-4 h-4" />
              Tout lire
            </button>
          )}
          {alerts.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg tz-surface text-xs font-semibold text-[var(--tz-muted)] hover:text-[var(--tz-danger)] transition cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              Effacer
            </button>
          )}
        </div>
      </div>

      {/* Preferences switches */}
      <section className="rounded-2xl tz-surface p-4 sm:p-5 space-y-4">
        <h2 className="tz-display text-xl font-bold text-[var(--tz-text)]">Préférences</h2>

        <div className="divide-y divide-[var(--tz-border)]">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <RefreshCw className="w-4 h-4 mt-0.5 text-[var(--tz-accent)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--tz-text)]">Synchro automatique</p>
                <p className="text-xs text-[var(--tz-muted)]">
                  Actualise les flux Google News RSS à l’ouverture de l’application.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.autoSync}
              onClick={() => onTogglePref('autoSync')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                prefs.autoSync ? 'bg-[var(--tz-accent)]' : 'bg-[var(--tz-surface-max)]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  prefs.autoSync ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Shield className="w-4 h-4 mt-0.5 text-[var(--tz-spoiler-text)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--tz-text)]">Mode anti-spoiler</p>
                <p className="text-xs text-[var(--tz-muted)]">
                  Masque les résultats et actus détectées comme spoilers jusqu’à votre confirmation.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.antiSpoiler}
              onClick={() => onTogglePref('antiSpoiler')}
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

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Bell className="w-4 h-4 mt-0.5 text-[var(--tz-accent)] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--tz-text)]">Rappels locaux</p>
                <p className="text-xs text-[var(--tz-muted)]">
                  Ajoute une alarme 1 h avant le prime dans les fichiers agenda et l’historique.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.remindersEnabled}
              onClick={() => onTogglePref('remindersEnabled')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                prefs.remindersEnabled ? 'bg-[var(--tz-accent)]' : 'bg-[var(--tz-surface-max)]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  prefs.remindersEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="pt-2">
          <PWAInstallButton variant="full" />
        </div>
      </section>

      {/* Alerts feed */}
      <section className="space-y-3">
        <h2 className="tz-display text-xl font-bold text-[var(--tz-text)]">Historique</h2>
        {alerts.length === 0 ? (
          <div className="rounded-2xl tz-surface p-8 text-center">
            <p className="text-sm text-[var(--tz-muted)]">
              Aucune alerte pour le moment. Suivez une émission ou activez un rappel pour alimenter ce fil.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl tz-surface divide-y divide-[var(--tz-border)] overflow-hidden">
            {alerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => {
                  if (alert.showId) onOpenShow(alert.showId);
                }}
                disabled={!alert.showId}
                className={`w-full text-left p-4 flex items-start gap-3 transition ${
                  alert.showId ? 'hover:bg-[var(--tz-surface-high)] cursor-pointer' : 'cursor-default'
                } ${!alert.read ? 'bg-[var(--tz-accent-container)]/35' : ''}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[var(--tz-text)] truncate">
                      {!alert.read && (
                        <span className="inline-block w-2 h-2 rounded-full bg-[var(--tz-accent)] mr-2 align-middle" />
                      )}
                      {alert.title}
                    </p>
                    <span className="text-[11px] text-[var(--tz-muted)] whitespace-nowrap shrink-0">
                      {formatRelativeTime(alert.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--tz-muted)]">{alert.body}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Legal notice */}
      <section className="rounded-2xl tz-surface p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[var(--tz-muted)] shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs leading-relaxed text-[var(--tz-muted)]">
          <p className="font-semibold text-[var(--tz-text)] text-sm">
            Application de fans non officielle
          </p>
          <p>
            Application de fans non officielle — Télézapp est indépendante et n’est affiliée ni à TF1, M6, W9, TMC ni à France Télévisions. Les actualités proviennent de flux publics Google News RSS et renvoient vers les médias sources. Les visuels sont des illustrations originales.
          </p>
          <p>
            Confidentialité : aucune donnée personnelle n’est collectée ni transmise à un serveur. Vos suivis, rappels, votes et pronostics restent enregistrés localement sur votre appareil.
          </p>
        </div>
      </section>
    </div>
  );
};
