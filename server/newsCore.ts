export interface RSSItem {
  id: string;
  showId: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  excerpt: string;
  isSpoiler: boolean;
}

interface CacheEntry {
  fetchedAt: number;
  items: RSSItem[];
}

const CACHE_TTL_MS = 20 * 60 * 1000;

export const SHOW_RSS_QUERIES: Record<string, { query: string; label: string }> = {
  'star-academy': { query: '"Star Academy" TF1', label: 'Star Academy' },
  'le-meilleur-patissier': { query: '"Le Meilleur Pâtissier" M6', label: 'Le Meilleur Pâtissier' },
  'amour-est-dans-le-pre': { query: '"L\'amour est dans le pré" M6', label: 'L’amour est dans le pré' },
  'ile-de-la-tentation': { query: '"L\'île de la tentation" W9', label: 'L’île de la tentation' },
  'danse-avec-les-stars': { query: '"Danse avec les stars" TF1', label: 'Danse avec les stars' },
  'les-traitres': { query: '"Les Traîtres" M6', label: 'Les Traîtres' },
  'the-voice': { query: '"The Voice" TF1', label: 'The Voice' },
  'top-chef': { query: '"Top Chef" M6', label: 'Top Chef' },
  'koh-lanta': { query: '"Koh-Lanta" TF1', label: 'Koh-Lanta' },
  'secret-story': { query: '"Secret Story" TMC OR TF1', label: 'Secret Story' },
  'drag-race-france': { query: '"Drag Race France" "France 2"', label: 'Drag Race France' },
  'maries-au-premier-regard': { query: '"Mariés au premier regard" M6', label: 'Mariés au premier regard' },
  'qui-veut-epouser-mon-fils': { query: '"Qui veut épouser mon fils" M6', label: 'Qui veut épouser mon fils ?' },
  'les-marseillais': { query: '"Les Marseillais" W9', label: 'Les Marseillais' },
  'love-island-france': { query: '"Love Island" France W9', label: 'Love Island France' },
  'la-ferme-celebrites': { query: '"La Ferme Célébrités" TF1', label: 'La Ferme Célébrités' },
};

const SPOILER_KEYWORDS = [
  'elimine',
  'elimination',
  "quitte l'aventure",
  'quitte le chateau',
  'quitte la competition',
  'abandonne',
  'gagnant',
  'gagnante',
  'remporte',
  'vainqueur',
  'sacre',
  'sacree',
  'devoile son secret',
  'est sorti',
  'est sortie',
  'depart de',
  'spoiler',
  'resultat',
  'qui a gagne',
  'tablier bleu',
  'evince',
  'evincee',
  'nomine',
  'vire',
];

const DEFAULT_SHOW_IDS = [
  'star-academy',
  'le-meilleur-patissier',
  'amour-est-dans-le-pre',
  'danse-avec-les-stars',
  'the-voice',
  'top-chef',
];

const newsCache = new Map<string, CacheEntry>();

function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase();
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 && n < 65535 ? String.fromCharCode(n) : ' ';
    });
}

