// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// 100% REAL Google News Official RSS + BBC Sinhala/Tamil/Asia + ESPNcricinfo REAL Live Scores RSS
// + ESPN Public Scoreboards (Football, UCL, NBA, F1, Tennis) + GTX Translation Cache.

const NEWS_BY_LANG = {
  si: {
    local: [
      { source: 'Google News LK', lang: 'si', url: 'https://news.google.com/rss?hl=si&gl=LK&ceid=LK:si' },
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
    ],
    international: [
      { source: 'BBC Sinhala World', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
      { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    ],
  },
  ta: {
    local: [
      { source: 'Google News LK', lang: 'ta', url: 'https://news.google.com/rss?hl=ta&gl=LK&ceid=LK:ta' },
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    ],
    international: [
      { source: 'BBC Tamil World', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
      { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    ],
  },
  en: {
    local: [
      { source: 'Google News LK', lang: 'en', url: 'https://news.google.com/rss?hl=en-LK&gl=LK&ceid=LK:en' },
      { source: 'BBC Asia', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/asia/rss.xml' },
    ],
    international: [
      { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
      { source: 'Al Jazeera', lang: 'en', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    ],
  },
};

const SPORTS_FEEDS = [
  { source: 'ESPNcricinfo', sport: 'cricket', lang: 'en', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { source: 'BBC Cricket', sport: 'cricket', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { source: 'BBC Football', sport: 'football', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
  { source: 'BBC F1', sport: 'f1', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml' },
  { source: 'BBC Tennis', sport: 'tennis', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml' },
  { source: 'BBC Rugby', sport: 'rugby', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml' },
];

const ESPN_SCOREBOARDS = [
  { sport: 'football', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { sport: 'ucl', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard' },
  { sport: 'basketball', url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
  { sport: 'f1', url: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { sport: 'tennis', url: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
];

function stripTags(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractImage(block = '') {
  const m1 = block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
  if (m1?.[1]) return m1[1];
  const m2 = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
  if (m2?.[1]) return m2[1];
  const m3 = block.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (m3?.[1] && /\.(jpg|jpeg|png|webp)/i.test(m3[1])) return m3[1];
  const m4 = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (m4?.[1]) return m4[1];
  return '';
}

function parseRssItems(xml, feedMeta, region) {
  const items = [];
  const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (let i = 0; i < Math.min(matches.length, 15); i++) {
    const block = matches[i];
    const title = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const rawDesc = (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '';
    const desc = stripTags(rawDesc);
    const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = stripTags((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const image = extractImage(block) || extractImage(rawDesc);
    if (!title) continue;

    const cleanSummary =
      desc && desc.toLowerCase() !== title.toLowerCase()
        ? desc.slice(0, 220)
        : `Published by ${feedMeta.source}. Open article to read the full report.`;
    const fullContent = desc && desc.length > 90 ? desc : `${title}\n\n${cleanSummary}`;

    let isoTime = new Date().toISOString();
    if (pubDate) {
      const parsed = Date.parse(pubDate);
      if (!Number.isNaN(parsed)) isoTime = new Date(parsed).toISOString();
    }

    items.push({
      id: `live-${region}-${feedMeta.source.toLowerCase().replace(/\W+/g, '')}-${i}`,
      region,
      origLang: feedMeta.lang || 'en',
      source: feedMeta.source,
      timestamp: isoTime,
      link,
      image,
      category: feedMeta.sport || (region === 'local' ? 'Sri Lanka' : 'World'),
      title: { si: title, en: title, ta: title },
      summary: { si: cleanSummary, en: cleanSummary, ta: cleanSummary },
      fullContent: { si: fullContent, en: fullContent, ta: fullContent },
    });
  }
  return items;
}

async function fetchWithTimeout(url, ms = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SLLiveAlerts/2.0 (CloudflarePages)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFeedGroup(feeds, region) {
  const results = await Promise.allSettled(
    feeds.map(async (f) => {
      const xml = await fetchWithTimeout(f.url);
      return parseRssItems(xml, f, region);
    })
  );
  const all = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) all.push(...r.value);
  }
  return all.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

async function fetchRealCricketScores() {
  try {
    const xml = await fetchWithTimeout('https://static.cricinfo.com/rss/livescores.xml', 5000);
    const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    return matches.slice(0, 12).map((block, i) => {
      const rawTitle = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
      const parts = rawTitle.split(/\s+v\s+/i);
      const isLive = rawTitle.includes('*');
      return {
        id: `cric-live-${i}`,
        state: isLive ? 'in' : 'post',
        format: 'LIVE CRICKET',
        venue: 'ESPNcricinfo',
        teamA: parts[0]?.replace(/\*/g, '').trim() || rawTitle,
        scoreA: '',
        teamB: parts[1]?.replace(/\*/g, '').trim() || '',
        scoreB: '',
        status: isLive ? 'Match in progress — tap for live card' : 'Latest score from ESPNcricinfo',
        link,
      };
    });
  } catch {
    return [];
  }
}

async function fetchScoreboards() {
  const out = { cricket: await fetchRealCricketScores() };
  await Promise.allSettled(
    ESPN_SCOREBOARDS.map(async ({ sport, url }) => {
      const raw = await fetchWithTimeout(url, 4800);
      const data = JSON.parse(raw);
      const key = sport === 'ucl' ? 'football' : sport;
      const mapped = (data.events || []).slice(0, 8).map((ev) => {
        const comp = ev.competitions?.[0] || {};
        const competitors = comp.competitors || [];
        return {
          id: ev.id,
          name: ev.name || ev.shortName || '',
          date: ev.date,
          venue: comp.venue?.fullName || '',
          format: comp.notes?.[0]?.headline || (sport === 'ucl' ? 'UCL' : ev.season?.slug || sport.toUpperCase()),
          status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
          state: comp.status?.type?.state || 'pre',
          teamA: competitors[0]?.team?.shortDisplayName || competitors[0]?.team?.displayName || competitors[0]?.athlete?.displayName || '',
          logoA: competitors[0]?.team?.logo || '',
          scoreA: competitors[0]?.score ?? '',
          teamB: competitors[1]?.team?.shortDisplayName || competitors[1]?.team?.displayName || competitors[1]?.athlete?.displayName || '',
          logoB: competitors[1]?.team?.logo || '',
          scoreB: competitors[1]?.score ?? '',
        };
      });
      out[key] = [...(out[key] || []), ...mapped];
    })
  );
  return out;
}

async function translateText(text, targetLang) {
  if (!text || targetLang === 'en') return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text.slice(0, 260))}`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((part) => part?.[0] || '').join('').trim() || text;
    }
  } catch {}
  return text;
}

async function localizeItems(items, targetLang, maxTranslate = 14) {
  if (targetLang === 'en') return items;
  let count = 0;
  return Promise.all(
    items.map(async (item) => {
      if (item.origLang === targetLang) return item;
      if (count >= maxTranslate) return item;
      count += 1;
      const [trTitle, trSummary] = await Promise.all([
        translateText(item.title.en, targetLang),
        translateText(item.summary.en, targetLang),
      ]);
      return {
        ...item,
        title: { ...item.title, [targetLang]: trTitle },
        summary: { ...item.summary, [targetLang]: trSummary },
        fullContent: { ...item.fullContent, [targetLang]: trSummary },
      };
    })
  );
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const lang = ['si', 'en', 'ta'].includes(url.searchParams.get('lang'))
    ? url.searchParams.get('lang')
    : 'si';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=180',
  };

  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  try {
    const langCfg = NEWS_BY_LANG[lang] || NEWS_BY_LANG.si;
    const [rawLocal, rawGlobal, rawSports, scoreboards] = await Promise.all([
      fetchFeedGroup(langCfg.local, 'local'),
      fetchFeedGroup(langCfg.international, 'international'),
      fetchFeedGroup(SPORTS_FEEDS, 'sports'),
      fetchScoreboards(),
    ]);

    const [local, international, sportsArticles] = await Promise.all([
      localizeItems(rawLocal.slice(0, 24), lang, 8),
      localizeItems(rawGlobal.slice(0, 24), lang, 12),
      localizeItems(rawSports.slice(0, 24), lang, 14),
    ]);

    const response = new Response(
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        lang,
        counts: { local: local.length, international: international.length, sports: sportsArticles.length },
        news: { local, international },
        sports: { scoreboards, articles: sportsArticles },
      }),
      { status: 200, headers }
    );

    if (cache && context.waitUntil) {
      context.waitUntil(cache.put(cacheUrlSafe(cacheKey), response.clone()));
    }
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Live feed error', detail: err.message }),
      { status: 500, headers }
    );
  }
}

function cacheUrlSafe(req) {
  return req;
}
