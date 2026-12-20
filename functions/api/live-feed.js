// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// 1. Strict Cricket deduplication & score/status parsing (never marks scoreless matches LIVE/RESULT!)
// 2. Real HD thumbnails from ESPNcricinfo & BBC Sport RSS + single-request batch translation (|||)
// 3. 15-minute Cloudflare Cache API caching for instant localized responses.

const NEWS_BY_LANG = {
  si: {
    local: [
      { source: 'Google News LK', lang: 'si', url: 'https://news.google.com/rss?hl=si&gl=LK&ceid=LK:si' },
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
    ],
    international: [
      { source: 'BBC Sinhala', lang: 'si', url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
      { source: 'BBC World', lang: 'en', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    ],
  },
  ta: {
    local: [
      { source: 'Google News LK', lang: 'ta', url: 'https://news.google.com/rss?hl=ta&gl=LK&ceid=LK:ta' },
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    ],
    international: [
      { source: 'BBC Tamil', lang: 'ta', url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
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

// Real HD Thumbnail Sports RSS Feeds
const SPORTS_FEEDS = [
  { source: 'ESPNcricinfo', sport: 'cricket', lang: 'en', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { source: 'BBC Sport', sport: 'football', lang: 'en', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
];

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
  const clean = String(name || '').replace(/[^\w\s-]/g, '').trim().toLowerCase();
  return !clean || clean === '-' || clean === 'tba' || clean === 'tbc' || clean === 'tbd' || /^tb[acd]\b/.test(clean);
}

function normalizeKeyPart(name = '') {
  return String(name || '')
    .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
}

function matchPriorityScore(m) {
  const hay = `${m.teamA || ''} ${m.teamB || ''} ${m.format || ''} ${m.name || ''}`.toLowerCase();
  let score = 0;
  if (/\bsri lanka\b|\bsl-w\b|\bsl-a\b|\blpl\b/.test(hay)) score += 1000;
  else if (/\bindia\b|\baustralia\b|\bengland\b|\bpakistan\b|\bnew zealand\b|\bsouth africa\b|\bwest indies\b|\bbangladesh\b|\bafghanistan\b|\bipl\b|\bbbl\b|\bpsl\b/.test(hay)) {
    score += 500;
  }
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
  const m4 = block.match(/<coverImages[^>]*>([^<]+)<\/coverImages>/i);
  if (m4?.[1]) return m4[1].trim();
  const m5 = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (m5?.[1]) return m5[1];
  return '';
}

function detectSportFromText(text = '', fallback = 'cricket') {
  const low = text.toLowerCase();
  if (/football|premier league|soccer|ucl|champions league|fifa|goal/.test(low)) return 'football';
  if (/rugby|six nations|world cup rugby/.test(low)) return 'rugby';
  if (/tennis|wimbledon|atp|wta|open|grand slam/.test(low)) return 'tennis';
  if (/formula 1|\bf1\b|grand prix|verstappen|hamilton/.test(low)) return 'f1';
  if (/basketball|\bnba\b/.test(low)) return 'basketball';
  return fallback;
}

function parseRssItems(xml, feedMeta, region) {
  const items = [];
  const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (let i = 0; i < Math.min(matches.length, 14); i++) {
    const block = matches[i];
    const title = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const rawDesc = (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '';
    const desc = stripTags(rawDesc);
    const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = stripTags((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const image = extractImage(block) || extractImage(rawDesc);
    if (!title) continue;

    const cleanSummary =
      desc && desc.toLowerCase() !== title.toLowerCase() ? desc.slice(0, 210) : `${feedMeta.source}`;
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
      category: region === 'sports' ? detectSportFromText(`${title} ${desc}`, feedMeta.sport || 'cricket') : feedMeta.sport || (region === 'local' ? 'Sri Lanka' : 'World'),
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
  const hasStar = side.includes('*');
  const clean = side.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  // Match team name followed by real score numbers (e.g. "311/5", "25 & 384/10", "142/3 (16.4 ov)")
  const m = clean.match(/^([A-Za-z .'-]+?)\s+(\d[\d/&.,() ov]*)$/);
  if (m) {
    const team = m[1].trim();
    const flag = getFlag(team);
    return { team: flag ? `${flag} ${team}` : team, rawTeam: team, score: m[2].trim(), hasScore: true, hasStar };
  }
  const flag = getFlag(clean);
  return { team: flag ? `${flag} ${clean}` : clean, rawTeam: clean, score: '', hasScore: false, hasStar };
}

// Fast single-request batch translation using " ||| " separator
async function batchTranslateStrings(texts, targetLang) {
  if (!texts.length || targetLang === 'en') return texts;
  try {
    const joined = texts.map((t) => String(t || '').replace(/\|\|\|/g, ' ').slice(0, 140)).join(' ||| ');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data?.[0])) return null;
    const full = data[0].map((part) => part?.[0] || '').join('');
    const parts = full.split(/\s*\|\|\|\s*/);
    if (parts.length === texts.length) {
      return parts.map((p, i) => p.trim() || texts[i]);
    }
  } catch {}
  return null;
}

async function localizeBatch(items, targetLang) {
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

  const translatedTitles = await batchTranslateStrings(titles, targetLang);
  if (!translatedTitles) {
    // Keep only native target-language items if translation endpoint failed
    return items.filter((it) => it.origLang === targetLang);
  }

  const out = [...items];
  needIdx.forEach((itemIdx, pos) => {
    const tr = translatedTitles[pos];
    out[itemIdx] = {
      ...out[itemIdx],
      title: { ...out[itemIdx].title, [targetLang]: tr },
      summary: { ...out[itemIdx].summary, [targetLang]: tr },
    };
  });
  return out;
}

async function fetchRealCricketScores(lang) {
  try {
    const xml = await fetchWithTimeout('https://static.cricinfo.com/rss/livescores.xml', 5000);
    const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    const dedupMap = new Map();

    for (let i = 0; i < matches.length; i++) {
      const block = matches[i];
      const rawTitle = stripTags((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const rawDesc = stripTags((block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '');
      const link = stripTags((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
      const parts = rawTitle.split(/\s+v\s+/i);
      if (parts.length < 2) continue;

      const a = splitTeamAndScore(parts[0]);
      const b = splitTeamAndScore(parts[1]);
      if (isInvalidTeam(a.rawTeam) || isInvalidTeam(b.rawTeam)) continue;

      const combined = `${rawTitle} ${rawDesc}`.toLowerCase();
      const anyScore = a.hasScore || b.hasScore;
      const hasResultWord = /won by|drawn|tied|no result|abandoned/.test(combined);
      const isLive = rawTitle.includes('*') && anyScore && !hasResultWord;

      // Strict status classification: no score digits => ALWAYS UPCOMING!
      let state = 'pre';
      let statusText =
        lang === 'si'
          ? 'ඉදිරියේදී පැවැත්වේ (Scheduled)'
          : lang === 'ta'
          ? 'விரைவில் நடைபெறும் (Scheduled)'
          : 'Scheduled';

      if (isLive) {
        state = 'in';
        statusText =
          lang === 'si' ? 'සජීවී තරගය ක්‍රියාත්මකයි' : lang === 'ta' ? 'நேரலை போட்டி நடைபெறுகிறது' : 'Match in progress';
      } else if ((a.hasScore && b.hasScore) || hasResultWord) {
        state = 'post';
        statusText =
          lang === 'si' ? 'මෑත ප්‍රතිඵලය / අවසන්' : lang === 'ta' ? 'சமீபத்திய முடிவு' : 'Recent result / completed';
      }

      const keyPair = [normalizeKeyPart(a.rawTeam), normalizeKeyPart(b.rawTeam)].sort().join('__');
      const record = {
        id: `cric-${keyPair}`,
        state,
        format: 'CRICKET',
        venue: 'ESPNcricinfo',
        teamA: a.team,
        scoreA: a.hasScore ? a.score : '',
        teamB: b.team,
        scoreB: b.hasScore ? b.score : '',
        hasScore: anyScore,
        status: statusText,
        link,
      };

      const existing = dedupMap.get(keyPair);
      if (!existing || (!existing.hasScore && record.hasScore) || (existing.state !== 'in' && record.state === 'in')) {
        dedupMap.set(keyPair, record);
      }
    }

    return [...dedupMap.values()]
      .sort((x, y) => matchPriorityScore(y) - matchPriorityScore(x))
      .slice(0, 14);
  } catch {
    return [];
  }
}

async function fetchScoreboards(lang) {
  const out = { cricket: await fetchRealCricketScores(lang) };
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

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const lang = ['si', 'en', 'ta'].includes(url.searchParams.get('lang'))
    ? url.searchParams.get('lang')
    : 'si';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=900', // 15-minute cache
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
      fetchFeedGroup(SPORTS_FEEDS, 'sports'),
      fetchScoreboards(lang),
    ]);

    const [local, international, sportsArticles] = await Promise.all([
      localizeBatch(rawLocal.slice(0, 18), lang),
      localizeBatch(rawGlobal.slice(0, 15), lang),
      localizeBatch(rawSports.slice(0, 15), lang),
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
