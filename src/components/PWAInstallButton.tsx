import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'full' }> = ({ variant = 'full' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'compact'
            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-xs font-semibold hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0'
            : 'w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-sm font-semibold hover:opacity-90 transition cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        Installer Télézapp
      </button>
    );
  }

  if (isIOS || variant === 'full') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'compact'
              ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg tz-surface-high text-xs font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer whitespace-nowrap shrink-0'
              : 'w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl tz-surface-high text-sm font-semibold text-[var(--tz-text)] hover:border-[var(--tz-accent)] transition cursor-pointer'
          }
        >
          <Download className="w-4 h-4 shrink-0" />
          Installer sur l’écran d’accueil
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-4 tz-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="Installer Télézapp"
          >
            <div className="w-full max-w-md rounded-2xl tz-surface-high p-5 shadow-2xl tz-sheet-in">
              <div className="flex items-start justify-between gap-3">
                <h3 className="tz-display text-2xl font-bold text-[var(--tz-text)]">
                  Ajouter Télézapp sur votre écran
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-w-[40px] min-h-[40px] -mt-1 -mr-1 flex items-center justify-center rounded-lg text-[var(--tz-muted)] hover:text-[var(--tz-text)] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm text-[var(--tz-text)] leading-relaxed">
                <div className="p-3 rounded-xl bg-[var(--tz-surface)]">
                  <p className="font-semibold flex items-center gap-2">
                    <Share className="w-4 h-4 text-[var(--tz-accent)]" />
                    iPhone / iPad (Safari)
                  </p>
                  <p className="mt-1 text-[var(--tz-muted)]">
                    Appuyez sur le bouton Partager dans la barre Safari, puis choisissez « Sur l’écran d’accueil ».
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--tz-surface)]">
                  <p className="font-semibold">Android (Chrome) &amp; ordinateur</p>
                  <p className="mt-1 text-[var(--tz-muted)]">
                    Ouvrez le menu du navigateur puis appuyez sur « Installer l’application » ou « Ajouter à l’écran d’accueil ».
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[var(--tz-accent)] text-[var(--tz-accent-text)] text-sm font-semibold hover:opacity-90 transition cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
