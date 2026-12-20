// Cloudflare Pages Function: /api/cricket-live
// Google Sports-Style Live Cricket (10s auto-refresh, Cache-Control: no-store)
// Sources:
//   1. hs-consumer-api.espncricinfo.com/v1/pages/matches/current
//   2. site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket
//   3. static.cricinfo.com/rss/livescores.xml

const TEAM_FLAGS = {
  'sri lanka': '🇱🇰', 'sl-w': '🇱🇰', 'sl-a': '🇱🇰', 'sl': '🇱🇰',
  'india': '🇮🇳', 'ind-w': '🇮🇳', 'ind': '🇮🇳',
  'australia': '🇦🇺', 'aus-w': '🇦🇺', 'aus': '🇦🇺',
  'england': '🏴', 'eng-w': '🏴', 'eng': '🏴',
  'pakistan': '🇵🇰', 'pak-w': '🇵🇰', 'pak': '🇵🇰',
  'new zealand': '🇳🇿', 'nz-w': '🇳🇿', 'nz': '🇳🇿',
  'south africa': '🇿🇦', 'sa-w': '🇿🇦', 'sa': '🇿🇦',
  'west indies': '🌴', 'wi-w': '🌴', 'wi': '🌴',
  'bangladesh': '🇧🇩', 'ban-w': '🇧🇩', 'ban': '🇧🇩',
  'afghanistan': '🇦🇫', 'afg': '🇦🇫',
  'zimbabwe': '🇿🇼', 'zim': '🇿🇼',
  'ireland': '🇮🇪', 'ire': '🇮🇪',
};

function getFlag(name = '') {
  const low = name.toLowerCase();
  for (const [k, f] of Object.entries(TEAM_FLAGS)) {
    if (low === k || low.includes(k)) return f;
  }
  return '🏏';
}

function isInvalidTeam(name = '') {
  const clean = String(name || '').replace(/[^\w\s-]/g, '').trim().toLowerCase();
  return !clean || clean === '-' || clean === 'tba' || clean === 'tbc' || clean === 'tbd' || /^tb[acd]\b/.test(clean);
}

