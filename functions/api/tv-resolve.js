// On-Demand Per-Channel Auto-Switch Live TV Resolver
// GET /api/tv-resolve?id=<channelId>
// Edge cached 5 minutes (s-maxage=300) -> auto-updates continuously with ZERO Cloudflare 1102 errors (only ~3-4 subrequests per call)!
//
// Auto-Switch Priority for a single channel:
//   1. YouTube Live (verified UC... channel /live endpoint)
//   2. Official Website / Live HLS (.m3u8 verified HTTP 200/206 + #EXTM3U, CORS proxy if needed, or official Twitch embed)
//   3. Latest Official YouTube Broadcast XML RSS fallback (so users NEVER see a black error screen!)

import { findChannelById, isAllowedHlsHost } from '../_lib/tv-catalog.js';

const CACHE_TTL = 300; // 5 minutes
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const YT_COOKIE = 'CONSENT=YES+cb.20210328-17-p0.en+FX+667; SOCS=CAI';

async function fetchWithTimeout(url, options = {}, ms = 4500) {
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

// Priority 1: Check YouTube Live for verified UC... channel ID
async function checkYouTubeLive(ch) {
  if (!ch.ucId) return null;
  try {
    const res = await fetchWithTimeout(
      `https://www.youtube.com/channel/${ch.ucId}/live`,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          Cookie: YT_COOKIE,
        },
      },
      5000
    );
    if (!res.ok) return null;
    const html = await res.text();

    const canonMatch = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/);
    const jsonIdMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    const videoId = canonMatch?.[1] || jsonIdMatch?.[1] || '';

    const isLiveNow = /"isLiveNow":true|"isLive":true/.test(html);
    const blockedEmbed = /"playableInEmbed":false/.test(html);

    if (videoId && isLiveNow && !blockedEmbed) {
      return {
        source: 'youtube-live',
        type: 'youtube',
        isLive: true,
        videoId,
        url: buildYtEmbed(videoId),
      };
    }
    return null;
  } catch {
    return null;
  }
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
      4200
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

// Priority 2: Official website + known verified HLS + Twitch embed
async function checkOfficialSiteAndHls(ch) {
  const candidates = [];

  // 2a. Check known verified HLS URLs first (fast, 1 subrequest)
  for (const hlsUrl of ch.knownHls || []) {
    const hit = await verifyHlsUrl(hlsUrl, 'hls');
    if (hit) {
      candidates.push(hit);
      break;
    }
  }

  // 2b. Scrape official live website for fresh .m3u8 URLs or embeddable player (only if no HLS yet or Twitch channel exists)
  if (ch.officialLiveUrl && candidates.length === 0) {
    try {
      const res = await fetchWithTimeout(
        ch.officialLiveUrl,
        {
          headers: {
            'User-Agent': BROWSER_UA,
            'Accept-Language': 'en-US,en;q=0.9',
          },
        },
        4500
      );
      if (res.ok) {
        const html = await res.text();

        // Check for fresh HTTPS .m3u8 URLs
        const m3u8Matches = [...new Set(html.match(/https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/g) || [])];
        for (const rawUrl of m3u8Matches.slice(0, 2)) {
          const cleanUrl = rawUrl.replace(/&amp;/g, '&');
          const hit = await verifyHlsUrl(cleanUrl, 'official-site');
          if (hit) {
            candidates.push(hit);
            break;
          }
        }

        // Check for Twitch embed (e.g. Newsfirst / Sirasa)
        const twitchMatch = html.match(/player\.twitch\.tv\/\?channel=([a-zA-Z0-9_]+)/i);
        if (twitchMatch?.[1]) {
          candidates.push({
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

  // 2c. Known official Twitch fallback if site scrape timed out
  if (ch.twitchChannel && !candidates.some((c) => c.iframeKind === 'twitch')) {
    candidates.push({
      source: 'official-site',
      type: 'iframe',
      iframeKind: 'twitch',
      twitchChannel: ch.twitchChannel,
      isLive: true,
      url: `https://player.twitch.tv/?channel=${encodeURIComponent(ch.twitchChannel)}&parent=sl-live-alerts.pages.dev&autoplay=true`,
    });
  }

  return candidates;
}

// Priority 3: Latest official YouTube video from XML RSS (zero black error screen!)
async function fetchLatestYouTubeVideo(ch) {
  if (!ch.ucId) return null;
  try {
    const res = await fetchWithTimeout(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${ch.ucId}`,
      { headers: { 'User-Agent': BROWSER_UA } },
      4500
    );
    if (!res.ok) return null;
    const xml = await res.text();
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/);
    const chunk = entryMatch ? entryMatch[1] : xml;
    const idMatch = chunk.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/);
    const titleMatch = chunk.match(/<title>([^<]+)<\/title>/);
    if (!idMatch?.[1]) return null;

    const videoId = idMatch[1];
    return {
      source: 'youtube-latest',
      type: 'youtube',
      isLive: false,
      videoId,
      title: (titleMatch?.[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
      url: buildYtEmbed(videoId),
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
  const cacheKey = new Request(`https://sl-live-alerts.internal/api/tv-resolve-v1/${ch.id}`);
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

  // Run Priority 1 (YouTube Live), Priority 2 (Official Site / HLS), and Priority 3 (Latest RSS) in parallel!
  // Total subrequests: only ~3-4 per channel -> ZERO Cloudflare 1102 risk!
  const [ytLive, siteHlsList, ytLatest] = await Promise.all([
    checkYouTubeLive(ch),
    checkOfficialSiteAndHls(ch),
    fetchLatestYouTubeVideo(ch),
  ]);

  const ordered = [];
  if (ytLive) ordered.push(ytLive);
  for (const item of siteHlsList) {
    if (item) ordered.push(item);
  }
  if (ytLatest && (!ytLive || ytLatest.videoId !== ytLive.videoId)) {
    ordered.push(ytLatest);
  }

  const primary = ordered[0] || null;
  const fallbacks = ordered.slice(1);

  const payload = {
    ok: Boolean(primary),
    id: ch.id,
    name: ch.name,
    group: ch.group,
    tag: ch.tag,
    ucId: ch.ucId || '',
    officialLiveUrl: ch.officialLiveUrl || '',
    youtubeUrl: ch.handle ? `https://www.youtube.com/${ch.handle}` : '',
    primary,
    fallbacks,
    resolvedAt: new Date().toISOString(),
  };

  const headers = {
    ...corsHeaders,
    'Cache-Control': `public, s-maxage=${CACHE_TTL}, max-age=60`,
  };
  const body = JSON.stringify(payload);

  if (cache && primary) {
    context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers })));
  }

  return new Response(body, { status: 200, headers });
}
