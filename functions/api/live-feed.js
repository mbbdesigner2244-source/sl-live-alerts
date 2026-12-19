// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// Real-Time Localized News (prioritizes Sinhala sources for `si` + free Google Translate GTX endpoint)
// + RSS thumbnail extraction + ESPN Multi-Sports Scoreboards.

const LOCAL_SI_FEEDS = [
  { source: 'Hiru News', lang: 'si', url: 'https://www.hirunews.lk/rss/sinhala.xml' },
  { source: 'Ada Derana Sinhala', lang: 'si', url: 'https://sinhala.adaderana.lk/rss.php' },
  { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
  { source: 'Lankadeepa', lang: 'si', url: 'https://www.lankadeepa.lk/rss.php' },
];

const LOCAL_EN_FEEDS = [
  { source: 'Ada Derana', lang: 'en', url: 'https://www.adaderana.lk/rss.php' },
  { source: 'Newsfirst', lang: 'en', url: 'https://www.newsfirst.lk/feed/' },
  { source: 'Daily Mirror', lang: 'en', url: 'https://www.dailymirror.lk/RSS_Feeds/breaking-news/108' },
];

const GLOBAL_FEEDS = [
  { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { source: 'Al Jazeera', lang: 'en', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { source: 'The Guardian World', lang: 'en', url: 'https://www.theguardian.com/world/rss' },
];

const SPORTS_FEEDS = [
  { source: 'ESPNcricinfo', sport: 'cricket', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { source: 'BBC Cricket', sport: 'cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { source: 'BBC Football', sport: 'football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
  { source: 'BBC Rugby', sport: 'rugby', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml' },
  { source: 'BBC Tennis', sport: 'tennis', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml' },
  { source: 'BBC F1', sport: 'f1', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml' },
];

const ESPN_SCOREBOARDS = [
  { sport: 'cricket', url: 'https://site.api.espn.com/apis/site/v2/sports/cricket/8039/scoreboard' },
  { sport: 'football', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { sport: 'rugby', url: 'https://site.api.espn.com/apis/site/v2/sports/rugby/267979/scoreboard' },
  { sport: 'tennis', url: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
  { sport: 'f1', url: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { sport: 'basketball', url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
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
  for (let i = 0; i < Math.min(matches.length, 10); i++) {
    const block = matches[i];
    const title = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const rawDesc = (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '';
    const desc = stripTags(rawDesc);
    const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = stripTags((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const image = extractImage(block) || extractImage(rawDesc);
    if (!title) continue;

    const summary =
      desc && desc.toLowerCase() !== title.toLowerCase()
        ? desc.slice(0, 210)
        : `Reported by ${feedMeta.source}. Tap to read the full update.`;
    const fullContent = desc && desc.length > 90 ? desc : `${title}\n\n${summary}`;

    let isoTime = new Date().toISOString();
    if (pubDate) {
      const parsed = Date.parse(pubDate);
      if (!Number.isNaN(parsed)) isoTime = new Date(parsed).toISOString();
    }

    items.push({
      id: `cf-${region}-${feedMeta.source.toLowerCase().replace(/\W+/g, '')}-${i}`,
      region,
      origLang: feedMeta.lang || 'en',
      source: feedMeta.source,
      timestamp: isoTime,
      link,
      image,
      category: feedMeta.sport || (region === 'local' ? 'Sri Lanka' : 'World'),
      title: { si: title, en: title, ta: title },
      summary: { si: summary, en: summary, ta: summary },
      fullContent: { si: fullContent, en: fullContent, ta: fullContent },
    });
  }
  return items;
}

async function fetchWithTimeout(url, ms = 5000) {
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
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      all.push(...r.value);
    }
  }
  return all;
}

// Free Google Translate public GTX endpoint (used for non-target-language headlines/summaries)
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
  } catch {
    // keep original on error
  }
  return text;
}

async function localizeItems(items, targetLang, maxTranslate = 12) {
  if (targetLang === 'en') return items;
  let count = 0;
  const tasks = items.map(async (item) => {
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
  });
  return Promise.all(tasks);
}

async function fetchScoreboards() {
  const out = {};
  await Promise.allSettled(
    ESPN_SCOREBOARDS.map(async ({ sport, url }) => {
      const raw = await fetchWithTimeout(url, 4800);
      const data = JSON.parse(raw);
      out[sport] = (data.events || []).slice(0, 8).map((ev) => {
        const comp = ev.competitions?.[0] || {};
        const competitors = comp.competitors || [];
        return {
          id: ev.id,
          name: ev.name || ev.shortName || '',
          date: ev.date,
          venue: comp.venue?.fullName || '',
          format: comp.notes?.[0]?.headline || ev.season?.slug || '',
          status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
          state: comp.status?.type?.state || 'pre', // 'pre' | 'in' | 'post'
          teamA:
            competitors[0]?.team?.shortDisplayName ||
            competitors[0]?.team?.displayName ||
            competitors[0]?.athlete?.displayName ||
            '',
          logoA: competitors[0]?.team?.logo || '',
          scoreA: competitors[0]?.score ?? '',
          teamB:
            competitors[1]?.team?.shortDisplayName ||
            competitors[1]?.team?.displayName ||
            competitors[1]?.athlete?.displayName ||
            '',
          logoB: competitors[1]?.team?.logo || '',
          scoreB: competitors[1]?.score ?? '',
        };
      });
    })
  );
  return out;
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

  // Cloudflare Cache API check
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  try {
    const localFeeds = lang === 'si' ? [...LOCAL_SI_FEEDS, ...LOCAL_EN_FEEDS.slice(0, 1)] : LOCAL_EN_FEEDS;
    const [rawLocal, rawGlobal, rawSports, scoreboards] = await Promise.all([
      fetchFeedGroup(localFeeds, 'local'),
      fetchFeedGroup(GLOBAL_FEEDS, 'international'),
      fetchFeedGroup(SPORTS_FEEDS, 'sports'),
      fetchScoreboards(),
    ]);

    const [local, international, sportsArticles] = await Promise.all([
      localizeItems(rawLocal.slice(0, 24), lang, 6),
      localizeItems(rawGlobal.slice(0, 24), lang, 12),
      localizeItems(rawSports.slice(0, 24), lang, 12),
    ]);

    const body = JSON.stringify({
      updatedAt: new Date().toISOString(),
      lang,
      runtime: 'cloudflare-pages',
      counts: {
        local: local.length,
        international: international.length,
        sports: sportsArticles.length,
      },
      news: { local, international },
      sports: { scoreboards, articles: sportsArticles },
    });

    const response = new Response(body, { status: 200, headers });
    if (cache && context.waitUntil) {
      context.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Live feed fetch failed', detail: err.message }),
      { status: 500, headers }
    );
  }
}
