// server.ts
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// server/newsCore.ts
var CACHE_TTL_MS = 20 * 60 * 1e3;
var SHOW_RSS_QUERIES = {
  "star-academy": { query: '"Star Academy" TF1', label: "Star Academy" },
  "le-meilleur-patissier": { query: '"Le Meilleur P\xE2tissier" M6', label: "Le Meilleur P\xE2tissier" },
  "amour-est-dans-le-pre": { query: `"L'amour est dans le pr\xE9" M6`, label: "L\u2019amour est dans le pr\xE9" },
  "ile-de-la-tentation": { query: `"L'\xEEle de la tentation" W9`, label: "L\u2019\xEEle de la tentation" },
  "danse-avec-les-stars": { query: '"Danse avec les stars" TF1', label: "Danse avec les stars" },
  "les-traitres": { query: '"Les Tra\xEEtres" M6', label: "Les Tra\xEEtres" },
  "the-voice": { query: '"The Voice" TF1', label: "The Voice" },
  "top-chef": { query: '"Top Chef" M6', label: "Top Chef" },
  "koh-lanta": { query: '"Koh-Lanta" TF1', label: "Koh-Lanta" },
  "secret-story": { query: '"Secret Story" TMC OR TF1', label: "Secret Story" },
  "drag-race-france": { query: '"Drag Race France" "France 2"', label: "Drag Race France" },
  "maries-au-premier-regard": { query: '"Mari\xE9s au premier regard" M6', label: "Mari\xE9s au premier regard" },
  "qui-veut-epouser-mon-fils": { query: '"Qui veut \xE9pouser mon fils" M6', label: "Qui veut \xE9pouser mon fils ?" },
  "les-marseillais": { query: '"Les Marseillais" W9', label: "Les Marseillais" },
  "love-island-france": { query: '"Love Island" France W9', label: "Love Island France" },
  "la-ferme-celebrites": { query: '"La Ferme C\xE9l\xE9brit\xE9s" TF1', label: "La Ferme C\xE9l\xE9brit\xE9s" }
};
var SPOILER_KEYWORDS = [
  "elimine",
  "elimination",
  "quitte l'aventure",
  "quitte le chateau",
  "quitte la competition",
  "abandonne",
  "gagnant",
  "gagnante",
  "remporte",
  "vainqueur",
  "sacre",
  "sacree",
  "devoile son secret",
  "est sorti",
  "est sortie",
  "depart de",
  "spoiler",
  "resultat",
  "qui a gagne",
  "tablier bleu",
  "evince",
  "evincee",
  "nomine",
  "vire"
];
var DEFAULT_SHOW_IDS = [
  "star-academy",
  "le-meilleur-patissier",
  "amour-est-dans-le-pre",
  "danse-avec-les-stars",
  "the-voice",
  "top-chef"
];
var newsCache = /* @__PURE__ */ new Map();
function normalizeText(input) {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").toLowerCase();
}
function decodeHtmlEntities(str) {
  return str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_m, code) => {
    const n = Number(code);
    return Number.isFinite(n) && n > 0 && n < 65535 ? String.fromCharCode(n) : " ";
  });
}
function stripHtmlAndClean(raw) {
  const decoded = decodeHtmlEntities(raw);
  const withoutTags = decoded.replace(/<[^>]*>/g, " ");
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, " ").trim();
}
function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function detectSpoiler(title, excerpt) {
  const haystack = normalizeText(`${title} ${excerpt}`);
  return SPOILER_KEYWORDS.some((kw) => haystack.includes(kw));
}
function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(regex);
  return match ? match[1] : "";
}
function parseRssXml(xml, showId, limit = 8) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
  for (const rawItem of itemMatches) {
    if (items.length >= limit) break;
    const rawTitle = extractTag(rawItem, "title");
    const rawLink = extractTag(rawItem, "link");
    const rawPubDate = extractTag(rawItem, "pubDate");
    const rawDescription = extractTag(rawItem, "description");
    const rawSource = extractTag(rawItem, "source");
    let title = stripHtmlAndClean(rawTitle);
    const source = stripHtmlAndClean(rawSource) || "Actualit\xE9s TV";
    if (source && title.endsWith(` - ${source}`)) {
      title = title.slice(0, -` - ${source}`.length).trim();
    }
    const link = stripHtmlAndClean(rawLink);
    if (!title || !isSafeHttpUrl(link)) continue;
    let excerpt = stripHtmlAndClean(rawDescription);
    const normTitle = normalizeText(title);
    const normExcerpt = normalizeText(excerpt);
    if (!excerpt || normExcerpt === normTitle || normExcerpt.startsWith(normTitle.slice(0, Math.min(40, normTitle.length))) || excerpt.length < 30) {
      excerpt = "";
    } else {
      if (source && excerpt.endsWith(source)) {
        excerpt = excerpt.slice(0, -source.length).trim();
      }
      if (excerpt.length > 260) {
        excerpt = excerpt.slice(0, 257).replace(/\s+\S*$/, "") + "\u2026";
      }
    }
    const parsedDate = new Date(stripHtmlAndClean(rawPubDate));
    const publishedAt = Number.isNaN(parsedDate.getTime()) ? (/* @__PURE__ */ new Date()).toISOString() : parsedDate.toISOString();
    const idHash = `${showId}-${Buffer.from(title.slice(0, 60)).toString("base64url").slice(0, 14)}`;
    items.push({
      id: idHash,
      showId,
      title,
      source,
      url: link,
      publishedAt,
      excerpt,
      isSpoiler: detectSpoiler(title, excerpt)
    });
  }
  return items;
}
async function fetchShowRss(showId, forceRefresh = false) {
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
        "User-Agent": "Mozilla/5.0 (compatible; TelezappReader/1.0)",
        Accept: "application/rss+xml, application/xml, text/xml"
      }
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
async function resolveNewsRequest(params) {
  const rawShow = (params.show || "").trim();
  const force = Boolean(params.refresh);
  if (rawShow && rawShow !== "all") {
    if (!Object.prototype.hasOwnProperty.call(SHOW_RSS_QUERIES, rawShow)) {
      return { status: 400, body: { error: "\xC9mission non reconnue." } };
    }
    const result = await fetchShowRss(rawShow, force);
    return {
      status: 200,
      body: {
        showId: rawShow,
        items: result.items,
        fetchedAt: new Date(result.fetchedAt).toISOString(),
        stale: result.stale
      }
    };
  }
  const rawList = params.shows || "";
  const requestedIds = rawList ? rawList.split(",").map((s) => s.trim()).filter((id) => Object.prototype.hasOwnProperty.call(SHOW_RSS_QUERIES, id)).slice(0, 8) : DEFAULT_SHOW_IDS;
  const results = await Promise.all(requestedIds.map((id) => fetchShowRss(id, force)));
  const combined = [];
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
      stale: anyStale
    }
  };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.get("/api/news", async (req, res) => {
    res.setHeader("Cache-Control", "public, max-age=300");
    const result = await resolveNewsRequest({
      show: typeof req.query.show === "string" ? req.query.show : void 0,
      shows: typeof req.query.shows === "string" ? req.query.shows : void 0,
      refresh: req.query.refresh === "1"
    });
    return res.status(result.status).json(result.body);
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`T\xE9l\xE9zapp server ready on port ${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Server startup failed:", err);
  process.exit(1);
});
