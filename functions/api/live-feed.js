// Cloudflare Pages Function: /api/live-feed?lang=si|en|ta
// Real-Time Sri Lankan News (Dinamina, ITN, Ada Derana, Hiru, BBC, Newswire, Island, Daily News, Thinakaran)
// Distinct International News (BBC World, Al Jazeera)
// Accurate Multi-Sport Detection + 2-Step Batch Translation (DeepSeek/Gemini -> MyMemory/GTX)

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const LOCAL_FEEDS = {
  si: [
    { key: 'dinamina', source: 'Dinamina', lang: 'si', type: 'rss', url: 'https://www.dinamina.lk/feed/' },
    { key: 'itn', source: 'ITN News', lang: 'si', type: 'rss', url: 'https://www.itnnews.lk/feed/' },
    {
      key: 'adaderana',
      source: 'Ada Derana Sinhala',
      lang: 'si',
      type: 'rss_with_html_fallback',
      url: 'https://sinhala.adaderana.lk/rss.php',
      htmlUrl: 'https://sinhala.adaderana.lk/morehotnews.php',
      htmlBase: 'https://sinhala.adaderana.lk',
    },
    { key: 'hiru', source: 'Hiru News', lang: 'si', type: 'html_hiru', url: 'https://hirunews.lk/' },
    { key: 'bbc', source: 'BBC Sinhala', lang: 'si', type: 'rss', maxAgeDays: 5, url: 'https://feeds.bbci.co.uk/sinhala/rss.xml' },
  ],
  en: [
    { key: 'newswire', source: 'Newswire', lang: 'en', type: 'rss', url: 'https://www.newswire.lk/category/news/feed/' },
    { key: 'adaderana', source: 'Ada Derana', lang: 'en', type: 'rss', url: 'https://www.adaderana.lk/rss.php' },
    { key: 'island', source: 'The Island', lang: 'en', type: 'rss', url: 'https://island.lk/feed/' },
    { key: 'dailynews', source: 'Daily News', lang: 'en', type: 'rss', url: 'https://www.dailynews.lk/feed/' },
  ],
  ta: [
    { key: 'bbc', source: 'BBC Tamil', lang: 'ta', type: 'rss', maxAgeDays: 7, url: 'https://feeds.bbci.co.uk/tamil/rss.xml' },
    { key: 'adaderana', source: 'Ada Derana Tamil', lang: 'ta', type: 'rss', url: 'https://tamil.adaderana.lk/rss.php' },
    { key: 'thinakaran', source: 'Thinakaran', lang: 'ta', type: 'rss', url: 'https://www.thinakaran.lk/feed/' },
  ],
};

