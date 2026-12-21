// Lightweight CORS-safe HLS Proxy strictly allowlisted to Sri Lankan TV stream domains
// Prevents SSRF by blocking any non-HTTPS or non-allowlisted hostnames.

import { isAllowedHlsHost } from '../_lib/tv-catalog.js';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const targetRaw = reqUrl.searchParams.get('url') || '';

  let target;
  try {
    target = new URL(targetRaw);
  } catch {
    return new Response('Invalid url parameter', { status: 400 });
  }

  if (target.protocol !== 'https:' || !isAllowedHlsHost(target.hostname)) {
    return new Response('Host not allowlisted', { status: 403 });
  }

  try {
    const upstream = await fetch(target.toString(), {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: '*/*',
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!upstream.ok && upstream.status !== 206) {
      return new Response(`Upstream error ${upstream.status}`, {
        status: upstream.status,
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    }

    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    const isPlaylist =
      contentType.includes('mpegurl') ||
      contentType.includes('m3u') ||
      target.pathname.toLowerCase().endsWith('.m3u8');

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Cache-Control': isPlaylist ? 'no-cache, max-age=0' : 'public, max-age=30',
    };

    if (isPlaylist) {
      const text = await upstream.text();
      const base = target.toString();
      const rewritten = text
        .split(/\r?\n/)
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) {
            // Rewrite URI="..." inside EXT tags (e.g., EXT-X-KEY or EXT-X-MAP)
            return line.replace(/URI="([^"]+)"/g, (_, u) => {
              try {
                const abs = new URL(u, base).toString();
                if (isAllowedHlsHost(new URL(abs).hostname)) {
                  return `URI="/api/hls-proxy?url=${encodeURIComponent(abs)}"`;
                }
              } catch {}
              return `URI="${u}"`;
            });
          }
          try {
            const abs = new URL(trimmed, base).toString();
            if (isAllowedHlsHost(new URL(abs).hostname)) {
              return `/api/hls-proxy?url=${encodeURIComponent(abs)}`;
            }
          } catch {}
          return line;
        })
        .join('\n');

      return new Response(rewritten, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/vnd.apple.mpegurl; charset=utf-8',
        },
      });
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        'Content-Type': contentType || 'video/mp2t',
      },
    });
  } catch (err) {
    return new Response(`Proxy error: ${err?.message || 'timeout'}`, {
      status: 502,
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Range',
    },
  });
}
