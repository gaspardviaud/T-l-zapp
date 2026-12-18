import { SHOWS, SHOW_BY_ID } from './data/shows';
import type { AutoPoll, PersistedState, RSSNewsItem, ShowEvent } from './types';

export const STORAGE_KEY = 'telezapp_state_v1';
export const THEME_KEY = 'telezapp_theme';

export function createInitialState(): PersistedState {
  const defaultFollowed = SHOWS.filter((s) => s.defaultFollowed).map((s) => s.id);
  const now = new Date().toISOString();
  return {
    followedIds: defaultFollowed,
    reminders: {},
    favoriteVotes: {
      'star-academy': {
        melina: 18,
        cameron: 14,
        felix: 16,
        maud: 11,
        zoe: 21,
        leeloo: 9,
        noemie: 8,
        isabella: 10,
      },
      'le-meilleur-patissier': {
        nidae: 24,
        anthony: 19,
        valentin: 15,
      },
    },
    userFavoritePick: {},
    predictions: {},
    pollVotes: {},
    alerts: [
      {
        id: 'welcome-tz',
        kind: 'system',
        title: 'Bienvenue sur Télézapp',
        body: 'Suivez vos émissions favorites, activez le mode anti-spoiler et pronostiquez les prochains primes sans compte ni publicité.',
        timestamp: now,
        read: false,
      },
    ],
    prefs: {
      autoSync: true,
      antiSpoiler: true,
      remindersEnabled: true,
    },
    rssCache: {},
    lastUpdated: null,
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const initial = createInitialState();
    return {
      followedIds: Array.isArray(parsed.followedIds) ? parsed.followedIds : initial.followedIds,
      reminders: parsed.reminders && typeof parsed.reminders === 'object' ? parsed.reminders : {},
      favoriteVotes:
        parsed.favoriteVotes && typeof parsed.favoriteVotes === 'object'
          ? parsed.favoriteVotes
          : initial.favoriteVotes,
      userFavoritePick:
        parsed.userFavoritePick && typeof parsed.userFavoritePick === 'object'
          ? parsed.userFavoritePick
          : {},
      predictions:
        parsed.predictions && typeof parsed.predictions === 'object' ? parsed.predictions : {},
      pollVotes: parsed.pollVotes && typeof parsed.pollVotes === 'object' ? parsed.pollVotes : {},
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : initial.alerts,
      prefs: {
        autoSync: parsed.prefs?.autoSync ?? true,
        antiSpoiler: parsed.prefs?.antiSpoiler ?? true,
        remindersEnabled: parsed.prefs?.remindersEnabled ?? true,
      },
      rssCache: parsed.rssCache && typeof parsed.rssCache === 'object' ? parsed.rssCache : {},
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : null,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded or storage disabled; ignore silently
  }
}

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .trim();
}

export function formatRelativeTime(isoDate: string | null): string {
  if (!isoDate) return 'Pas encore actualisé';
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return 'À l’instant';
  const diffSec = Math.max(0, Math.floor((Date.now() - target) / 1000));
  if (diffSec < 45) return 'à l’instant';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `il y a ${diffHour} h`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'hier';
  return `il y a ${diffDay} j`;
}

export function getEventCountdown(dateTime: string): { label: string; isPast: boolean; isToday: boolean } {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const d = new Date(dateTime.length === 10 ? `${dateTime}T00:00:00` : dateTime);
  const targetStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((targetStart - todayStart) / (24 * 60 * 60 * 1000));

  if (diffDays < 0) return { label: 'Passé', isPast: true, isToday: false };
  if (diffDays === 0) return { label: 'Aujourd’hui', isPast: false, isToday: true };
  if (diffDays === 1) return { label: 'Demain', isPast: false, isToday: false };
  return { label: `J-${diffDays}`, isPast: false, isToday: false };
}

export function formatEventDate(ev: ShowEvent): string {
  const d = new Date(ev.dateTime.length === 10 ? `${ev.dateTime}T12:00:00` : ev.dateTime);
  const dateStr = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d);
  if (ev.allDay || ev.dateTime.length === 10) {
    return `${dateStr} · Journée`;
  }
  const timeStr = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
  return `${dateStr} · ${timeStr.replace(':', 'h')}`;
}

