import React from 'react';
import { CHANNEL_COLORS } from '../data/shows';
import type { Channel, ShowStatus } from '../types';

export const Wordmark: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="inline-flex items-baseline whitespace-nowrap shrink-0 select-none">
    <span
      className={`tz-display font-bold uppercase tracking-[0.04em] leading-none text-[var(--tz-text)] ${
        compact ? 'text-[22px]' : 'text-[26px]'
      }`}
    >
      TÉLÉZAPP
    </span>
    <span
      aria-hidden="true"
      className={`inline-block ml-1 bg-[var(--tz-accent)] rounded-[2px] shrink-0 ${
        compact ? 'w-[7px] h-[7px] mb-[2px]' : 'w-[8px] h-[8px] mb-[2px]'
      }`}
    />
  </span>
);

export const ChannelBadge: React.FC<{ channel: Channel; className?: string }> = ({
  channel,
  className = '',
}) => (
  <span
    style={{ backgroundColor: CHANNEL_COLORS[channel] }}
    className={`tz-display inline-flex items-center px-2 py-0.5 rounded-[5px] text-[12px] font-bold uppercase tracking-[0.04em] text-white leading-none whitespace-nowrap shrink-0 ${className}`}
  >
    {channel}
  </span>
);

export const StatusLabel: React.FC<{ status: ShowStatus; onMedia?: boolean }> = ({
  status,
  onMedia = false,
}) => {
  const labels: Record<ShowStatus, string> = {
    'en-cours': 'En cours',
    bientot: 'Bientôt',
    termine: 'Terminée',
    pause: 'En pause',
    archive: 'Archive',
  };

  if (onMedia) {
    const style =
      status === 'en-cours'
        ? 'bg-[var(--tz-accent)] text-[#0D0D0F]'
        : 'bg-black/65 text-[#F2EFE9] border border-white/20';
    return (
      <span
        className={`tz-display inline-flex items-center px-2 py-0.5 rounded-[5px] text-[12px] font-bold uppercase tracking-[0.04em] leading-none whitespace-nowrap shrink-0 ${style}`}
      >
        {labels[status]}
      </span>
    );
  }

  const textClass =
    status === 'en-cours'
      ? 'text-[var(--tz-accent)]'
      : status === 'bientot'
      ? 'text-[var(--tz-text)]'
      : 'text-[var(--tz-muted)]';

  return (
    <span className={`text-[12px] font-semibold whitespace-nowrap ${textClass}`}>
      {labels[status]}
    </span>
  );
};
