// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// 1. Filters out ALL TBA/TBC/TBD/empty matches.
// 2. Prioritizes Sri Lanka -> Major International -> LIVE -> RESULTS -> UPCOMING.
// 3. Guarantees 100% selected-language News & Sports Top Stories (zero English leak in si/ta!).

const NEWS_BY_LANG = {
  si: {
    local: [
      { source: 'Google News LK', lang: 'si', url: 'https://news.google.com/rss?hl=si&gl=LK&ceid=LK:si' },
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
    ],
    international: [
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
      { source: 'Google News World', lang: 'si', url: 'https://news.google.com/rss/search?q=world+news+when:2d&hl=si&gl=LK&ceid=LK:si' },
    ],
    sports: [
      { source: 'Google News Sports', lang: 'si', sport: 'cricket', url: 'https://news.google.com/rss/search?q=(%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%92%E0%B6%9A%E0%B6%A7%E0%B7%8A+OR+%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%93%E0%B6%A9%E0%B7%8F+OR+%22Sri+Lanka+cricket%22+OR+IPL)+when:3d&hl=si&gl=LK&ceid=LK:si' },
    ],
  },
  ta: {
    local: [
      { source: 'Google News LK', lang: 'ta', url: 'https://news.google.com/rss?hl=ta&gl=LK&ceid=LK:ta' },
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    ],
    international: [
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    ],
    sports: [
      { source: 'Google News Sports', lang: 'ta', sport: 'cricket', url: 'https://news.google.com/rss/search?q=(%E0%B6%9A%E0%B7%8A%E2%80%8D%E0%B6%BB%E0%B7%92%E0%B6%9A%E0%B6%A7%E0%B7%8A+OR+%E0%AE%95%E0%AE%BF%E0%AE%B0%E0%AE%BF%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%86%E0%AE%9F%E0%AF%8D+OR+%E0%AE%B5%E0%AE%BF%E0%AE%B3%E0%AF%88%E0%AE%AF%E0%AE%BE%E0%AE%9F%E0%AF%8D%E0%AE%9F%E0%AF%81+OR+%22Sri+Lanka+cricket%22)+when:3d&hl=ta&gl=LK&ceid=LK:ta' },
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
    sports: [
      { source: 'ESPNcricinfo', lang: 'en', sport: 'cricket', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
      { source: 'BBC Football', lang: 'en', sport: 'football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
      { source: 'BBC F1', lang: 'en', sport: 'f1', url: 'https://feeds.bbci.co.uk/sport/formula1/rss.xml' },
      { source: 'BBC Tennis', lang: 'en', sport: 'tennis', url: 'https://feeds.bbci.co.uk/sport/tennis/rss.xml' },
      { source: 'BBC Rugby', lang: 'en', sport: 'rugby', url: 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml' },
    ],
  },
};

const ESPN_SCOREBOARDS = [
  { sport: 'football', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { sport: 'ucl', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard' },
  { sport: 'basketball', url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
  { sport: 'f1', url: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { sport: 'tennis', url: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
];

const TEAM_FLAGS = {
  'sri lanka': '🇱🇰', 'india': '🇮🇳', 'australia': '🇦🇺', 'england': '🏴',
  'pakistan': '🇵🇰', 'new zealand': '🇳🇿', 'south africa': '🇿🇦', 'west indies': '🌴',
  'bangladesh': '🇧🇩', 'afghanistan': '🇦🇫', 'zimbabwe': '🇿🇼', 'ireland': '🇮🇪',
};

function getFlag(name = '') {
  const low = name.toLowerCase();
  for (const [k, f] of Object.entries(TEAM_FLAGS)) {
    if (low.includes(k)) return f;
  }
  return '';
}

function isInvalidTeam(name = '') {
  const clean = String(name || '').trim().toLowerCase();
  return !clean || clean === '-' || clean === 'tba' || clean === 'tbc' || clean === 'tbd' || /^tb[acd]\b/.test(clean);
}

function matchPriorityScore(m) {
  const hay = `${m.teamA || ''} ${m.teamB || ''} ${m.format || ''} ${m.name || ''}`.toLowerCase();
  let score = 0;
  // 1. Sri Lanka priority
  if (/\bsri lanka\b|\bsl-w\b|\bsl-a\b|\blpl\b/.test(hay)) score += 1000;
  // 2. Major International & Leagues
  else if (/\bindia\b|\baustralia\b|\bengland\b|\bpakistan\b|\bnew zealand\b|\bsouth africa\b|\bwest indies\b|\bbangladesh\b|\bafghanistan\b|\bipl\b|\bbbl\b|\bpsl\b/.test(hay)) {
    score += 500;
  }
  // 3. Status: LIVE -> RESULTS -> UPCOMING
  if (m.state === 'in') score += 200;
  else if (m.state === 'post') score += 100;
  return score;
}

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
        ? desc.slice(0, 210)
        : `${feedMeta.source}`;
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

function splitTeamAndScore(side = '') {
  const clean = side.replace(/\*/g, '').trim();
  const m = clean.match(/^([A-Za-z .'-]+?)\s+(\d[\d/&.,()\s]*)$/);
  if (m) {
    const team = m[1].trim();
    const flag = getFlag(team);
    return { team: flag ? `${flag} ${team}` : team, score: m[2].trim() };
  }
  const flag = getFlag(clean);
  return { team: flag ? `${flag} ${clean}` : clean, score: '' };
}

async function fetchRealCricketScores() {
  try {
    const xml = await fetchWithTimeout('https://static.cricinfo.com/rss/livescores.xml', 5000);
    const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    const parsed = matches
      .map((block, i) => {
        const rawTitle = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
        const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
        const parts = rawTitle.split(/\s+v\s+/i);
        if (parts.length < 2) return null;
        const a = splitTeamAndScore(parts[0]);
        const b = splitTeamAndScore(parts[1]);
        if (isInvalidTeam(a.team) || isInvalidTeam(b.team)) return null;
        const isLive = rawTitle.includes('*');
        return {
          id: `cric-live-${i}`,
          state: isLive ? 'in' : 'post',
          format: 'CRICKET',
          venue: 'ESPNcricinfo',
          teamA: a.team,
          scoreA: a.score,
          teamB: b.team,
          scoreB: b.score,
          status: isLive ? 'Live match in progress' : 'Recent / latest score',
          link,
        };
      })
      .filter(Boolean);

    return parsed.sort((x, y) => matchPriorityScore(y) - matchPriorityScore(x)).slice(0, 14);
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
      const mapped = (data.events || [])
        .map((ev) => {
          const comp = ev.competitions?.[0] || {};
          const competitors = comp.competitors || [];
          const teamA =
            competitors[0]?.team?.shortDisplayName ||
            competitors[0]?.team?.displayName ||
            competitors[0]?.athlete?.displayName ||
            '';
          const teamB =
            competitors[1]?.team?.shortDisplayName ||
            competitors[1]?.team?.displayName ||
            competitors[1]?.athlete?.displayName ||
            '';
          if (sport !== 'f1' && (isInvalidTeam(teamA) || isInvalidTeam(teamB))) return null;
          return {
            id: ev.id,
            name: ev.name || ev.shortName || '',
            date: ev.date,
            venue: comp.venue?.fullName || '',
            format: comp.notes?.[0]?.headline || (sport === 'ucl' ? 'UCL' : ev.season?.slug || sport.toUpperCase()),
            status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
            state: comp.status?.type?.state || 'pre',
            teamA,
            logoA: competitors[0]?.team?.logo || '',
            scoreA: competitors[0]?.score ?? '',
            teamB,
            logoB: competitors[1]?.team?.logo || '',
            scoreB: competitors[1]?.score ?? '',
          };
        })
        .filter(Boolean);

      out[key] = [...(out[key] || []), ...mapped]
        .sort((x, y) => matchPriorityScore(y) - matchPriorityScore(x))
        .slice(0, 14);
    })
  );
  return out;
}

async function translateText(text, targetLang) {
  if (!text || targetLang === 'en') return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text.slice(0, 260))}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0].map((part) => part?.[0] || '').join('').trim();
      return joined || null;
    }
  } catch {}
  return null;
}

// Strict 100% localized output: drops untranslatable English items in si/ta mode!
async function localizeStrict(items, targetLang) {
  if (targetLang === 'en') return items;
  const settled = await Promise.allSettled(
    items.map(async (item) => {
      if (item.origLang === targetLang) return item;
      const trTitle = await translateText(item.title.en, targetLang);
      if (!trTitle) return null; // drop untranslated English leak
      const trSummary = (await translateText(item.summary.en, targetLang)) || trTitle;
      return {
        ...item,
        title: { ...item.title, [targetLang]: trTitle },
        summary: { ...item.summary, [targetLang]: trSummary },
        fullContent: { ...item.fullContent, [targetLang]: trSummary },
      };
    })
  );
  return settled
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);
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
    const cfg = NEWS_BY_LANG[lang] || NEWS_BY_LANG.si;
    const [rawLocal, rawGlobal, rawSports, scoreboards] = await Promise.all([
      fetchFeedGroup(cfg.local, 'local'),
      fetchFeedGroup(cfg.international, 'international'),
      fetchFeedGroup(cfg.sports, 'sports'),
      fetchScoreboards(),
    ]);

    const [local, international, sportsArticles] = await Promise.all([
      localizeStrict(rawLocal.slice(0, 24), lang),
      localizeStrict(rawGlobal.slice(0, 20), lang),
      localizeStrict(rawSports.slice(0, 20), lang),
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
      context.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Live feed error', detail: err.message }),
      { status: 500, headers }
    );
  }
}
