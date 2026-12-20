// Live Dambulla Dedicated Economic Centre Wholesale Prices API
// Primary Source: https://topgoviya.lk/dambulla/ (~12KB, 99 real items + exact reportDate)
// ZERO fake / hardcoded prices! Returns 503 if live source is unreachable.

const TOPGOVIYA_URL = 'https://topgoviya.lk/dambulla/';
const CACHE_TTL_SEC = 1800; // 30 minutes Edge Cache

const BROWSER_UA =
  'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

function decodeEntities(str = '') {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/gi, ' ')
    .trim();
}

function slugToTitle(slug = '') {
  return slug
    .replace(/\.html$/i, '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function parseTopGoviyaHtml(html = '') {
  // 1) Extract exact real report date (never fabricate "today"!)
  const isoMatch =
    html.match(/share\/dambulla-wide\.png\?v=(202\d-\d{2}-\d{2})/i) ||
    html.match(/(202\d-\d{2}-\d{2})/) ||
    html.match(/(202\d)\.(\d{2})\.(\d{2})/);

  let reportDate = '';
  if (isoMatch) {
    reportDate =
      isoMatch[2] && isoMatch[3]
        ? `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`
        : isoMatch[1];
  }

  // 2) Extract each category card + item anchors
  const items = [];
  const cardRe = /<div class="card"><h2>([\s\S]*?)<\/h2><div class="rel">([\s\S]*?)<\/div><\/div>/gi;
  let cardMatch;

  while ((cardMatch = cardRe.exec(html)) !== null) {
    const rawCat = decodeEntities(cardMatch[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const catEnMatch = cardMatch[1].match(/<span class="note">([^<]+)<\/span>/i);
    const catEn = catEnMatch ? decodeEntities(catEnMatch[1]) : 'Produce';
    const catSi = decodeEntities(cardMatch[1].replace(/<span[^>]*>[\s\S]*?<\/span>/i, '').replace(/<[^>]+>/g, ' '))
      .replace(/^[^\p{L}\p{N}]+/gu, '')
      .trim() || catEn;

    const body = cardMatch[2];
    const itemRe = /<a href="([^"]+\.html)">([\s\S]*?)<small>([\d,\s–\-]+)<\/small><\/a>/gi;
    let m;
    while ((m = itemRe.exec(body)) !== null) {
      const href = m[1].trim();
      const rawName = decodeEntities(m[2].replace(/<[^>]+>/g, '')).trim();
      const rawPrice = decodeEntities(m[3]).replace(/,/g, '').trim();
      const nums = rawPrice.match(/\d+/g);
      if (!nums || nums.length === 0) continue;

      const minPrice = Number(nums[0]);
      const maxPrice = Number(nums[1] ?? nums[0]);
      if (!Number.isFinite(minPrice) || minPrice <= 0) continue;

      // Separate leading emoji if present
      const emojiMatch = rawName.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u);
      const emoji = emojiMatch ? emojiMatch[1] : '🥬';
      const nameSi = emojiMatch ? rawName.slice(emojiMatch[0].length).trim() : rawName;
      const nameEn = slugToTitle(href);

      items.push({
        id: href.replace(/\.html$/i, ''),
        emoji,
        nameSi,
        nameEn,
        categorySi: catSi,
        categoryEn: catEn,
        minPrice,
        maxPrice,
        unit: 'kg',
        url: `${TOPGOVIYA_URL}${href}`,
      });
    }
  }

  return { reportDate, items };
}

async function fetchWithTimeout(url, ms = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,*/*',
        'Accept-Language': 'si,en;q=0.9',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet(context) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': `public, s-maxage=${CACHE_TTL_SEC}, max-age=300`,
  };

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request('https://sl-live-alerts.internal/api/dambulla-prices-v1');

  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const hitHeaders = new Headers(hit.headers);
        hitHeaders.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: 200, headers: hitHeaders });
      }
    } catch {}
  }

  try {
    const html = await fetchWithTimeout(TOPGOVIYA_URL, 4500);
    const { reportDate, items } = parseTopGoviyaHtml(html);

    if (items.length < 5) {
      throw new Error('Insufficient parsed items from TopGoviya');
    }

    const payload = {
      sourceName: 'දඹුල්ල විශේෂිත ආර්ථික මධ්‍යස්ථානය (TopGoviya)',
      sourceNameEn: 'Dambulla Dedicated Economic Centre (TopGoviya)',
      sourceUrl: TOPGOVIYA_URL,
      fallbackUrl: 'https://dambulladec.com/',
      reportDate,
      fetchedAt: new Date().toISOString(),
      count: items.length,
      items,
    };

    const body = JSON.stringify(payload);
    if (cache) {
      const cacheRes = new Response(body, { status: 200, headers });
      context.waitUntil?.(cache.put(cacheKey, cacheRes));
    }

    return new Response(body, { status: 200, headers });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'unavailable',
        detail: err?.message || 'Source unreachable',
        reportDate: null,
        items: [],
        sourceUrl: TOPGOVIYA_URL,
        fallbackUrl: 'https://dambulladec.com/',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
