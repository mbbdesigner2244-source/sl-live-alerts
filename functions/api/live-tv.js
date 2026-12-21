// Real Hybrid Live TV Resolver for SL Live Alerts
// Method A: iptv-org Sri Lanka Free-to-Air HTTPS .m3u8 streams (verified HTTP 200/206 + CORS + #EXTM3U)
// Method B: Official Channel Website live scraper (fresh .m3u8 / Twitch / official iframe embeds)
// Method C: Dynamic YouTube Live videoId auto-detector (verifies isLiveNow & playableInEmbed)
// Auto-refreshes every 10 minutes at the Cloudflare Edge (~144 times/day, zero manual updates!).
// Keeps a 24h last-known-good snapshot ONLY to shield against transient network timeouts (never fakes offline channels).

const IPTV_LK_URL = 'https://iptv-org.github.io/iptv/countries/lk.m3u';
const CACHE_TTL = 600; // 10 minutes edge auto-refresh
const LKG_TTL = 86400; // 24 hours last-known-good fallback for transient timeouts only

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const SL_CHANNELS = [
  { id: 'ada-derana', name: { si: 'Ada Derana 24', en: 'Ada Derana 24', ta: 'அத தெரண 24' }, handle: '@AdaDeranaNews', officialSite: 'https://www.adaderana.lk/', tag: 'NEWS 24/7', color: 'bg-amber-600' },
  { id: 'tv-derana', name: { si: 'TV Derana', en: 'TV Derana', ta: 'டிவி தெரண' }, handle: '@TVDeranaOfficial', officialSite: 'https://www.derana.lk/', tag: 'GENERAL', color: 'bg-orange-600' },
  { id: 'hiru-news', name: { si: 'Hiru News', en: 'Hiru News', ta: 'ஹிரு செய்திகள்' }, handle: '@HiruNewsOfficial', officialSite: 'https://www.hirunews.lk/', tag: 'NEWS', color: 'bg-rose-600' },
  { id: 'hiru-tv', name: { si: 'Hiru TV', en: 'Hiru TV', ta: 'ஹிரு டிவி' }, handle: '@HiruTVOfficial', officialSite: 'https://www.hirutv.lk/live', tag: 'GENERAL', color: 'bg-red-600' },
  { id: 'swarnavahini', name: { si: 'Swarnavahini', en: 'Swarnavahini', ta: 'ஸ்வர்ணவாஹினி' }, handle: '@SwarnavahiniDigital', officialSite: 'https://www.swarnavahini.lk/', tag: 'GENERAL', color: 'bg-yellow-600' },
  { id: 'newsfirst', name: { si: 'Newsfirst (Sirasa)', en: 'Newsfirst (Sirasa)', ta: 'நியூஸ்ஃபர்ஸ்ட்' }, handle: '@newsfirstsrilanka', officialSite: 'https://www.newsfirst.lk/live', tag: 'NEWS', color: 'bg-sky-600' },
  { id: 'itn', name: { si: 'ITN Sri Lanka', en: 'ITN Sri Lanka', ta: 'ITN இலங்கை' }, handle: '@ITNSriLanka', officialSite: 'https://www.itn.lk/live/', tag: 'NATIONAL', color: 'bg-emerald-600' },
  { id: 'rupavahini', name: { si: 'Rupavahini', en: 'Rupavahini', ta: 'ரூபவாஹினி' }, handle: '@SriLankaRupavahinitv', officialSite: '', tag: 'NATIONAL', color: 'bg-teal-600' },
  { id: 'siyatha', name: { si: 'Siyatha TV', en: 'Siyatha TV', ta: 'சியத டிவி' }, handle: '@SiyathaTVOfficial', officialSite: 'https://siyathatv.lk/live/', tag: 'GENERAL', color: 'bg-indigo-600' },
  { id: 'shakthi', name: { si: 'Shakthi TV', en: 'Shakthi TV', ta: 'சக்தி டிவி' }, handle: '@ShakthiTVOfficial', officialSite: 'https://www.shakthitv.lk/live', tag: 'TAMIL', color: 'bg-violet-600' },
];

