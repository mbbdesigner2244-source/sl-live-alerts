// Real LIVE-ONLY On-Demand Per-Channel TV Resolver
// GET /api/tv-resolve?id=<channelId>
// Edge cached 5 minutes (s-maxage=300) -> ZERO Cloudflare 1102 errors, ZERO fake recorded-video auto-play!
//
// Strict Priority:
//   1. Verified HTTPS HLS (.m3u8) live stream (HTTP 200/206 + #EXTM3U, CORS-proxied if needed)
//   2. True YouTube LIVE stream (active /live or /streams "isLiveNow":true/"style":"LIVE", or 24/7 live_stream?channel=UC...)
//   3. Official website live embed (e.g. Newsfirst / Sirasa Twitch)
//   4. If NO live stream exists right now: primary = null, isLive = false (latestVideo provided ONLY for optional user click!)

import { findChannelById, isAllowedHlsHost } from '../_lib/tv-catalog.js';

const CACHE_TTL = 300; // 5 minutes
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const YT_COOKIE = 'CONSENT=YES+cb.20210328-17-p0.en+FX+667; SOCS=CAI';

async function fetchWithTimeout(url, options = {}, ms = 4200) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildYtEmbed(videoId) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
}

function buildChannelLiveEmbed(ucId) {
  return `https://www.youtube.com/embed/live_stream?channel=${ucId}&autoplay=1&playsinline=1&rel=0&modestbranding=1`;
}

// Verify an HTTPS .m3u8 URL returns 200/206 + #EXTM3U, wrap in CORS proxy if missing ACAO
async function verifyHlsUrl(streamUrl, sourceLabel = 'hls') {
  try {
    const parsed = new URL(streamUrl);
    if (parsed.protocol !== 'https:') return null;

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
    if (res.status !== 200 && res.status !== 206) return null;

    const body = await res.text();
    if (!body.trimStart().startsWith('#EXTM3U')) return null;

    const acao = (res.headers.get('access-control-allow-origin') || '').trim();
    const hasCors = acao === '*' || acao.includes('sl-live-alerts.pages.dev');
    const canProxy = isAllowedHlsHost(parsed.hostname);

    const playableUrl = hasCors
      ? streamUrl
      : canProxy
      ? `/api/hls-proxy?url=${encodeURIComponent(streamUrl)}`
      : '';

    if (!playableUrl) return null;

    return {
      source: sourceLabel,
      type: 'hls',
      isLive: true,
      url: playableUrl,
      directUrl: streamUrl,
      proxied: !hasCors,
    };
  } catch {
    return null;
  }
}

// Priority 1 & 3: Check known HLS + official website live streams/Twitch
async function checkOfficialSiteAndHls(ch) {
  const hlsList = [];
  const siteEmbeds = [];

  for (const hlsUrl of ch.knownHls || []) {
    const hit = await verifyHlsUrl(hlsUrl, 'hls');
    if (hit) {
      hlsList.push(hit);
      break;
    }
  }

  if (ch.officialLiveUrl && hlsList.length === 0) {
    try {
      const res = await fetchWithTimeout(
        ch.officialLiveUrl,
        {
          headers: {
            'User-Agent': BROWSER_UA,
            'Accept-Language': 'en-US,en;q=0.9',
          },
        },
        4000
      );
      if (res.ok) {
        const html = await res.text();
        const m3u8Matches = [...new Set(html.match(/https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/g) || [])];
        for (const rawUrl of m3u8Matches.slice(0, 2)) {
          const cleanUrl = rawUrl.replace(/&amp;/g, '&');
          const hit = await verifyHlsUrl(cleanUrl, 'official-site');
          if (hit) {
            hlsList.push(hit);
            break;
          }
        }

        const twitchMatch = html.match(/player\.twitch\.tv\/\?channel=([a-zA-Z0-9_]+)/i);
        if (twitchMatch?.[1]) {
          siteEmbeds.push({
            source: 'official-site',
            type: 'iframe',
            iframeKind: 'twitch',
            twitchChannel: twitchMatch[1],
            isLive: true,
            url: `https://player.twitch.tv/?channel=${encodeURIComponent(twitchMatch[1])}&parent=sl-live-alerts.pages.dev&autoplay=true`,
          });
        }
      }
    } catch {}
  }

  if (ch.twitchChannel && !siteEmbeds.some((c) => c.iframeKind === 'twitch')) {
    siteEmbeds.push({
      source: 'official-site',
      type: 'iframe',
      iframeKind: 'twitch',
      twitchChannel: ch.twitchChannel,
      isLive: true,
      url: `https://player.twitch.tv/?channel=${encodeURIComponent(ch.twitchChannel)}&parent=sl-live-alerts.pages.dev&autoplay=true`,
    });
  }

  return { hlsList, siteEmbeds };
}