function normKey(a, b) {
  const clean = (s) => String(s || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  return [clean(a), clean(b)].sort().join('__');
}

function priorityScore(m) {
  const hay = `${m.teamA} ${m.teamB} ${m.series || ''} ${m.format || ''}`.toLowerCase();
  let p = 0;
  if (/\bsri lanka\b|\bsl-w\b|\bsl-a\b|\blpl\b/.test(hay)) p += 1000;
  else if (/\bindia\b|\baustralia\b|\bengland\b|\bpakistan\b|\bnew zealand\b|\bsouth africa\b|\bwest indies\b|\bbangladesh\b|\bafghanistan\b|\bipl\b|\bbbl\b|\bpsl\b/.test(hay)) {
    p += 500;
  }
  if (m.state === 'in') p += 200;
  else if (m.state === 'post') p += 100;
  return p;
}

async function fetchJson(url, ms = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url, ms = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseConsumerMatches(data) {
  const list = data?.matches || [];
  const out = [];
  for (const m of list) {
    const t0 = m.teams?.[0]?.team || {};
    const t1 = m.teams?.[1]?.team || {};
    const teamA = t0.abbreviation || t0.name || '';
    const teamB = t1.abbreviation || t1.name || '';
    if (isInvalidTeam(teamA) || isInvalidTeam(teamB)) continue;

    const scoreA = m.teams?.[0]?.score || '';
    const oversA = m.teams?.[0]?.scoreInfo ? `(${m.teams[0].scoreInfo})` : '';
    const scoreB = m.teams?.[1]?.score || '';
    const oversB = m.teams?.[1]?.scoreInfo ? `(${m.teams[1].scoreInfo})` : '';

    const rawState = String(m.state || '').toUpperCase();
    const state = rawState === 'LIVE' ? 'in' : rawState === 'POST' ? 'post' : 'pre';

    const oversRaw = m.teams?.[1]?.scoreInfo || m.teams?.[0]?.scoreInfo || '';
    const statusText = m.statusText || m.status || (state === 'pre' ? 'Scheduled' : '');
    let runsNeeded = m.live?.requiredRuns != null ? Number(m.live.requiredRuns) : null;
    let ballsRemaining = m.live?.remainingBalls != null ? Number(m.live.remainingBalls) : null;
    if ((runsNeeded == null || ballsRemaining == null) && statusText) {
      const chaseMatch = statusText.match(/need\s+(\d+)\s+runs?\s+(?:in|from)\s+(\d+)\s+balls?/i);
      if (chaseMatch) {
        runsNeeded = Number(chaseMatch[1]);
        ballsRemaining = Number(chaseMatch[2]);
      }
    }

    out.push({
      id: String(m.objectId || m.scribeId || normKey(teamA, teamB)),
      matchKey: normKey(teamA, teamB),
      state,
      format: [m.title, m.format].filter(Boolean).join(' • ') || m.series?.name || 'CRICKET',
      series: m.series?.name || '',
      venue: m.ground?.smallName || m.ground?.name || '',
      startTime: m.startTime || m.startDate || '',
      teamA: `${getFlag(teamA)} ${teamA}`,
      scoreA: [scoreA, oversA].filter(Boolean).join(' '),
      teamB: `${getFlag(teamB)} ${teamB}`,
      scoreB: [scoreB, oversB].filter(Boolean).join(' '),
      oversInfo: oversRaw,
      inningsNumber: m.live?.innings?.inningNumber ?? (scoreA && scoreB ? 2 : 1),
      runsNeeded,
      ballsRemaining,
      crr: m.live?.runRate ? String(m.live.runRate) : '',
      rrr: m.live?.requiredRunRate ? String(m.live.requiredRunRate) : '',
      status: statusText,
      link: m.slug && m.series?.slug ? `https://www.espncricinfo.com/series/${m.series.slug}/${m.slug}/live-cricket-score` : '',
    });
  }
  return out;
}

function parseHeaderScoreboard(data) {
  const out = [];
  const sports = data?.sports || [];
  for (const sp of sports) {
    for (const lg of sp.leagues || []) {
      for (const ev of lg.events || []) {
        const c0 = ev.competitors?.[0];
        const c1 = ev.competitors?.[1];
        const teamA = c0?.abbreviation || c0?.displayName || '';
        const teamB = c1?.abbreviation || c1?.displayName || '';
        if (isInvalidTeam(teamA) || isInvalidTeam(teamB)) continue;
        const st = ev.fullStatus?.type?.state || ev.status || 'pre';
        const state = st === 'in' ? 'in' : st === 'post' ? 'post' : 'pre';
        out.push({
          id: String(ev.id || normKey(teamA, teamB)),
          matchKey: normKey(teamA, teamB),
          state,
          format: lg.name || ev.class?.name || 'CRICKET',
          series: lg.name || '',
          venue: ev.location || '',
          teamA: `${getFlag(teamA)} ${teamA}`,
          scoreA: c0?.score || '',
          teamB: `${getFlag(teamB)} ${teamB}`,
          scoreB: c1?.score || '',
          crr: '',
          rrr: '',
          status: ev.fullStatus?.type?.description || ev.summary || (state === 'pre' ? 'Scheduled' : ''),
          link: ev.link || '',
        });
      }
    }
  }
  return out;
}

function parseRssFallback(xml) {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const out = [];
  for (const block of items) {
    const rawTitle = (block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const title = rawTitle.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').trim();
    const link = ((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '').trim();
    const parts = title.split(/\s+v\s+/i);
    if (parts.length < 2) continue;

    const cleanSide = (s) => {
      const hasStar = s.includes('*');
      const t = s.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
      const m = t.match(/^([A-Za-z .'-]+?)\s+(\d[\d/&.,() ov]*)$/);
      return m
        ? { team: m[1].trim(), score: m[2].trim(), hasScore: true, hasStar }
        : { team: t, score: '', hasScore: false, hasStar };
    };
    const a = cleanSide(parts[0]);
    const b = cleanSide(parts[1]);
    if (isInvalidTeam(a.team) || isInvalidTeam(b.team)) continue;

    const anyScore = a.hasScore || b.hasScore;
    const isLive = title.includes('*') && anyScore;
    const state = isLive ? 'in' : a.hasScore && b.hasScore ? 'post' : 'pre';

    out.push({
      id: `rss-${normKey(a.team, b.team)}`,
      matchKey: normKey(a.team, b.team),
      state,
      format: 'CRICKET',
      series: 'ESPNcricinfo',
      venue: '',
      teamA: `${getFlag(a.team)} ${a.team}`,
      scoreA: a.score,
      teamB: `${getFlag(b.team)} ${b.team}`,
      scoreB: b.score,
      crr: '',
      rrr: '',
      status: isLive ? 'Live in progress' : state === 'post' ? 'Recent score' : 'Scheduled',
      link,
    });
  }
  return out;
}

export async function onRequestGet() {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  };

  let matches = [];
  let source = 'none';

  // 1. Primary: Cricinfo Consumer Current Matches JSON
  try {
    const data = await fetchJson('https://hs-consumer-api.espncricinfo.com/v1/pages/matches/current?lang=en&latest=true');
    matches = parseConsumerMatches(data);
    if (matches.length > 0) source = 'espncricinfo-json';
  } catch {}

  // 2. Fallback: ESPN Header Scoreboard JSON
  if (matches.length === 0) {
    try {
      const data = await fetchJson('https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket');
      matches = parseHeaderScoreboard(data);
      if (matches.length > 0) source = 'espn-scoreboard';
    } catch {}
  }

  // 3. Fallback: Cricinfo RSS Live Scores
  if (matches.length === 0) {
    try {
      const xml = await fetchText('https://static.cricinfo.com/rss/livescores.xml');
      matches = parseRssFallback(xml);
      if (matches.length > 0) source = 'cricinfo-rss';
    } catch {}
  }

  // Strict deduplication by matchKey
  const map = new Map();
  for (const m of matches) {
    const existing = map.get(m.matchKey);
    if (!existing) {
      map.set(m.matchKey, m);
    } else if (m.state === 'in' && existing.state !== 'in') {
      map.set(m.matchKey, m);
    } else if ((m.scoreA || m.scoreB) && !(existing.scoreA || existing.scoreB)) {
      map.set(m.matchKey, m);
    }
  }

  const finalMatches = [...map.values()]
    .sort((x, y) => priorityScore(y) - priorityScore(x))
    .slice(0, 16);

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      source,
      count: finalMatches.length,
      matches: finalMatches,
    }),
    { status: 200, headers }
  );
}