const GLOBAL_YT_CHANNELS = [
  { id: 'al-jazeera', name: { si: 'Al Jazeera English', en: 'Al Jazeera English', ta: 'அல் ஜசீரா' }, handle: '@aljazeeraenglish', tag: 'WORLD NEWS', color: 'bg-amber-600' },
  { id: 'sky-news', name: { si: 'Sky News', en: 'Sky News', ta: 'ஸ்கை நியூஸ்' }, handle: '@SkyNews', tag: 'UK / WORLD', color: 'bg-rose-600' },
  { id: 'dw-news', name: { si: 'DW News', en: 'DW News', ta: 'DW செய்திகள்' }, handle: '@dwnews', tag: 'EUROPE', color: 'bg-blue-600' },
  { id: 'france-24', name: { si: 'France 24 English', en: 'France 24 English', ta: 'பிரான்ஸ் 24' }, handle: '@France24_en', tag: 'GLOBAL', color: 'bg-sky-700' },
  { id: 'nasa-live', name: { si: 'NASA Live', en: 'NASA Live', ta: 'நாசா நேரலை' }, handle: '@NASA', tag: 'SPACE', color: 'bg-indigo-700' },
];

// Only scrape the few official sites that actually publish live embeds/streams (keeps Worker subrequests < 50)
const OFFICIAL_SITE_SCRAPES = [
  { id: 'hiru-tv', url: 'https://www.hirutv.lk/live' },
  { id: 'newsfirst', url: 'https://www.newsfirst.lk/live' },
  { id: 'itn', url: 'https://www.itn.lk/live/' },
];

async function fetchWithTimeout(url, options = {}, ms = 4200) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function parseM3u(text = '') {
  const lines = text.split(/\r?\n/);
  const list = [];
  let meta = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i);
      const commaIdx = line.lastIndexOf(',');
      const name = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
      meta = {
        name: name.replace(/\s*\([^)]*\)\s*/g, ' ').trim(),
        logo: logoMatch?.[1]?.startsWith('https://') ? logoMatch[1] : '',
      };
    } else if (line.startsWith('https://') && meta?.name) {
      list.push({
        id: `hls-${meta.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: meta.name,
        logo: meta.logo,
        streamUrl: line,
      });
      meta = null;
    }
  }
  return list;
}

async function verifyHlsStream(streamUrl) {
  try {
    const res = await fetchWithTimeout(
      streamUrl,
      {
        method: 'GET',
        headers: {
          'User-Agent': BROWSER_UA,
          Origin: 'https://sl-live-alerts.pages.dev',
          Range: 'bytes=0-512',
        },
      },
      4000
    );
    if (res.status !== 200 && res.status !== 206) return false;
    const acao = (res.headers.get('access-control-allow-origin') || '').trim();
    if (acao !== '*' && !acao.includes('sl-live-alerts.pages.dev')) return false;
    const sample = await res.text();
    return sample.trimStart().startsWith('#EXTM3U');
  } catch {
    return false;
  }
}

async function resolveLkHlsChannels() {
  try {
    const res = await fetchWithTimeout(IPTV_LK_URL, { headers: { 'User-Agent': BROWSER_UA } }, 4500);
    if (!res.ok) return [];
    const m3u = await res.text();
    const candidates = parseM3u(m3u).slice(0, 18);

    const checked = await Promise.allSettled(
      candidates.map(async (c) => {
        const ok = await verifyHlsStream(c.streamUrl);
        return ok ? c : null;
      })
    );

    return checked
      .filter((r) => r.status === 'fulfilled' && r.value)
      .map((r) => r.value);
  } catch {
    return [];
  }
}

// Method B: Scrape official channel live pages for fresh HLS .m3u8 URLs or official Twitch embeds
async function scrapeOfficialSite(entry) {
  try {
    const res = await fetchWithTimeout(
      entry.url,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      4500
    );
    if (!res.ok) return null;
    const html = await res.text();

    // 1. Fresh HTTPS .m3u8 URLs directly from the official site
    const m3u8Matches = [...new Set(html.match(/https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/g) || [])];
    for (const url of m3u8Matches.slice(0, 3)) {
      const cleanUrl = url.replace(/&amp;/g, '&');
      const ok = await verifyHlsStream(cleanUrl);
      if (ok) {
        return {
          id: entry.id,
          streamType: 'hls',
          streamUrl: cleanUrl,
          source: 'official-site',
          siteUrl: entry.url,
        };
      }
    }

    // 2. Official Twitch channel embed (e.g. Newsfirst Sirasa)
    const twitchMatch = html.match(/player\.twitch\.tv\/\?channel=([a-zA-Z0-9_]+)/i);
    if (twitchMatch?.[1]) {
      return {
        id: entry.id,
        streamType: 'iframe',
        iframeKind: 'twitch',
        twitchChannel: twitchMatch[1],
        embedUrl: `https://player.twitch.tv/?channel=${encodeURIComponent(twitchMatch[1])}&parent=sl-live-alerts.pages.dev&autoplay=true`,
        source: 'official-site-twitch',
        siteUrl: entry.url,
      };
    }

    return null;
  } catch {
    return null;
  }
}