function stripHtmlAndClean(raw: string): string {
  const decoded = decodeHtmlEntities(raw);
  const withoutTags = decoded.replace(/<[^>]*>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function detectSpoiler(title: string, excerpt: string): boolean {
  const haystack = normalizeText(`${title} ${excerpt}`);
  return SPOILER_KEYWORDS.some((kw) => haystack.includes(kw));
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? match[1] : '';
}

function parseRssXml(xml: string, showId: string, limit = 8): RSSItem[] {
  const items: RSSItem[] = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  for (const rawItem of itemMatches) {
    if (items.length >= limit) break;

    const rawTitle = extractTag(rawItem, 'title');
    const rawLink = extractTag(rawItem, 'link');
    const rawPubDate = extractTag(rawItem, 'pubDate');
    const rawDescription = extractTag(rawItem, 'description');
    const rawSource = extractTag(rawItem, 'source');

    let title = stripHtmlAndClean(rawTitle);
    const source = stripHtmlAndClean(rawSource) || 'Actualités TV';

    if (source && title.endsWith(` - ${source}`)) {
      title = title.slice(0, -` - ${source}`.length).trim();
    }

    const link = stripHtmlAndClean(rawLink);
    if (!title || !isSafeHttpUrl(link)) continue;

    let excerpt = stripHtmlAndClean(rawDescription);
    const normTitle = normalizeText(title);
    const normExcerpt = normalizeText(excerpt);
    if (
      !excerpt ||
      normExcerpt === normTitle ||
      normExcerpt.startsWith(normTitle.slice(0, Math.min(40, normTitle.length))) ||
      excerpt.length < 30
    ) {
      excerpt = '';
    } else {
      if (source && excerpt.endsWith(source)) {
        excerpt = excerpt.slice(0, -source.length).trim();
      }
      if (excerpt.length > 260) {
        excerpt = excerpt.slice(0, 257).replace(/\s+\S*$/, '') + '…';
      }
    }

    const parsedDate = new Date(stripHtmlAndClean(rawPubDate));
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const idHash = `${showId}-${Buffer.from(title.slice(0, 60)).toString('base64url').slice(0, 14)}`;

    items.push({
      id: idHash,
      showId,
      title,
      source,
      url: link,
      publishedAt,
      excerpt,
      isSpoiler: detectSpoiler(title, excerpt),
    });
  }

  return items;
}

export async function fetchShowRss(
  showId: string,
  forceRefresh = false
): Promise<{ items: RSSItem[]; fetchedAt: number; stale: boolean }> {
  const entry = SHOW_RSS_QUERIES[showId];
  if (!entry) {
    return { items: [], fetchedAt: Date.now(), stale: false };
  }

  const cached = newsCache.get(showId);
  const now = Date.now();
  if (cached && !forceRefresh && now - cached.fetchedAt < CACHE_TTL_MS) {
    return { items: cached.items, fetchedAt: cached.fetchedAt, stale: false };
  }

  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(entry.query)}&hl=fr&gl=FR&ceid=FR:fr`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const response = await fetch(rssUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TelezappReader/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`RSS status ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRssXml(xml, showId, 8);
    newsCache.set(showId, { fetchedAt: now, items });
    return { items, fetchedAt: now, stale: false };
  } catch {
    if (cached) {
      return { items: cached.items, fetchedAt: cached.fetchedAt, stale: true };
    }
    return { items: [], fetchedAt: now, stale: true };
  }
}

export async function resolveNewsRequest(params: {
  show?: string;
  shows?: string;
  refresh?: boolean;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const rawShow = (params.show || '').trim();
  const force = Boolean(params.refresh);

  if (rawShow && rawShow !== 'all') {
    if (!Object.prototype.hasOwnProperty.call(SHOW_RSS_QUERIES, rawShow)) {
      return { status: 400, body: { error: 'Émission non reconnue.' } };
    }
    const result = await fetchShowRss(rawShow, force);
    return {
      status: 200,
      body: {
        showId: rawShow,
        items: result.items,
        fetchedAt: new Date(result.fetchedAt).toISOString(),
        stale: result.stale,
      },
    };
  }

  const rawList = params.shows || '';
  const requestedIds = rawList
    ? rawList
        .split(',')
        .map((s) => s.trim())
        .filter((id) => Object.prototype.hasOwnProperty.call(SHOW_RSS_QUERIES, id))
        .slice(0, 8)
    : DEFAULT_SHOW_IDS;

  const results = await Promise.all(requestedIds.map((id) => fetchShowRss(id, force)));
  const combined: RSSItem[] = [];
  let anyStale = false;
  let latestFetch = 0;

  for (const r of results) {
    combined.push(...r.items);
    if (r.stale) anyStale = true;
    if (r.fetchedAt > latestFetch) latestFetch = r.fetchedAt;
  }

  combined.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return {
    status: 200,
    body: {
      items: combined.slice(0, 48),
      fetchedAt: new Date(latestFetch || Date.now()).toISOString(),
      stale: anyStale,
    },
  };
}
