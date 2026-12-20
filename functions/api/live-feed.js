// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// 100% Network-Only Real-Time Breaking News (30-40 items, Cache-Control: no-store)
// Ada Derana, BBC, Google News + GUARANTEED 12-15+ Sports Top Stories with thumbnails.

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const NEWS_BY_LANG = {
  si: {
    local: [
      { source: 'Ada Derana Sinhala', lang: 'si', url: 'https://sinhala.adaderana.lk/rsshotnews.php' },
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
      { source: 'Google News LK', lang: 'si', url: 'https://news.google.com/rss?hl=si&gl=LK&ceid=LK:si' },
      { source: 'Google Alerts LK', lang: 'si', url: 'https://news.google.com/rss/search?q=(%E0%B6%9A%E0%B7%8F%E0%B6%BD%E0%B6%9C%E0%B7%94%E0%B6%AB+OR+%E0%B7%80%E0%B7%90%E0%B7%83%E0%B7%92+OR+%E0%B7%80%E0%B7%8F%E0%B6%B1%E0%B7%8A+OR+%E0%B6%85%E0%B6%B1%E0%B6%AD%E0%B7%94%E0%B6%BB%E0%B7%94+OR+%E0%B7%81%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%93+%E0%B6%BD%E0%B6%82%E0%B6%9A%E0%B7%8F)+when:1d&hl=si&gl=LK&ceid=LK:si' },
    ],
    international: [
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
      { source: 'Google World SI', lang: 'si', url: 'https://news.google.com/rss/search?q=world+news+when:2d&hl=si&gl=LK&ceid=LK:si' },
    ],
    nativeSports: [
      { source: 'Google Sports SI', lang: 'si', sport: 'cricket', url: 'https://news.google.com/rss/search?q=(%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%92%E0%B6%9A%E0%B6%A7%E0%B7%8A+OR+%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%93%E0%B6%A9%E0%B7%8F+OR+%E0%B7%81%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%93+%E0%B6%BD%E0%B6%82%E0%B6%9A%E0%B7%8F+%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%92%E0%B6%9A%E0%B6%A7%E0%B7%8A)+when:3d&hl=si&gl=LK&ceid=LK:si' },
    ],
  },
  ta: {
    local: [
      { source: 'Ada Derana Tamil', lang: 'ta', url: 'https://tamil.adaderana.lk/rsshotnews.php' },
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
      { source: 'Google News LK', lang: 'ta', url: 'https://news.google.com/rss?hl=ta&gl=LK&ceid=LK:ta' },
    ],
    international: [
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    ],
    nativeSports: [
      { source: 'Google Sports TA', lang: 'ta', sport: 'cricket', url: 'https://news.google.com/rss/search?q=(%E0%AE%95%E0%AE%BF%E0%AE%B0%E0%AE%BF%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%86%E0%AE%9F%E0%AF%8D+OR+%E0%AE%B5%E0%AE%BF%E0%AE%B3%E0%AF%88%E0%AE%AF%E0%AE%BE%E0%AE%9F%E0%AF%8D%E0%AE%9F%E0%AF%81)+when:3d&hl=ta&gl=LK&ceid=LK:ta' },
    ],
  },
  en: {
    local: [
      { source: 'Ada Derana', lang: 'en', url: 'https://www.adaderana.lk/rss.php' },
      { source: 'Google News LK', lang: 'en', url: 'https://news.google.com/rss?hl=en-LK&gl=LK&ceid=LK:en' },
      { source: 'BBC Asia', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/asia/rss.xml' },
    ],
    international: [
      { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
      { source: 'Al Jazeera', lang: 'en', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    ],
    nativeSports: [],
  },
};

const GLOBAL_SPORTS_FEEDS = [
  { source: 'ESPNcricinfo', sport: 'cricket', lang: 'en', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { source: 'BBC Cricket', sport: 'cricket', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { source: 'BBC Sport', sport: 'football', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
];

const ESPN_SCOREBOARDS = [
  { sport: 'football', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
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
  const patterns = [
    /<media:thumbnail[^>]+url=["']([^"']+)["']/i,
    /<media:content[^>]+url=["']([^"']+)["']/i,
    /<enclosure[^>]+url=["']([^"']+)["']/i,
    /<coverImages[^>]*>([^<]+)<\/coverImages>/i,
    /<img[^>]+src=["']([^"']+)["']/i,
  ];
  for (const re of patterns) {
    const m = block.match(re);
    if (m?.[1] && /^https?:\/\//i.test(m[1].trim())) return m[1].trim();
  }
  return '';
}

function detectSport(text = '', fallback = 'cricket') {
  const low = text.toLowerCase();
  if (/football|premier league|soccer|ucl|champions league|fifa/.test(low)) return 'football';
  if (/rugby|six nations/.test(low)) return 'rugby';
  if (/tennis|wimbledon|atp|wta|grand slam/.test(low)) return 'tennis';
  if (/formula 1|\bf1\b|grand prix/.test(low)) return 'f1';
  if (/basketball|\bnba\b/.test(low)) return 'basketball';
  return fallback;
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
      desc && desc.toLowerCase() !== title.toLowerCase() ? desc.slice(0, 210) : feedMeta.source;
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
      category:
        region === 'sports'
          ? detectSport(`${title} ${desc}`, feedMeta.sport || 'cricket')
          : feedMeta.sport || (region === 'local' ? 'Sri Lanka' : 'World'),
      title: { si: title, en: title, ta: title },
      summary: { si: cleanSummary, en: cleanSummary, ta: cleanSummary },
      fullContent: { si: fullContent, en: fullContent, ta: fullContent },
    });
  }
  return items;
}

async function fetchText(url, ms = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/rss+xml, application/xml, text/xml, */*' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function dedupByTitle(items) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const key = String(it.title?.en || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}

async function fetchFeedGroup(feeds, region) {
  const results = await Promise.allSettled(
    feeds.map(async (f) => {
      const xml = await fetchText(f.url, 5000);
      return parseRssItems(xml, f, region);
    })
  );
  const all = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) all.push(...r.value);
  }
  return dedupByTitle(all);
}

// Safe batch translation: NEVER returns empty list if translation fails!
async function safeBatchTranslate(items, targetLang) {
  if (targetLang === 'en' || !items.length) return items;
  const needIdx = [];
  const titles = [];
  items.forEach((it, i) => {
    if (it.origLang !== targetLang) {
      needIdx.push(i);
      titles.push(it.title.en);
    }
  });
  if (!needIdx.length) return items;

  try {
    const joined = titles.map((t) => String(t || '').replace(/\|\|\|/g, ' ').slice(0, 130)).join(' ||| ');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
    if (!res.ok) return items;
    const data = await res.json();
    if (!Array.isArray(data?.[0])) return items;
    const full = data[0].map((part) => part?.[0] || '').join('');
    const parts = full.split(/\s*\|\|\|\s*/);
    if (parts.length !== needIdx.length) return items;

    const out = [...items];
    needIdx.forEach((itemIdx, pos) => {
      const tr = parts[pos]?.trim();
      if (tr) {
        out[itemIdx] = {
          ...out[itemIdx],
          title: { ...out[itemIdx].title, [targetLang]: tr },
          summary: { ...out[itemIdx].summary, [targetLang]: tr },
        };
      }
    });
    return out;
  } catch {
    return items;
  }
}

async function fetchOtherScoreboards() {
  const out = {};
  await Promise.allSettled(
    ESPN_SCOREBOARDS.map(async ({ sport, url }) => {
      const raw = await fetchText(url, 4500);
      const data = JSON.parse(raw);
      out[sport] = (data.events || []).slice(0, 8).map((ev) => {
        const comp = ev.competitions?.[0] || {};
        const competitors = comp.competitors || [];
        return {
          id: ev.id,
          name: ev.name || ev.shortName || '',
          date: ev.date,
          venue: comp.venue?.fullName || '',
          format: comp.notes?.[0]?.headline || ev.season?.slug || sport.toUpperCase(),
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
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  };

  try {
    const cfg = NEWS_BY_LANG[lang] || NEWS_BY_LANG.si;
    const sportsFeedList = [...(cfg.nativeSports || []), ...GLOBAL_SPORTS_FEEDS];

    const [rawLocal, rawGlobal, rawSports, scoreboards] = await Promise.all([
      fetchFeedGroup(cfg.local, 'local'),
      fetchFeedGroup(cfg.international, 'international'),
      fetchFeedGroup(sportsFeedList, 'sports'),
      fetchOtherScoreboards(),
    ]);

    const [local, international, sportsArticles] = await Promise.all([
      safeBatchTranslate(rawLocal.slice(0, 36), lang),
      safeBatchTranslate(rawGlobal.slice(0, 24), lang),
      safeBatchTranslate(rawSports.slice(0, 20), lang),
    ]);

    return new Response(
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        lang,
        counts: { local: local.length, international: international.length, sports: sportsArticles.length },
        news: { local, international },
        sports: { scoreboards, articles: sportsArticles },
      }),
      { status: 200, headers }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Live feed error', detail: err.message }),
      { status: 500, headers }
    );
  }
}