async function resolveOfficialSiteStreams() {
  const results = await Promise.allSettled(OFFICIAL_SITE_SCRAPES.map(scrapeOfficialSite));
  const map = new Map();
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) {
      map.set(r.value.id, r.value);
    }
  }
  return map;
}

// Method C: Dynamic YouTube Live videoId auto-detector
async function resolveYouTubeLive(ch) {
  const youtubeUrl = `https://www.youtube.com/${ch.handle}/live`;
  try {
    const res = await fetchWithTimeout(
      youtubeUrl,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+999',
        },
      },
      4800
    );
    if (!res.ok) return { ...ch, youtubeUrl, streamType: 'youtube', isLive: false, videoId: '', embedUrl: '', reason: 'http_error' };

    const html = await res.text();
    const canonMatch = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);
    const jsonIdMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    const videoId = canonMatch?.[1] || jsonIdMatch?.[1] || '';

    const isLiveNow = /"isLiveNow":true|"isLive":true/.test(html);
    const blockedEmbed = /"playableInEmbed":false/.test(html);

    if (videoId && isLiveNow && !blockedEmbed) {
      return {
        ...ch,
        youtubeUrl,
        streamType: 'youtube',
        source: 'youtube',
        isLive: true,
        videoId,
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`,
      };
    }

    return {
      ...ch,
      youtubeUrl,
      streamType: 'youtube',
      isLive: false,
      videoId: '',
      embedUrl: '',
      reason: blockedEmbed ? 'embed_disabled' : 'offline',
    };
  } catch {
    return { ...ch, youtubeUrl, streamType: 'youtube', isLive: false, videoId: '', embedUrl: '', reason: 'timeout' };
  }
}

export async function onRequestGet(context) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': `public, s-maxage=${CACHE_TTL}, max-age=120`,
  };

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request('https://sl-live-alerts.internal/api/live-tv-v3');
  const lkgKey = new Request('https://sl-live-alerts.internal/api/live-tv-lkg-v1');

  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const h = new Headers(hit.headers);
        h.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: 200, headers: h });
      }
    } catch {}
  }

  let lkgMap = new Map();
  if (cache) {
    try {
      const lkgRes = await cache.match(lkgKey);
      if (lkgRes) {
        const lkgData = await lkgRes.json();
        for (const ch of [...(lkgData.sl || []), ...(lkgData.global || [])]) {
          if (ch?.id && ch.isLive) lkgMap.set(ch.id, ch);
        }
      }
    } catch {}
  }

  // Run Method A (iptv-org HLS), Method B (official site scrapes), and Method C (YouTube Live) in parallel
  const [hlsOk, siteMap, slYtRes, globalYtRes] = await Promise.all([
    resolveLkHlsChannels(),
    resolveOfficialSiteStreams(),
    Promise.all(SL_CHANNELS.map(resolveYouTubeLive)),
    Promise.all(GLOBAL_YT_CHANNELS.map(resolveYouTubeLive)),
  ]);

  const hlsByKey = new Map();
  for (const h of hlsOk) {
    hlsByKey.set(h.name.toLowerCase().replace(/[^a-z0-9]+/g, ''), h);
  }

  const slMerged = slYtRes.map((ch) => {
    const chKey = ch.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const matchedHls = [...hlsByKey.entries()].find(([k]) => k.includes(chKey) || chKey.includes(k));
    const siteHit = siteMap.get(ch.id);

    // 1. Prefer verified HLS from iptv-org
    if (matchedHls) {
      const hls = matchedHls[1];
      hlsByKey.delete(matchedHls[0]);
      return {
        ...ch,
        streamType: 'hls',
        source: 'iptv-org',
        streamUrl: hls.streamUrl,
        logo: hls.logo || '',
        isLive: true,
        reason: '',
        backupEmbedUrl: ch.isLive ? ch.embedUrl : siteHit?.embedUrl || '',
        backupVideoId: ch.isLive ? ch.videoId : '',
      };
    }

    // 2. Next, prefer fresh stream discovered directly from the channel's official website
    if (siteHit) {
      return {
        ...ch,
        streamType: siteHit.streamType,
        source: siteHit.source,
        streamUrl: siteHit.streamUrl || '',
        embedUrl: siteHit.embedUrl || '',
        iframeKind: siteHit.iframeKind || '',
        twitchChannel: siteHit.twitchChannel || '',
        siteUrl: siteHit.siteUrl || ch.officialSite || '',
        isLive: true,
        reason: '',
        backupEmbedUrl: ch.isLive ? ch.embedUrl : '',
        backupVideoId: ch.isLive ? ch.videoId : '',
      };
    }

    // 3. Next, verified YouTube Live videoId
    if (ch.isLive) return ch;

    // 4. Shield against transient timeout blips ONLY using last-known-good verified stream
    if (ch.reason === 'timeout' && lkgMap.has(ch.id)) {
      const prev = lkgMap.get(ch.id);
      return { ...prev, staleFallback: true };
    }

    return ch;
  });

  // Add remaining verified LK Free-to-Air HLS channels
  for (const extra of hlsByKey.values()) {
    slMerged.push({
      id: extra.id,
      name: { si: extra.name, en: extra.name, ta: extra.name },
      tag: 'FREE TO AIR',
      color: 'bg-emerald-600',
      streamType: 'hls',
      source: 'iptv-org',
      streamUrl: extra.streamUrl,
      logo: extra.logo || '',
      isLive: true,
      youtubeUrl: '',
    });
  }

  const globalMerged = globalYtRes.map((ch) => {
    if (ch.isLive) return ch;
    if (ch.reason === 'timeout' && lkgMap.has(ch.id)) {
      return { ...lkgMap.get(ch.id), staleFallback: true };
    }
    return ch;
  });

  const sortLive = (arr) => [...arr].sort((a, b) => Number(b.isLive) - Number(a.isLive));
  const sl = sortLive(slMerged);
  const global = sortLive(globalMerged);

  const payload = {
    updatedAt: new Date().toISOString(),
    autoUpdate: 'Auto-refreshes every 10 min from iptv-org + official channel websites + YouTube Live',
    counts: {
      slTotal: sl.length,
      slLive: sl.filter((c) => c.isLive).length,
      slHls: sl.filter((c) => c.streamType === 'hls' && c.isLive).length,
      slSite: sl.filter((c) => String(c.source || '').startsWith('official-site') && c.isLive).length,
      globalTotal: global.length,
      globalLive: global.filter((c) => c.isLive).length,
    },
    sl,
    global,
  };

  const body = JSON.stringify(payload);
  if (cache) {
    context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers })));
    const lkgHeaders = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${LKG_TTL}` };
    context.waitUntil?.(cache.put(lkgKey, new Response(body, { status: 200, headers: lkgHeaders })));
  }

  return new Response(body, { status: 200, headers });
}