export function formatMonthHeading(dateTime: string): string {
  const d = new Date(dateTime.length === 10 ? `${dateTime}T12:00:00` : dateTime);
  const label = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(d);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function toIcsTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function toIcsDate(isoDate: string): string {
  return isoDate.slice(0, 10).replace(/-/g, '');
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function downloadEventIcs(ev: ShowEvent, showTitle: string, withReminder: boolean): void {
  const uid = `${ev.id}@telezapp.fr`;
  const nowStamp = toIcsTimestamp(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Telezapp//Agenda FR//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `SUMMARY:${escapeIcsText(ev.title)}`,
    `DESCRIPTION:${escapeIcsText(ev.description || `Rendez-vous ${showTitle} repéré sur Télézapp.`)}`,
    `LOCATION:${escapeIcsText(ev.location || showTitle)}`,
  ];

  if (ev.allDay || ev.dateTime.length === 10) {
    const start = new Date(`${ev.dateTime.slice(0, 10)}T00:00:00`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.dateTime)}`);
    lines.push(`DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replace(/-/g, '')}`);
  } else {
    const start = new Date(ev.dateTime);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    lines.push(`DTSTART:${toIcsTimestamp(start)}`);
    lines.push(`DTEND:${toIcsTimestamp(end)}`);
  }

  if (withReminder) {
    lines.push('BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', `DESCRIPTION:${escapeIcsText(ev.title)} dans 1 heure`, 'END:VALARM');
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarUrl(ev: ShowEvent): string {
  const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  let datesParam = '';
  if (ev.allDay || ev.dateTime.length === 10) {
    const start = toIcsDate(ev.dateTime);
    const endObj = new Date(`${ev.dateTime.slice(0, 10)}T00:00:00`);
    endObj.setDate(endObj.getDate() + 1);
    datesParam = `${start}/${endObj.toISOString().slice(0, 10).replace(/-/g, '')}`;
  } else {
    const start = new Date(ev.dateTime);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    datesParam = `${toIcsTimestamp(start)}/${toIcsTimestamp(end)}`;
  }

  const params = new URLSearchParams({
    text: ev.title,
    dates: datesParam,
    details: ev.description || 'Rendez-vous ajouté depuis Télézapp.',
    location: ev.location || 'TV France',
  });
  return `${base}&${params.toString()}`;
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function shareContent(title: string, text: string, url?: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, ...(url ? { url } : {}) });
      return 'shared';
    }
  } catch {
    // User cancelled or share unsupported; fall back to clipboard
  }
  try {
    const payload = url ? `${text}\n${url}` : text;
    await navigator.clipboard.writeText(payload);
    return 'copied';
  } catch {
    return 'failed';
  }
}

const FALLBACK_DAILY_POLLS: Array<{ showId: string; question: string; options: string[] }> = [
  {
    showId: 'star-academy',
    question: 'Quel moment attendez-vous le plus lors du prime de samedi ?',
    options: ['Les duos avec artistes', 'Les prestations des nommés', 'Le verdict du public'],
  },
  {
    showId: 'le-meilleur-patissier',
    question: 'Mardi soir sur M6 : quel défi vous donne le plus envie ?',
    options: ['Revisiter un classique', 'L’épreuve technique surprise', 'La pièce créative'],
  },
  {
    showId: 'amour-est-dans-le-pre',
    question: 'Impatient(e) de découvrir les portraits le 4 janvier ?',
    options: ['Oui, dès le premier soir', 'Plutôt en replay', 'J’attends les speed-datings'],
  },
  {
    showId: 'danse-avec-les-stars',
    question: 'Quel duo avez-vous le plus hâte de voir sur le parquet ?',
    options: ['Une célébrité chanteuse', 'Un humoriste surprise', 'Un créateur de contenu'],
  },
  {
    showId: 'the-voice',
    question: 'Que pensez-vous du quatuor Mika, Tayc, Suzane et Marine ?',
    options: ['Très complémentaire', 'Curieux de voir l’alchimie', 'J’attends les premières auditions'],
  },
  {
    showId: 'top-chef',
    question: 'Quel format d’épreuve vous marque le plus dans Top Chef ?',
    options: ['La boîte noire', 'La guerre des restos', 'Le coup de feu'],
  },
];

function simpleHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateDailyAutoPolls(rssCache: Record<string, RSSNewsItem[]>): AutoPoll[] {
  const todayKey = new Date().toISOString().slice(0, 10);
  const allSafeNews: RSSNewsItem[] = Object.values(rssCache)
    .flat()
    .filter((item) => !item.isSpoiler && SHOW_BY_ID[item.showId]);

  // Sort deterministically by dateKey + id
  const sorted = [...allSafeNews].sort(
    (a, b) => simpleHash(`${todayKey}-${a.id}`) - simpleHash(`${todayKey}-${b.id}`)
  );

  const selected: AutoPoll[] = [];
  const usedShows = new Set<string>();

  for (const item of sorted) {
    if (selected.length >= 2) break;
    if (usedShows.has(item.showId)) continue;
    usedShows.add(item.showId);
    const show = SHOW_BY_ID[item.showId];
    const cleanTitle = item.title.length > 78 ? `${item.title.slice(0, 75).replace(/\s+\S*$/, '')}…` : item.title;

    selected.push({
      id: `auto-${todayKey}-${item.id}`,
      showId: item.showId,
      question: `${show.title} : « ${cleanTitle} » — quel est votre avis ?`,
      options: ['C’est une super nouvelle', 'Curieux de voir la suite', 'Pas convaincu(e)'],
      articleId: item.id,
      articleTitle: item.title,
      sourceLabel: item.source,
      dateKey: todayKey,
      isFallback: false,
    });
  }

  // Deterministic local fallback if offline or fewer than 2 safe RSS articles
  const dayIndex = simpleHash(todayKey) % FALLBACK_DAILY_POLLS.length;
  let offset = 0;
  while (selected.length < 2 && offset < FALLBACK_DAILY_POLLS.length) {
    const candidate = FALLBACK_DAILY_POLLS[(dayIndex + offset) % FALLBACK_DAILY_POLLS.length];
    offset += 1;
    if (usedShows.has(candidate.showId)) continue;
    usedShows.add(candidate.showId);
    selected.push({
      id: `auto-local-${todayKey}-${candidate.showId}`,
      showId: candidate.showId,
      question: candidate.question,
      options: candidate.options,
      sourceLabel: 'Sélection du jour Télézapp',
      dateKey: todayKey,
      isFallback: true,
    });
  }

  return selected;
}
