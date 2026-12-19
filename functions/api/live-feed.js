// Cloudflare Pages Function: /api/live-feed
// Real-Time Sri Lanka & Global News (30-50+) + ESPN Multi-Sports Scoreboards
// Uses pure Web Standard fetch() and Response (Cloudflare Workers runtime compatible).

const LOCAL_FEEDS = [
  { source: 'Ada Derana', url: 'https://www.adaderana.lk/rss.php' },
  { source: 'Newsfirst', url: 'https://www.newsfirst.lk/feed/' },
  { source: 'Daily Mirror', url: 'https://www.dailymirror.lk/RSS_Feeds/breaking-news/108' },
  { source: 'Lankadeepa', url: 'https://www.lankadeepa.lk/rss.php' },
  { source: 'Hiru News', url: 'https://www.hirunews.lk/rss/sinhala.xml' },
];

const GLOBAL_FEEDS = [
  { source: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { source: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { source: 'Reuters World', url: 'https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best' },
  { source: 'The Guardian World', url: 'https://www.theguardian.com/world/rss' },
];

const SPORTS_FEEDS = [
  { source: 'ESPNcricinfo', sport: 'cricket', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { source: 'BBC Sport', sport: 'football', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
  { source: 'BBC Cricket', sport: 'cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { source: 'BBC F1', sport: 'f1', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml' },
  { source: 'BBC Tennis', sport: 'tennis', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml' },
  { source: 'BBC Rugby', sport: 'rugby', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml' },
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

function parseRssItems(xml, source, region, extra = {}) {
  const items = [];
  const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (let i = 0; i < Math.min(matches.length, 15); i++) {
    const block = matches[i];
    const title = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const desc = stripTags((block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '');
    const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = stripTags((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    if (!title) continue;

    const summary =
      desc && desc.toLowerCase() !== title.toLowerCase()
        ? desc.slice(0, 220)
        : `Reported by ${source}. Tap to read the full update and original coverage.`;
    const fullContent = desc && desc.length > 100 ? desc : `${title}\n\n${summary}`;

    let isoTime = new Date().toISOString();
    if (pubDate) {
      const parsed = Date.parse(pubDate);
      if (!Number.isNaN(parsed)) isoTime = new Date(parsed).toISOString();
    }

    items.push({
      id: `cf-${region}-${source.toLowerCase().replace(/\W+/g, '')}-${i}`,
      region,
      source,
      timestamp: isoTime,
      link,
      category: extra.sport || (region === 'local' ? 'Sri Lanka' : 'World'),
      title: { si: title, en: title, ta: title },
      summary: { si: summary, en: summary, ta: summary },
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
      return parseRssItems(xml, f.source, region, { sport: f.sport });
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

async function fetchScoreboards() {
  const out = {};
  await Promise.allSettled(
    ESPN_SCOREBOARDS.map(async ({ sport, url }) => {
      const raw = await fetchWithTimeout(url, 5000);
      const data = JSON.parse(raw);
      out[sport] = (data.events || []).slice(0, 6).map((ev) => {
        const comp = ev.competitions?.[0] || {};
        const competitors = comp.competitors || [];
        return {
          id: ev.id,
          name: ev.name || ev.shortName || '',
          date: ev.date,
          status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
          state: comp.status?.type?.state || 'pre',
          teamA:
            competitors[0]?.team?.shortDisplayName ||
            competitors[0]?.team?.displayName ||
            competitors[0]?.athlete?.displayName ||
            '',
          scoreA: competitors[0]?.score ?? '',
          teamB:
            competitors[1]?.team?.shortDisplayName ||
            competitors[1]?.team?.displayName ||
            competitors[1]?.athlete?.displayName ||
            '',
          scoreB: competitors[1]?.score ?? '',
        };
      });
    })
  );
  return out;
}

export async function onRequestGet() {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=180',
  };

  try {
    const [local, international, sportsArticles, scoreboards] = await Promise.all([
      fetchFeedGroup(LOCAL_FEEDS, 'local'),
      fetchFeedGroup(GLOBAL_FEEDS, 'international'),
      fetchFeedGroup(SPORTS_FEEDS, 'sports'),
      fetchScoreboards(),
    ]);

    return new Response(
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        runtime: 'cloudflare-pages',
        counts: {
          local: local.length,
          international: international.length,
          sports: sportsArticles.length,
        },
        news: {
          local: local.slice(0, 30),
          international: international.slice(0, 30),
        },
        sports: {
          scoreboards,
          articles: sportsArticles.slice(0, 30),
        },
      }),
      { status: 200, headers }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Live feed fetch failed', detail: err.message }),
      { status: 500, headers }
    );
  }
}
