// Ultra-Fast Live TV Channel List API (<50ms, ZERO scraping inside list call -> ZERO Cloudflare 1102 errors!)
// Actual stream resolution happens on-demand per channel via GET /api/tv-resolve?id=<channelId>

import { SL_TV_CHANNELS, GLOBAL_TV_CHANNELS } from '../_lib/tv-catalog.js';

function toPublicChannel(ch) {
  return {
    id: ch.id,
    name: ch.name,
    tag: ch.tag,
    color: ch.color,
    group: ch.group,
    youtubeUrl: ch.handle ? `https://www.youtube.com/${ch.handle}` : '',
    officialLiveUrl: ch.officialLiveUrl || '',
    hasHlsHint: Boolean(ch.knownHls && ch.knownHls.length > 0),
    hasTwitchHint: Boolean(ch.twitchChannel),
    resolveUrl: `/api/tv-resolve?id=${encodeURIComponent(ch.id)}`,
  };
}

export async function onRequestGet() {
  const sl = SL_TV_CHANNELS.map(toPublicChannel);
  const global = GLOBAL_TV_CHANNELS.map(toPublicChannel);

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      mode: 'on-demand',
      counts: {
        slTotal: sl.length,
        globalTotal: global.length,
      },
      sl,
      global,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, s-maxage=300, max-age=60',
      },
    }
  );
}