// Strictly separate international feeds (NEVER duplicate local!)
const INTERNATIONAL_FEEDS = [
  { key: 'bbc_world', source: 'BBC World', lang: 'en', type: 'rss', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { key: 'aljazeera', source: 'Al Jazeera', lang: 'en', type: 'rss', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
];

const GLOBAL_SPORTS_FEEDS = [
  { key: 'cricinfo', source: 'ESPNcricinfo', sport: 'cricket', lang: 'en', type: 'rss', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { key: 'bbc_cricket', source: 'BBC Cricket', sport: 'cricket', lang: 'en', type: 'rss', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { key: 'bbc_sport', source: 'BBC Sport', sport: 'general', lang: 'en', type: 'rss', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
];

const ESPN_SCOREBOARDS = [
  { sport: 'football', league: 'Premier League', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { sport: 'football', league: 'UEFA Champions League', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard' },
  { sport: 'football', league: 'La Liga', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard' },
  { sport: 'football', league: 'Serie A', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/ita.1/scoreboard' },
  { sport: 'football', league: 'Bundesliga', url: 'https://site.api.espn.com/apis/site/v2/sports/soccer/ger.1/scoreboard' },
  { sport: 'rugby', league: 'International Rugby', url: 'https://site.api.espn.com/apis/site/v2/sports/rugby/289234/scoreboard' },
  { sport: 'rugby', league: 'Club Rugby', url: 'https://site.api.espn.com/apis/site/v2/sports/rugby/267979/scoreboard' },
  { sport: 'tennis', league: 'ATP Tour', url: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
  { sport: 'tennis', league: 'WTA Tour', url: 'https://site.api.espn.com/apis/site/v2/sports/tennis/wta/scoreboard' },
  { sport: 'f1', league: 'Formula 1', url: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { sport: 'basketball', league: 'NBA', url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
];

function decodeEntities(str = '') {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripTags(str = '') {
  const unCdata = String(str).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const decodedFirst = decodeEntities(unCdata);
  const noHtml = decodedFirst.replace(/<[^>]+>/g, ' ');
  return decodeEntities(noHtml).replace(/\s+/g, ' ').trim();
}

function extractTag(block = '', tagNames = []) {
  for (const tag of tagNames) {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const m = block.match(re);
    if (m?.[1]) return m[1];
  }
  return '';
}

function extractLink(block = '') {
  const atomHref = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  if (atomHref?.[1]) return decodeEntities(atomHref[1].trim());
  const rawLink = extractTag(block, ['link', 'guid']);
  const clean = stripTags(rawLink);
  return /^https?:\/\//i.test(clean) ? clean : '';
}

function enforceHttps(url = '') {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url.replace(/^http:\/\//i, 'https://');
}

function cleanTitleAndSummary(rawTitle = '', rawDesc = '') {
  let title = String(rawTitle || '')
    .replace(/^(top story|breaking|breaking news|latest|update|hot news)\s*[:|\-–•]?\s*/i, '')
    .replace(/^\d{1,2}:\d{2}\s*(am|pm)?\s*[:|\-–•]?\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  let desc = String(rawDesc || '').replace(/\s+/g, ' ').trim();

  // If title is too long (e.g. Hiru News packing full paragraph inside <a>), split cleanly!
  if (title.length > 105) {
    const sentenceMatch = title.match(/^(.{25,105}?[.!?।])(\s+|$)/);
    if (sentenceMatch) {
      const rest = title.slice(sentenceMatch[0].length).trim();
      title = sentenceMatch[1].trim();
      if (rest && (!desc || desc.length < rest.length)) desc = rest;
    } else {
      const cut = title.lastIndexOf(' ', 102);
      const splitAt = cut > 40 ? cut : 102;
      const rest = title.slice(splitAt).trim();
      title = `${title.slice(0, splitAt).trim()}…`;
      if (rest && (!desc || desc.length < 20)) desc = rest;
    }
  }

  // Never let summary repeat title verbatim
  if (desc && desc.toLowerCase().slice(0, 45) === title.toLowerCase().slice(0, 45)) {
    desc = desc.length > title.length + 15 ? desc.slice(title.length).replace(/^[\s\-–•:]+/, '').trim() : '';
  }

  return {
    title: title.slice(0, 110),
    summary: desc.slice(0, 220),
  };
}

function resolveAbsoluteHttps(raw = '', baseUrl = '') {
  if (!raw) return '';
  let u = decodeEntities(String(raw).trim()).replace(/&amp;/gi, '&');
  if (!u || u.startsWith('data:')) return '';
  if (u.startsWith('//')) return `https:${u}`;
  if (!/^https?:\/\//i.test(u) && baseUrl) {
    try {
      u = new URL(u, baseUrl).href;
    } catch {
      return '';
    }
  }
  if (!/^https?:\/\//i.test(u)) return '';
  return u.replace(/^http:\/\//i, 'https://');
}

function extractImage(block = '', baseUrl = '') {
  const patterns = [
    /<media:content[^>]+url=["']([^"']+)["']/i,
    /<media:thumbnail[^>]+url=["']([^"']+)["']/i,
    /<enclosure[^>]+type=["']image\/[^"']*["'][^>]+url=["']([^"']+)["']/i,
    /<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image\/[^"']*["']/i,
    /<enclosure[^>]+url=["']([^"']+\.(?:jpe?g|png|webp|gif)(?:\?[^"']*)?)["']/i,
    /<coverImages[^>]*>([^<]+)<\/coverImages>/i,
    /<img[^>]+(?:data-src|src)=["']([^"']+)["']/i,
  ];
  for (const re of patterns) {
    const m = block.match(re);
    if (m?.[1]) {
      const resolved = resolveAbsoluteHttps(m[1], baseUrl);
      if (resolved) return resolved;
    }
  }
  return '';
}

// Accurate sport classification (fixes boxing/snooker/rugby wrongly tagged as football!)
function detectSport(text = '', fallback = 'general') {
  const low = text.toLowerCase();
  if (/\bcricket\b|\bodi\b|\bt20\b|\btest match\b|\bipl\b|\blpl\b|\bashes\b|\bwicket|\bbatter|\bbowler|\bcricinfo\b|\bbbl\b|\bpsl\b/.test(low)) return 'cricket';
  if (/\bboxing\b|\bboxer\b|\bheavyweight\b|\bknockout\b|\bufc\b|\bmma\b|\bwrestling\b/.test(low)) return 'boxing';
  if (/\bsnooker\b|\bbilliards\b|\bcrucible\b|\bdarts\b/.test(low)) return 'snooker';
  if (/\brugby\b|\bsix nations\b|\bworld rugby\b|\btry scorer\b|\bscrum\b/.test(low)) return 'rugby';
  if (/\btennis\b|\bwimbledon\b|\batp\b|\bwta\b|\bgrand slam\b|\broland garros\b|\bus open\b|\baustralian open\b/.test(low)) return 'tennis';
  if (/\bformula 1\b|\bf1\b|\bgrand prix\b|\bmotogp\b|\bnascar\b|\bverstappen\b|\bhamilton\b|\bferrari\b/.test(low)) return 'f1';
  if (/\bbasketball\b|\bnba\b|\bwnba\b|\bthree-pointer\b/.test(low)) return 'basketball';
  if (/\bgolf\b|\bpga\b|\bmasters\b|\bryder cup\b/.test(low)) return 'golf';
  if (/\bathletics\b|\bsprint\b|\bmarathon\b|\bolympics?\b|\btrack and field\b/.test(low)) return 'athletics';
  if (/\bfootball\b|\bsoccer\b|\bpremier league\b|\bucl\b|\bchampions league\b|\bfifa\b|\bla liga\b|\bserie a\b|\bbundesliga\b|\barsenal\b|\bliverpool\b|\bman utd\b|\bchelsea\b|\breal madrid\b|\bbarcelona\b/.test(low)) return 'football';
  return fallback;
}

// Parse date string safely with +05:30 (Asia/Colombo) default for Sri Lankan feeds + Future Timestamp Guard
function parseSafeTimestamp(raw = '', isSriLankan = false) {
  if (!raw) return null;
  const s = String(raw).trim();
  const hasTz = /(?:GMT|UTC|Z|[+-]\d{2}:?\d{2})$/i.test(s);
  let ms = Date.parse(!hasTz && isSriLankan ? `${s.replace(' ', 'T')}+05:30` : s);
  if (Number.isNaN(ms)) ms = Date.parse(s);
  if (Number.isNaN(ms)) return null;
  const now = Date.now();
  // Future Timestamp Guard: if > 2 min in future (e.g. UTC/IST misparse), subtract 5.5h or clamp to now
  if (ms > now + 2 * 60000) {
    const shifted = ms - 5.5 * 3600000;
    ms = shifted <= now + 2 * 60000 ? shifted : now;
  }
  return new Date(ms).toISOString();
}

async function fetchText(url, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        'Cache-Control': 'no-cache',
        Accept: 'application/rss+xml, application/xml, text/xml, text/html, */*',
        'Accept-Language': 'si,en;q=0.9,ta;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseRssItems(xml, feedMeta, region) {
  const items = [];
  const rssMatches = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || [];
  const atomMatches = xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi) || [];
  const matches = rssMatches.length > 0 ? rssMatches : atomMatches;

  const maxAgeMs = feedMeta.maxAgeDays ? feedMeta.maxAgeDays * 86400000 : 0;
  const nowMs = Date.now();

  for (let i = 0; i < Math.min(matches.length, 20); i++) {
    const block = matches[i];
    const rawTitle = stripTags(extractTag(block, ['title']));
    const rawDesc = extractTag(block, ['description', 'summary', 'content:encoded', 'content']);
    const desc = stripTags(rawDesc);
    const link = extractLink(block);
    const pubDate = stripTags(extractTag(block, ['pubDate', 'published', 'updated', 'dc:date']));
    const baseOrigin = link || feedMeta.url || '';
    const image = extractImage(block, baseOrigin) || extractImage(rawDesc, baseOrigin);
    if (!rawTitle || rawTitle.length < 4) continue;

    let isoTime = new Date().toISOString();
    let tsMs = nowMs;
    if (pubDate) {
      const safeIso = parseSafeTimestamp(pubDate, region === 'local');
      if (safeIso) {
        isoTime = safeIso;
        tsMs = Date.parse(safeIso);
      }
    }

    // Filter out stale BBC articles older than 7 days
    if (maxAgeMs && nowMs - tsMs > maxAgeMs) continue;

    const { title, summary: cleanSummary } = cleanTitleAndSummary(rawTitle, desc);
    const fullContent = desc && desc.length > 90 ? desc : `${title}\n\n${cleanSummary || feedMeta.source}`;
    const idHash = `${region}-${feedMeta.key}-${title}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 32);

    items.push({
      id: `live-${idHash}-${i}`,
      region,
      origLang: feedMeta.lang || 'en',
      source: feedMeta.source,
      timestamp: isoTime,
      link,
      image,
      category:
        region === 'sports'
          ? detectSport(`${rawTitle} ${desc}`, feedMeta.sport || 'general')
          : region === 'local'
          ? 'Sri Lanka'
          : 'World',
      title: { si: title, en: title, ta: title },
      summary: { si: cleanSummary, en: cleanSummary, ta: cleanSummary },
      fullContent: { si: fullContent, en: fullContent, ta: fullContent },
    });
  }
  return items;
}

// HTML fallback parser for Ada Derana Sinhala morehotnews.php
function parseAdaDeranaHtml(html, feedMeta, region) {
  const items = [];
  const base = feedMeta.htmlBase || 'https://sinhala.adaderana.lk';
  const blocks = html.match(/<div[^>]*class=["'][^"']*news-story[^"']*["'][\s\S]*?<\/div>\s*<\/div>/gi) || [];
  const seen = new Set();

  for (let i = 0; i < blocks.length && items.length < 15; i++) {
    const b = blocks[i];
    const linkMatch = b.match(/<a[^>]+href=["']([^"']*news\.php\?nid=\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!linkMatch) continue;
    let href = linkMatch[1].trim();
    if (!/^https?:\/\//i.test(href)) href = `${base}/${href.replace(/^\//, '')}`;
    const rawLinkText = stripTags(linkMatch[2]);
    if (!rawLinkText || rawLinkText.length < 6 || seen.has(href)) continue;
    seen.add(href);

    const pMatch = b.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const rawDesc = pMatch ? stripTags(pMatch[1]) : '';
    const { title, summary: desc } = cleanTitleAndSummary(rawLinkText, rawDesc);
    const imgMatch = b.match(/<img[^>]+src=["']([^"']+)["']/i);
    let image = imgMatch?.[1]?.trim() || '';
    if (image && !/^(https?:)?\/\//i.test(image)) image = `${base}/${image.replace(/^\//, '')}`;
    image = enforceHttps(image);

    items.push({
      id: `live-adaderana-html-${i}`,
      region,
      origLang: 'si',
      source: feedMeta.source,
      timestamp: new Date(Date.now() - i * 180000).toISOString(),
      link: href,
      image,
      category: 'Sri Lanka',
      title: { si: title, en: title, ta: title },
      summary: { si: desc, en: desc, ta: desc },
      fullContent: { si: `${title}\n\n${desc}`, en: `${title}\n\n${desc}`, ta: `${title}\n\n${desc}` },
    });
  }
  return items;
}

// HTML parser for Hiru News homepage (<a class="card-v2"> — real HD image + real date, ZERO synthetic Date.now()!)
function parseHiruHtml(html, feedMeta, region) {
  const items = [];
  const seen = new Set();
  const cardRe = /<a[^>]*class=["'][^"']*card-v2[^"']*["'][^>]*href=["'](https?:\/\/(?:www\.)?hirunews\.lk\/\d+\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = cardRe.exec(html)) !== null && items.length < 15) {
    const href = m[1].trim();
    const block = m[2];
    if (seen.has(href)) continue;

    const titleMatch = block.match(/<h[1-6][^>]*class=["'][^"']*card-title[^"']*["'][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    const rawText = titleMatch ? stripTags(titleMatch[1]) : stripTags(block);
    if (!rawText || rawText.length < 10 || !/[\u0D80-\u0DFF]/.test(rawText)) continue;
    seen.add(href);

    const imgMatch = block.match(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/i);
    const image = imgMatch?.[1] ? enforceHttps(imgMatch[1].trim()) : '';

    // Parse real date from card (e.g., "20 December 2026" or "2026-12-20 13:18")
    const fullTimeMatch = block.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(?::\d{2})?)/);
    const dayMatch = block.match(/(\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+202\d)/i);
    let timestamp = null;
    let dateLabel = '';
    if (fullTimeMatch) {
      const parsed = Date.parse(`${fullTimeMatch[1].replace(' ', 'T')}+05:30`);
      if (!Number.isNaN(parsed)) timestamp = new Date(parsed).toISOString();
    } else if (dayMatch) {
      dateLabel = dayMatch[1];
      // Do NOT invent a fake minute-ago time when only day is shown!
      timestamp = null;
    }

    const { title, summary } = cleanTitleAndSummary(rawText, '');
    items.push({
      id: `live-hiru-${href.match(/\/(\d+)\//)?.[1] || items.length}`,
      region,
      origLang: 'si',
      source: feedMeta.source,
      timestamp,
      dateLabel: dateLabel || (timestamp ? '' : 'අද'),
      link: href,
      image,
      category: 'Sri Lanka',
      title: { si: title, en: title, ta: title },
      summary: { si: summary || `${feedMeta.source} — සම්පූර්ණ විස්තරය කියවන්න.`, en: summary || `${feedMeta.source} — Read full story.`, ta: summary || `${feedMeta.source}` },
      fullContent: { si: rawText, en: rawText, ta: rawText },
    });
  }
  return items;
}

function dedupByTitle(items) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const key = String(it.title?.en || it.title?.si || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '')
      .slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  const dated = out.filter((x) => x.timestamp).sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const dateOnly = out.filter((x) => !x.timestamp);
  // Interleave real exact-timestamp items first, keeping up to 8 verified date-only Hiru cards inside top 40
  if (dateOnly.length === 0) return dated;
  const keepDated = dated.slice(0, Math.max(0, 40 - Math.min(8, dateOnly.length)));
  return [...keepDated, ...dateOnly.slice(0, 8), ...dated.slice(keepDated.length)];
}

async function fetchSingleFeed(f, region) {
  try {
    if (f.type === 'html_hiru') {
      const html = await fetchText(f.url, 6000);
      return parseHiruHtml(html, f, region);
    }
    if (f.type === 'rss_with_html_fallback') {
      try {
        const xml = await fetchText(f.url, 6000);
        const rssItems = parseRssItems(xml, f, region);
        if (rssItems.length >= 3) return rssItems;
      } catch {}
      const html = await fetchText(f.htmlUrl, 6000);
      return parseAdaDeranaHtml(html, f, region);
    }
    const xml = await fetchText(f.url, 6000);
    return parseRssItems(xml, f, region);
  } catch {
    return [];
  }
}

async function fetchFeedGroup(feeds, region) {
  const results = await Promise.allSettled(feeds.map((f) => fetchSingleFeed(f, region)));
  const all = [];
  const status = {};
  results.forEach((r, idx) => {
    const list = r.status === 'fulfilled' && Array.isArray(r.value) ? r.value : [];
    status[feeds[idx].key || feeds[idx].source] = list.length;
    all.push(...list);
  });
  return { items: dedupByTitle(all), status };
}

// 2-Step Batch Translator with 20-minute Cloudflare Cache API
// Primary: DeepSeek / Gemini JSON batch -> Backup: MyMemory / Google Translate
async function translateWithDeepSeek(titles, targetLang, apiKey) {
  const langName = targetLang === 'si' ? 'Sinhala' : 'Tamil';
  const prompt = `Translate each English news headline in this JSON array into natural, idiomatic ${langName} as written by a Sri Lankan journalist. Return ONLY a JSON object: {"t": ["...", ...]}.\nInput: ${JSON.stringify(titles)}`;
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    }),
  });
  if (!res.ok) throw new Error(`DeepSeek ${res.status}`);
  const data = await res.json();
  const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
  if (Array.isArray(parsed.t) && parsed.t.length === titles.length) return parsed.t;
  throw new Error('DeepSeek bad shape');
}

async function translateWithGemini(titles, targetLang, apiKey) {
  const langName = targetLang === 'si' ? 'Sinhala' : 'Tamil';
  const prompt = `Translate EVERY English news headline in this JSON array into natural, fluent ${langName} (as written by a Sri Lankan journalist). Preserve exact array length (${titles.length}). Return ONLY valid JSON: {"t": ["...", ...]}.\nInput: ${JSON.stringify(titles)}`;
  const models = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  const errs = [];
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      });
      if (!res.ok) {
        errs.push(`${model}:${res.status}`);
        continue;
      }
      const data = await res.json();
      const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(txt);
      if (Array.isArray(parsed.t) && parsed.t.length === titles.length) {
        return { translated: parsed.t, model };
      }
      errs.push(`${model}:len=${parsed?.t?.length}`);
    } catch (e) {
      errs.push(`${model}:${e.message}`);
    }
  }
  throw new Error(errs.join(' | '));
}

// Single combined batch translation across local + global + sports (titles + summaries, stays under Cloudflare 50 subrequest limit!)
async function translateAllGroupsOnce(localItems, globalItems, sportsItems, targetLang, env) {
  if (targetLang === 'en') {
    return { local: localItems, global: globalItems, sports: sportsItems, method: 'none', translatedCount: 0, debug: {} };
  }

  const allRefs = [];
  const collect = (arr, group) => {
    arr.forEach((it, idx) => {
      if (it.origLang !== targetLang && /[A-Za-z]{3,}/.test(it.title?.en || '')) {
        allRefs.push({ group, idx, field: 'title', text: it.title.en.slice(0, 140) });
      }
      if (it.origLang !== targetLang && group === 'global' && idx < 8 && /[A-Za-z]{3,}/.test(it.summary?.en || '')) {
        allRefs.push({ group, idx, field: 'summary', text: it.summary.en.slice(0, 180) });
      }
    });
  };
  collect(localItems, 'local');
  collect(globalItems, 'global');
  collect(sportsItems, 'sports');

  if (!allRefs.length) {
    return { local: localItems, global: globalItems, sports: sportsItems, method: 'native', translatedCount: 0, debug: {} };
  }

  const titles = allRefs.map((r) => r.text);
  const keyStr = `${targetLang}:all2:${titles.slice(0, 6).join('|').slice(0, 160)}:${titles.length}`;
  const cacheUrl = new Request(`https://sl-live-alerts.cache/tr-v5/${encodeURIComponent(keyStr)}`);
  let cache = null;
  let translated = null;
  let method = 'none';
  const debug = { needCount: titles.length, hasGemini: Boolean(env?.GEMINI_API_KEY), hasDeepSeek: Boolean(env?.DEEPSEEK_API_KEY) };

  try {
    cache = typeof caches !== 'undefined' ? caches.default : null;
    if (cache) {
      const hit = await cache.match(cacheUrl);
      if (hit) {
        const cached = await hit.json();
        if (Array.isArray(cached) && cached.length === titles.length) {
          translated = cached;
          method = 'cache';
        }
      }
    }
  } catch (e) {
    debug.cacheErr = e.message;
  }

  if (!translated) {
    try {
      const batchOut = [];
      const CHUNK = 12;
      for (let i = 0; i < titles.length; i += CHUNK) {
        const slice = titles.slice(i, i + CHUNK);
        const joined = slice.join('\n|||\n');
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(joined)}`;
        const gRes = await fetch(gUrl, {
          headers: { 'User-Agent': BROWSER_UA },
          signal: AbortSignal.timeout(4000),
        });
        if (!gRes.ok) throw new Error(`GTX ${gRes.status}`);
        const gData = await gRes.json();
        const fullText = Array.isArray(gData?.[0])
          ? gData[0].map((p) => (Array.isArray(p) ? p[0] || '' : '')).join('')
          : '';
        const parts = fullText.split(/\s*\|\|\|\s*/);
        if (parts.length !== slice.length) throw new Error(`GTX len ${parts.length}!=${slice.length}`);
        batchOut.push(...parts.map((s) => s.trim()));
      }
      if (batchOut.length === titles.length) {
        translated = batchOut;
        method = 'gtx-batch';
      }
    } catch (e) {
      debug.gtxErr = e.message;
    }
  }

  if (!translated && env?.GEMINI_API_KEY) {
    try {
      const res = await translateWithGemini(titles, targetLang, env.GEMINI_API_KEY);
      translated = res.translated;
      method = res.model;
    } catch (e) {
      debug.geminiErr = e.message;
    }
  }

  if (!translated && env?.DEEPSEEK_API_KEY) {
    try {
      translated = await translateWithDeepSeek(titles, targetLang, env.DEEPSEEK_API_KEY);
      method = 'deepseek';
    } catch (e) {
      debug.deepseekErr = e.message;
    }
  }

  const didTranslate = translated && translated.some((t, i) => t && t !== titles[i]);
  if (cache && didTranslate) {
    try {
      await cache.put(
        cacheUrl,
        new Response(JSON.stringify(translated), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=21600' },
        })
      );
    } catch {}
  }

  const outLocal = [...localItems];
  const outGlobal = [...globalItems];
  const outSports = [...sportsItems];
  const buckets = { local: outLocal, global: outGlobal, sports: outSports };
  let translatedCount = 0;

  if (translated) {
    allRefs.forEach((ref, pos) => {
      const tr = String(translated[pos] || '').trim();
      if (tr && tr !== ref.text) {
        translatedCount++;
        const item = buckets[ref.group][ref.idx];
        if (ref.field === 'summary') {
          buckets[ref.group][ref.idx] = {
            ...item,
            summary: { ...item.summary, [targetLang]: tr },
          };
        } else {
          const cleanTr = tr.length > 115 ? `${tr.slice(0, 112).trim()}…` : tr;
          buckets[ref.group][ref.idx] = {
            ...item,
            title: { ...item.title, [targetLang]: cleanTr },
            summary: {
              ...item.summary,
              [targetLang]: item.summary?.[targetLang] && item.origLang === targetLang ? item.summary[targetLang] : item.summary?.[targetLang] || '',
            },
          };
        }
      }
    });
  }

  return { local: outLocal, global: outGlobal, sports: outSports, method, translatedCount, debug };
}

async function translateOneMyMemory(text, targetLang) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 180))}&langpair=en|${targetLang}`;
  const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
  if (!res.ok) throw new Error(`MyMemory ${res.status}`);
  const data = await res.json();
  const tr = data?.responseData?.translatedText;
  if (tr && typeof tr === 'string' && !/MYMEMORY WARNING/i.test(tr)) return tr.trim();
  throw new Error('MyMemory empty');
}

async function translateBatchBackup(titles, targetLang) {
  // First try Google GTX batch
  try {
    const joined = titles.map((t) => String(t || '').replace(/\|\|\|/g, ' ').slice(0, 120)).join(' ||| ');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const parts = data[0].map((p) => p?.[0] || '').join('').split(/\s*\|\|\|\s*/);
        if (parts.length === titles.length) return parts.map((p) => p.trim());
      }
    }
  } catch {}

  // Second fallback: MyMemory per headline (parallel, capped)
  const results = await Promise.allSettled(titles.map((t) => translateOneMyMemory(t, targetLang)));
  return results.map((r, i) => (r.status === 'fulfilled' && r.value ? r.value : titles[i]));
}

// Method 1: Fast chunked Google Translate (5 items per chunk, URL <= 900 chars)
async function translateChunkedGtx(texts, targetLang) {
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (const t of texts) {
    const clean = String(t || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 140);
    if (cur.length >= 5 || curLen + clean.length > 550) {
      if (cur.length) chunks.push(cur);
      cur = [clean];
      curLen = clean.length;
    } else {
      cur.push(clean);
      curLen += clean.length + 1;
    }
  }
  if (cur.length) chunks.push(cur);

  const out = [];
  for (const c of chunks) {
    const joined = c.join('\n');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
    if (!res.ok) throw new Error(`GTX ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data?.[0])) throw new Error('GTX bad shape');
    const full = data[0].map((p) => p?.[0] || '').join('');
    const parts = full.split(/\n+/).map((x) => x.trim());
    for (let i = 0; i < c.length; i++) {
      out.push(parts[i] || c[i]);
    }
  }
  return out;
}

// Method 1b: Google Chrome dict-chrome-ex endpoint (works well from edge workers)
async function translateChunkedClients5(texts, targetLang) {
  const out = [];
  for (let i = 0; i < texts.length; i += 5) {
    const batch = texts.slice(i, i + 5).map((t) => String(t || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 140));
    const params = batch.map((t) => `q=${encodeURIComponent(t)}`).join('&');
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=${targetLang}&${params}`;
    const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
    if (!res.ok) throw new Error(`clients5 ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('clients5 bad shape');
    batch.forEach((orig, idx) => {
      const item = data[idx];
      if (typeof item === 'string') out.push(item.trim());
      else if (Array.isArray(item) && typeof item[0] === 'string') out.push(item[0].trim());
      else out.push(orig);
    });
  }
  return out;
}

async function guaranteedBatchTranslate(items, targetLang, env, cacheKeyTag) {
  if (targetLang === 'en' || !items.length) return { items, method: 'none', translatedCount: 0, debug: {} };
  const needIdx = [];
  const titles = [];
  items.forEach((it, i) => {
    if (it.origLang !== targetLang && /[A-Za-z]{3,}/.test(it.title?.en || '')) {
      needIdx.push(i);
      titles.push(it.title.en);
    }
  });
  if (!needIdx.length) return { items, method: 'native', translatedCount: 0, debug: {} };

  const keyStr = `${targetLang}:${cacheKeyTag}:${titles.slice(0, 8).join('|').slice(0, 180)}`;
  const cacheUrl = new Request(`https://sl-live-alerts.cache/tr-v3/${encodeURIComponent(keyStr)}`);
  let cache = null;
  let translated = null;
  let method = 'none';
  const debug = { needCount: titles.length, hasDeepSeek: Boolean(env?.DEEPSEEK_API_KEY), hasGemini: Boolean(env?.GEMINI_API_KEY) };

  try {
    cache = typeof caches !== 'undefined' ? caches.default : null;
    if (cache) {
      const hit = await cache.match(cacheUrl);
      if (hit) {
        const cached = await hit.json();
        if (Array.isArray(cached) && cached.length === titles.length) {
          translated = cached;
          method = 'cache';
        }
      }
    }
  } catch (e) {
    debug.cacheErr = e.message;
  }

  if (!translated) {
    // Method 1: Fast Chunked Google GTX
    try {
      const gtxOut = await translateChunkedGtx(titles, targetLang);
      if (gtxOut.some((t, i) => t && t !== titles[i])) {
        translated = gtxOut;
        method = 'google-gtx-chunked';
      } else {
        debug.gtxErr = 'unchanged';
      }
    } catch (e) {
      debug.gtxErr = e.message;
    }

    // Method 2: clients5.google.com dict-chrome-ex
    if (!translated) {
      try {
        const c5Out = await translateChunkedClients5(titles, targetLang);
        if (c5Out.some((t, i) => t && t !== titles[i])) {
          translated = c5Out;
          method = 'clients5';
        } else {
          debug.c5Err = 'unchanged';
        }
      } catch (e) {
        debug.c5Err = e.message;
      }
    }

    // Method 3: AI Backup (DeepSeek then Gemini)
    if (!translated && env?.DEEPSEEK_API_KEY) {
      try {
        translated = await translateWithDeepSeek(titles, targetLang, env.DEEPSEEK_API_KEY);
        method = 'deepseek';
      } catch (e) {
        debug.deepseekErr = e.message;
      }
    }
    if (!translated && env?.GEMINI_API_KEY) {
      try {
        translated = await translateWithGemini(titles, targetLang, env.GEMINI_API_KEY);
        method = 'gemini';
      } catch (e) {
        debug.geminiErr = e.message;
      }
    }

    // Method 4: MyMemory Backup
    if (!translated) {
      try {
        const results = await Promise.allSettled(titles.slice(0, 15).map((t) => translateOneMyMemory(t, targetLang)));
        const mmOut = titles.map((t, i) => (results[i]?.status === 'fulfilled' && results[i].value ? results[i].value : t));
        if (mmOut.some((t, i) => t && t !== titles[i])) {
          translated = mmOut;
          method = 'mymemory';
        } else {
          debug.mmErr = 'unchanged';
        }
      } catch (e) {
        debug.mmErr = e.message;
      }
    }

    const didTranslate = translated && translated.some((t, i) => t && t !== titles[i]);
    if (cache && didTranslate) {
      try {
        await cache.put(
          cacheUrl,
          new Response(JSON.stringify(translated), {
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1200' },
          })
        );
      } catch {}
    }
  }

  let translatedCount = 0;
  const out = [...items];
  if (translated) {
    needIdx.forEach((itemIdx, pos) => {
      const tr = translated[pos]?.trim();
      if (tr && tr !== titles[pos]) {
        translatedCount++;
        out[itemIdx] = {
          ...out[itemIdx],
          title: { ...out[itemIdx].title, [targetLang]: tr },
          summary: {
            ...out[itemIdx].summary,
            [targetLang]: out[itemIdx].summary?.[targetLang] && out[itemIdx].origLang === targetLang
              ? out[itemIdx].summary[targetLang]
              : '',
          },
        };
      }
    });
  }
  return { items: out, method, translatedCount, debug };
}

async function fetchOtherScoreboards() {
  const out = { football: [], rugby: [], tennis: [], f1: [], basketball: [] };
  await Promise.allSettled(
    ESPN_SCOREBOARDS.map(async ({ sport, league, url }) => {
      const raw = await fetchText(url, 4500);
      const data = JSON.parse(raw);
      const parsed = (data.events || []).slice(0, 6).map((ev) => {
        const comp = ev.competitions?.[0] || {};
        const competitors = comp.competitors || [];
        const matchUrl = (ev.links || []).find((l) => /^https?:\/\//i.test(l.href || ''))?.href || '';
        return {
          id: `${league.replace(/\W+/g, '')}-${ev.id}`,
          name: ev.name || ev.shortName || '',
          date: ev.date,
          venue: comp.venue?.fullName || '',
          format: league || comp.notes?.[0]?.headline || sport.toUpperCase(),
          status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
          state: comp.status?.type?.state || 'pre',
          teamA: competitors[0]?.team?.shortDisplayName || competitors[0]?.team?.displayName || competitors[0]?.athlete?.displayName || '',
          logoA: competitors[0]?.team?.logo || '',
          scoreA: competitors[0]?.score ?? '',
          teamB: competitors[1]?.team?.shortDisplayName || competitors[1]?.team?.displayName || competitors[1]?.athlete?.displayName || '',
          logoB: competitors[1]?.team?.logo || '',
          scoreB: competitors[1]?.score ?? '',
          matchUrl,
        };
      });
      if (!Array.isArray(out[sport])) out[sport] = [];
      out[sport].push(...parsed);
    })
  );
  // Sort each sport: Live ('in') -> Upcoming ('pre') -> Results ('post')
  const rank = { in: 0, pre: 1, post: 2 };
  for (const k of Object.keys(out)) {
    const seen = new Set();
    out[k] = out[k]
      .filter((m) => {
        const key = `${m.teamA}|${m.teamB}|${m.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => (rank[a.state] ?? 2) - (rank[b.state] ?? 2))
      .slice(0, 14);
  }
  return out;
}

// Strict Category Filters (Sports exclusion for Local/World, Whitelist+Blacklist for Business)
const SPORTS_EXCLUDE_RE = /\b(icc|ipl|odi|t20|t20i|bbl|lpl|psl|fifa|uefa|epl|nba|atp|wta|f1|formula 1|cricket|football|rugby|tennis|basketball|volleyball|hockey|olympic|world cup|championship|tournament|scoreboard|wicket|innings|batting|bowling|match|squad|coach|batsman|bowler)\b|(ක්‍රිකට්|ටෙස්ට්|ශූරතා|ලකුණු සටහන|කඩුලු|ඕවර|කාන්තා පිල|පිරිමි පිල|තරගාවලිය|පාපන්දු|රග්බි|ටෙනිස්|ක්‍රීඩා|තරගාවලි|තරගයේ|කඩුල්ල|இலங்கை கிரிக்கெட்|கிரிக்கெட்|கால்பந்து|ரக்பி|விளையாட்டு)/i;

const BIZ_BLACKLIST_RE = /(මිය|මරණ|අනතුර|ගිලී|අතුරුදන්|ඝාතන|වෙඩි|අත්අඩංගුව|මත්ද්‍රව්‍ය|පොලිස්|උසාවි|අධිකරණ|සිරදඬුවම්|සැකකරු|වංචාකරු|පහරදී|ස්ත්‍රී දූෂණ|සියදිවි|රිය අනතුර|බස් අනතුර|ක්‍රිකට්|ක්‍රීඩා|\b(accident|killed|dead|death|drowned|murder|shooting|arrested|police|crime|robbery|rape|suicide|missing|court|suspect|narcotics|heroin|ice drug|cricket|icc|ipl|football|rugby|tennis|match)\b)/i;

const BIZ_WHITELIST_RE = /(ආර්ථික|ව්‍යාපාර|බැංකු|මහ බැංකුව|ඩොලර්|රුපියල්|කොටස්|බදු|විදුලි ගාස්තු|ඉන්ධන|පෙට්‍රල්|ඩීසල්|රන් මිල|රන්|ආයෝජන|අපනයන|ආනයන|සංචාරක|තාක්ෂණ|ඩිජිටල්|වෙළෙඳපොළ|ණය|පොලී|උද්ධමන|අයවැය|\b(economy|economic|business|bank|banking|cbsl|imf|cse|rupee|dollar|usd|lkr|inflation|tax|tariff|export|import|investment|market|stock|gold|fuel|petrol|diesel|gas price|budget|interest rate|tourism|tech|technology|ai|artificial intelligence|software|startup|telecom|digital|fintech)\b)/i;

const BUSINESS_TECH_FEEDS = [
  { key: 'biz_bbc_biz', source: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', origLang: 'en' },
];

function itemTextBlob(it) {
  return `${it?.title?.en || ''} ${it?.title?.si || ''} ${it?.category || ''}`;
}

function isSportsItem(it) {
  return SPORTS_EXCLUDE_RE.test(itemTextBlob(it));
}

function isStrictBusinessItem(it) {
  const txt = itemTextBlob(it);
  if (BIZ_BLACKLIST_RE.test(txt)) return false;
  if (it?.source === 'BBC Business') return true;
  return BIZ_WHITELIST_RE.test(txt);
}

// Strict 3-Layer Unicode Language Firewall — 0% untranslated leak guarantee!
function passesLanguageFirewall(titleText = '', targetLang = 'si') {
  const s = String(titleText || '').trim();
  if (!s) return false;
  if (targetLang === 'si') {
    const siCount = (s.match(/[\u0D80-\u0DFF]/g) || []).length;
    return /[\u0D80-\u0DFF]{2,}/.test(s) && siCount >= 4;
  }
  if (targetLang === 'ta') {
    const taCount = (s.match(/[\u0B80-\u0BFF]/g) || []).length;
    return /[\u0B80-\u0BFF]{2,}/.test(s) && taCount >= 4;
  }
  if (targetLang === 'en') {
    return !/[\u0D80-\u0DFF\u0B80-\u0BFF]/.test(s);
  }
  return true;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const lang = ['si', 'en', 'ta'].includes(url.searchParams.get('lang'))
    ? url.searchParams.get('lang')
    : 'si';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, s-maxage=10, max-age=0, must-revalidate',
  };

  try {
    const localFeeds = LOCAL_FEEDS[lang] || LOCAL_FEEDS.si;

    const [localRes, globalRes, bizRes, sportsRes, scoreboards] = await Promise.all([
      fetchFeedGroup(localFeeds, 'local'),
      fetchFeedGroup(INTERNATIONAL_FEEDS, 'international'),
      fetchFeedGroup(BUSINESS_TECH_FEEDS, 'business'),
      fetchFeedGroup(GLOBAL_SPORTS_FEEDS, 'sports'),
      fetchOtherScoreboards(),
    ]);

    // Strict filtering: zero sports inside Local or World; zero deaths/accidents/sports inside Business!
    const movedSports = [
      ...localRes.items.filter(isSportsItem),
      ...globalRes.items.filter(isSportsItem),
    ];
    const cleanLocal = localRes.items.filter((it) => !isSportsItem(it));
    const cleanGlobal = globalRes.items.filter((it) => !isSportsItem(it));

    const bizPool = dedupByTitle([
      ...bizRes.items,
      ...cleanLocal.filter(isStrictBusinessItem),
      ...cleanGlobal.filter(isStrictBusinessItem),
    ]);
    const cleanBiz = bizPool.filter(isStrictBusinessItem);

    const combinedSports = dedupByTitle([...sportsRes.items, ...movedSports]);

    // Single combined translation call (keeps Worker well under CPU & subrequest limits!)
    const globalSlice = cleanGlobal.slice(0, 12);
    const bizSlice = cleanBiz.slice(0, 10);
    const combinedGlobalBiz = [...globalSlice, ...bizSlice];

    const trRes = await translateAllGroupsOnce(
      cleanLocal.slice(0, 28),
      combinedGlobalBiz,
      combinedSports.slice(0, 16),
      lang,
      context.env
    );

    // Re-run strict category guard + STRICT Unicode Language Firewall (0% leak guarantee!)
    const safeLocal = trRes.local.filter((it) => !isSportsItem(it) && passesLanguageFirewall(it?.title?.[lang], lang));
    const safeGlobal = trRes.global
      .slice(0, globalSlice.length)
      .filter((it) => !isSportsItem(it) && passesLanguageFirewall(it?.title?.[lang], lang));
    const safeBiz = trRes.global
      .slice(globalSlice.length)
      .filter((it) => isStrictBusinessItem(it) && passesLanguageFirewall(it?.title?.[lang], lang));
    const safeSports = trRes.sports.filter((it) => passesLanguageFirewall(it?.title?.[lang], lang));

    return new Response(
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        lang,
        firewall: 'strict-unicode-v1',
        feedStatus: {
          ...localRes.status,
          ...globalRes.status,
          ...bizRes.status,
          ...sportsRes.status,
        },
        translationStatus: {
          method: trRes.method,
          translatedCount: trRes.translatedCount,
        },
        translationDebug: trRes.debug,
        counts: {
          local: safeLocal.length,
          international: safeGlobal.length,
          business: safeBiz.length,
          sports: safeSports.length,
        },
        news: {
          local: safeLocal,
          international: safeGlobal,
          business: safeBiz,
        },
        sports: { scoreboards, articles: safeSports },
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
