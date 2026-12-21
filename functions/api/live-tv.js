// Real Hybrid Live TV Resolver for SL Live Alerts
// Method A: iptv-org Sri Lanka Free-to-Air HTTPS .m3u8 streams (verified HTTP 200/206 + #EXTM3U)
// Method B: Dynamic YouTube Live videoId auto-detector (verifies isLiveNow & playableInEmbed)
// ZERO guessed IDs, ZERO fake LIVE badges! Edge cached 10 minutes.

const IPTV_LK_URL = 'https://iptv-org.github.io/iptv/countries/lk.m3u';
const CACHE_TTL = 600; // 10 minutes

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const SL_YT_CHANNELS = [
  { id: 'ada-derana', name: { si: 'Ada Derana 24', en: 'Ada Derana 24', ta: 'அத தெரண 24' }, handle: '@AdaDeranaNews', tag: 'NEWS 24/7', color: 'bg-amber-600' },
  { id: 'tv-derana', name: { si: 'TV Derana', en: 'TV Derana', ta: 'டிவி தெரண' }, handle: '@TVDeranaOfficial', tag: 'GENERAL', color: 'bg-orange-600' },
  { id: 'hiru-news', name: { si: 'Hiru News', en: 'Hiru News', ta: 'ஹிரு செய்திகள்' }, handle: '@HiruNewsOfficial', tag: 'NEWS', color: 'bg-rose-600' },
  { id: 'hiru-tv', name: { si: 'Hiru TV', en: 'Hiru TV', ta: 'ஹிரு டிவி' }, handle: '@HiruTVOfficial', tag: 'GENERAL', color: 'bg-red-600' },
  { id: 'swarnavahini', name: { si: 'Swarnavahini', en: 'Swarnavahini', ta: 'ஸ்வர்ணவாஹினி' }, handle: '@SwarnavahiniDigital', tag: 'GENERAL', color: 'bg-yellow-600' },
  { id: 'newsfirst', name: { si: 'Newsfirst (Sirasa)', en: 'Newsfirst (Sirasa)', ta: 'நியூஸ்ஃபர்ஸ்ட்' }, handle: '@newsfirstsrilanka', tag: 'NEWS', color: 'bg-sky-600' },
  { id: 'itn', name: { si: 'ITN Sri Lanka', en: 'ITN Sri Lanka', ta: 'ITN இலங்கை' }, handle: '@ITNSriLanka', tag: 'NATIONAL', color: 'bg-emerald-600' },
  { id: 'rupavahini', name: { si: 'Rupavahini', en: 'Rupavahini', ta: 'ரூபவாஹினி' }, handle: '@SriLankaRupavahinitv', tag: 'NATIONAL', color: 'bg-teal-600' },
  { id: 'siyatha', name: { si: 'Siyatha TV', en: 'Siyatha TV', ta: 'சியத டிவி' }, handle: '@SiyathaTVOfficial', tag: 'GENERAL', color: 'bg-indigo-600' },
  { id: 'shakthi', name: { si: 'Shakthi TV', en: 'Shakthi TV', ta: 'சக்தி டிவி' }, handle: '@ShakthiTVOfficial', tag: 'TAMIL', color: 'bg-violet-600' },
];

const GLOBAL_YT_CHANNELS = [
  { id: 'al-jazeera', name: { si: 'Al Jazeera English', en: 'Al Jazeera English', ta: 'அல் ஜசீரா' }, handle: '@aljazeeraenglish', tag: 'WORLD NEWS', color: 'bg-amber-600' },
  { id: 'sky-news', name: { si: 'Sky News', en: 'Sky News', ta: 'ஸ்கை நியூஸ்' }, handle: '@SkyNews', tag: 'UK / WORLD', color: 'bg-rose-600' },
  { id: 'dw-news', name: { si: 'DW News', en: 'DW News', ta: 'DW செய்திகள்' }, handle: '@dwnews', tag: 'EUROPE', color: 'bg-blue-600' },
  { id: 'france-24', name: { si: 'France 24 English', en: 'France 24 English', ta: 'பிரான்ஸ் 24' }, handle: '@France24_en', tag: 'GLOBAL', color: 'bg-sky-700' },
  { id: 'nasa-live', name: { si: 'NASA Live', en: 'NASA Live', ta: 'நாசா நேரலை' }, handle: '@NASA', tag: 'SPACE', color: 'bg-indigo-700' },
];

async function fetchWithTimeout(url, options = {}, ms = 3500) {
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
      2800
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
    const res = await fetchWithTimeout(IPTV_LK_URL, { headers: { 'User-Agent': BROWSER_UA } }, 3500);
    if (!res.ok) return [];
    const m3u = await res.text();
    const candidates = parseM3u(m3u).slice(0, 22);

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
      3800
    );
    if (!res.ok) return { ...ch, youtubeUrl, streamType: 'youtube', isLive: false, videoId: '', embedUrl: '' };

    const html = await res.text();

    // Check canonical watch URL or player JSON videoId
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
  const cacheKey = new Request('https://sl-live-alerts.internal/api/live-tv-v2');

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

  // Run HLS verification + YouTube live detection in parallel
  const [hlsOk, slYtRes, globalYtRes] = await Promise.all([
    resolveLkHlsChannels(),
    Promise.all(SL_YT_CHANNELS.map(resolveYouTubeLive)),
    Promise.all(GLOBAL_YT_CHANNELS.map(resolveYouTubeLive)),
  ]);

  // Merge verified HLS streams into SL channels (HLS prioritized if live & working!)
  const hlsByKey = new Map();
  for (const h of hlsOk) {
    hlsByKey.set(h.name.toLowerCase().replace(/[^a-z0-9]+/g, ''), h);
  }

  const slMerged = slYtRes.map((ch) => {
    const chKey = ch.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const matchedHls = [...hlsByKey.entries()].find(([k]) => k.includes(chKey) || chKey.includes(k));
    if (matchedHls) {
      const hls = matchedHls[1];
      hlsByKey.delete(matchedHls[0]);
      return {
        ...ch,
        streamType: 'hls',
        streamUrl: hls.streamUrl,
        logo: hls.logo || '',
        isLive: true,
        reason: '',
        backupEmbedUrl: ch.isLive ? ch.embedUrl : '',
        backupVideoId: ch.isLive ? ch.videoId : '',
      };
    }
    return ch;
  });

  // Add any remaining verified LK Free-to-Air HLS channels
  for (const extra of hlsByKey.values()) {
    slMerged.push({
      id: extra.id,
      name: { si: extra.name, en: extra.name, ta: extra.name },
      tag: 'FREE TO AIR',
      color: 'bg-emerald-600',
      streamType: 'hls',
      streamUrl: extra.streamUrl,
      logo: extra.logo || '',
      isLive: true,
      youtubeUrl: '',
    });
  }

  // Sort strictly: isLive === true first!
  const sortLive = (arr) => [...arr].sort((a, b) => Number(b.isLive) - Number(a.isLive));
  const sl = sortLive(slMerged);
  const global = sortLive(globalYtRes);

  const payload = {
    updatedAt: new Date().toISOString(),
    counts: {
      slTotal: sl.length,
      slLive: sl.filter((c) => c.isLive).length,
      slHls: sl.filter((c) => c.streamType === 'hls' && c.isLive).length,
      globalTotal: global.length,
      globalLive: global.filter((c) => c.isLive).length,
    },
    sl,
    global,
  };

  const body = JSON.stringify(payload);
  if (cache) {
    context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers })));
  }

  return new Response(body, { status: 200, headers });
}
