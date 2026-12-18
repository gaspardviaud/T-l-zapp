export type Channel = 'TF1' | 'M6' | 'W9' | 'TMC' | 'France 2';

export type ShowStatus = 'en-cours' | 'bientot' | 'termine' | 'pause' | 'archive';

export type UpcomingBucket = 'announced' | 'unannounced';

export type ThemeMode = 'system' | 'light' | 'dark';

export type AppTab = 'accueil' | 'explorer' | 'bientot' | 'calendrier' | 'pronostics';

export type ArtKey =
  | 'stage_singing'
  | 'pastry_tent'
  | 'french_countryside'
  | 'tropical_island'
  | 'dance_studio'
  | 'cove_mediterranean'
  | 'gothic_chateau'
  | 'chef_kitchen'
  | 'glass_villa'
  | 'wedding_terrace'
  | 'drag_runway';

export interface Candidate {
  id: string;
  name: string;
  age?: number;
  city?: string;
  notes?: string;
  nominated?: boolean;
  nominatedLabel?: string;
  immunity?: boolean;
  duo?: string;
}

export interface ShowEvent {
  id: string;
  showId: string;
  title: string;
  dateTime: string; // ISO string or YYYY-MM-DD
  allDay?: boolean;
  description?: string;
  location?: string;
}

export interface PredictionDef {
  id: string;
  showId: string;
  question: string;
  deadline: string; // YYYY-MM-DD
  options: string[];
  kind: 'scored' | 'poll';
}

export interface SpoilerEntry {
  id: string;
  label: string;
  date?: string;
  content: string;
}

export interface ReferenceHighlight {
  id: string;
  title: string;
  text: string;
}

export interface ShowDef {
  id: string;
  title: string;
  channel: Channel;
  status: ShowStatus;
  upcomingBucket?: UpcomingBucket;
  seasonLabel: string; // Uniform "Saison X · <Statut>"
  shortDescription: string;
  artKey: ArtKey;
  artOverlay?: 'indigo' | 'sepia' | 'rose-amber' | 'gold' | 'coral-rose';
  artCropClass?: string;
  host?: string;
  juryOrTeam?: string;
  broadcastInfo?: string;
  nextBroadcastLabel?: string;
  sources: string[];
  referenceFacts: ReferenceHighlight[];
  candidates: Candidate[];
  events: ShowEvent[];
  predictions: PredictionDef[];
  spoilers: SpoilerEntry[];
  searchKeywords?: string[];
  defaultFollowed?: boolean;
}

export interface RSSNewsItem {
  id: string;
  showId: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  excerpt: string;
  isSpoiler: boolean;
}

export interface AutoPoll {
  id: string;
  showId: string;
  question: string;
  options: string[];
  articleId?: string;
  articleTitle?: string;
  sourceLabel: string;
  dateKey: string;
  isFallback?: boolean;
}

export interface PredictionEntry {
  predictionId: string;
  showId: string;
  question: string;
  choice: string;
  submittedAt: string;
  outcome: 'pending' | 'correct' | 'wrong';
}

export interface AlertItem {
  id: string;
  kind: 'follow' | 'reminder' | 'news' | 'prediction' | 'system';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  showId?: string;
}

export interface UserPreferences {
  autoSync: boolean;
  antiSpoiler: boolean;
  remindersEnabled: boolean;
}

export interface PersistedState {
  followedIds: string[];
  reminders: Record<string, boolean>; // eventId or `show:<id>` -> true
  favoriteVotes: Record<string, Record<string, number>>; // showId -> candidateId -> count
  userFavoritePick: Record<string, string>; // showId -> candidateId
  predictions: Record<string, PredictionEntry>; // predictionId -> entry
  pollVotes: Record<string, string>; // pollId -> option
  alerts: AlertItem[];
  prefs: UserPreferences;
  rssCache: Record<string, RSSNewsItem[]>;
  lastUpdated: string | null;
}