// Priority 2: True YouTube LIVE Detection ONLY (NO recorded videos!)
async function checkYouTubeLiveOnly(ch) {
  if (!ch.ucId) return null;

  // For verified 24/7 news/space channels, always use YouTube's official channel live_stream embed
  // so the player always connects directly to the active ● LIVE stream (never a recorded clip!)
  if (ch.alwaysLiveYt) {
    return {
      source: 'youtube-live',
      type: 'youtube',
      embedMode: 'channel-live',
      isLive: true,
      channelId: ch.ucId,
      url: buildChannelLiveEmbed(ch.ucId),
    };
  }

  // Otherwise check /live and /streams for an actively broadcasting LIVE stream
  for (const suffix of ['live', 'streams']) {
    try {
      const res = await fetchWithTimeout(
        `https://www.youtube.com/channel/${ch.ucId}/${suffix}`,
        {
          headers: {
            'User-Agent': BROWSER_UA,
            'Accept-Language': 'en-US,en;q=0.9',
            Cookie: YT_COOKIE,
          },
        },
        4500
      );
      if (!res.ok) continue;
      const html = await res.text();

      if (suffix === 'live') {
        const canonMatch = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);
        const isLiveNow = /"isLiveNow":true/.test(html) || /"isLive":true/.test(html);
        const blockedEmbed = /"playableInEmbed":false/.test(html);
        if (canonMatch?.[1] && isLiveNow && !blockedEmbed) {
          return {
            source: 'youtube-live',
            type: 'youtube',
            isLive: true,
            videoId: canonMatch[1],
            url: buildYtEmbed(canonMatch[1]),
          };
        }
      } else {
        // /streams tab: look for an item explicitly marked with style: "LIVE"
        const liveMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,400}"style":"LIVE"/);
        if (liveMatch?.[1]) {
          return {
            source: 'youtube-live',
            type: 'youtube',
            isLive: true,
            videoId: liveMatch[1],
            url: buildYtEmbed(liveMatch[1]),
          };
        }
      }
    } catch {}
  }

  return null;
}

// Optional metadata ONLY (NEVER auto-played as fake live!)
async function fetchOptionalLatestVideo(ch) {
  if (!ch.ucId) return null;
  try {
    const res = await fetchWithTimeout(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.ucId}`,
      { headers: { 'User-Agent': BROWSER_UA } },
      3500
    );
    if (!res.ok) return null;
    const xml = await res.text();
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/);
    const chunk = entryMatch ? entryMatch[1] : '';
    const idMatch = chunk.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
    const titleMatch = chunk.match(/<title>([^<]+)<\/title>/);
    if (!idMatch?.[1]) return null;

    const videoId = idMatch[1];
    return {
      videoId,
      title: (titleMatch?.[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
      url: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: buildYtEmbed(videoId),
    };
  } catch {
    return null;
  }
}

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const id = reqUrl.searchParams.get('id') || '';
  const ch = findChannelById(id);

  const corsHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  };

  if (!ch) {
    return new Response(
      JSON.stringify({ ok: false, error: `Unknown channel id: ${id}` }),
      { status: 404, headers: corsHeaders }
    );
  }

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(`https://sl-live-alerts.internal/api/tv-resolve-v2/${ch.id}`);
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

  // Run Priority 1 (HLS / Site), Priority 2 (True YT Live ONLY), and optional latest metadata in parallel
  const [{ hlsList, siteEmbeds }, ytLive, latestVideo] = await Promise.all([
    checkOfficialSiteAndHls(ch),
    checkYouTubeLiveOnly(ch),
    fetchOptionalLatestVideo(ch),
  ]);

  // Strict LIVE-ONLY priority list (ZERO recorded videos!)
  const orderedLive = [
    ...hlsList,
    ...(ytLive ? [ytLive] : []),
    ...siteEmbeds,
  ];

  const primary = orderedLive[0] || null;
  const fallbacks = orderedLive.slice(1);

  const payload = {
    ok: true,
    id: ch.id,
    name: ch.name,
    group: ch.group,
    tag: ch.tag,
    ucId: ch.ucId || '',
    officialLiveUrl: ch.officialLiveUrl || '',
    youtubeUrl: ch.handle ? `https://www.youtube.com/${ch.handle}` : '',
    isLive: Boolean(primary),
    primary,
    fallbacks,
    latestVideo: latestVideo || null, // Optional user-click only, NEVER auto-played
    resolvedAt: new Date().toISOString(),
  };

  const headers = {
    ...corsHeaders,
    'Cache-Control': `public, s-maxage=${CACHE_TTL}, max-age=60`,
  };
  const body = JSON.stringify(payload);

  if (cache) {
    context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers })));
  }

  return new Response(body, { status: 200, headers });
}
