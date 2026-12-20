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

const TEAM_ISO = {
  'sri lanka': 'lk', 'sl-w': 'lk', 'sl-a': 'lk', 'sl-aw': 'lk', 'sl': 'lk',
  'india': 'in', 'ind-w': 'in', 'in-w': 'in', 'in-a': 'in', 'in-aw': 'in', 'ind': 'in',
  'australia': 'au', 'aus-w': 'au', 'au-a': 'au', 'au-aw': 'au', 'aus': 'au',
  'england': 'gb-eng', 'eng-w': 'gb-eng', 'en-a': 'gb-eng', 'en-aw': 'gb-eng', 'eng': 'gb-eng',
  'pakistan': 'pk', 'pak-w': 'pk', 'pk-w': 'pk', 'pak': 'pk',
  'new zealand': 'nz', 'nz-w': 'nz', 'nz-a': 'nz', 'nz': 'nz',
  'south africa': 'za', 'sa-w': 'za', 'sa-a': 'za', 'sa': 'za',
  'west indies': 'jm', 'wi-w': 'jm', 'wi': 'jm',
  'bangladesh': 'bd', 'ban-w': 'bd', 'ban': 'bd',
  'afghanistan': 'af', 'afg': 'af',
  'zimbabwe': 'zw', 'zim': 'zw',
  'ireland': 'ie', 'ire': 'ie',
  'scotland': 'gb-sct', 'sco': 'gb-sct',
  'netherlands': 'nl', 'ned': 'nl',
  'namibia': 'na', 'nam': 'na',
  'nepal': 'np', 'nep': 'np',
  'uae': 'ae', 'usa': 'us', 'oman': 'om',
};

function normalizeTeamKey(name = '') {
  return String(name || '')
    .toLowerCase()
    .replace(/\b(women|men|u-?19|a-team|xi|emerging|under-?19)\b/gi, '')
    .replace(/[-_](aw|w|a|u19)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getIso(name = '') {
  const low = normalizeTeamKey(name);
  if (TEAM_ISO[low]) return TEAM_ISO[low];
  const rawLow = String(name || '').trim().toLowerCase();
  if (TEAM_ISO[rawLow]) return TEAM_ISO[rawLow];
  const keys = Object.keys(TEAM_ISO).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const re = new RegExp(`(^|[^a-z])${k.replace(/-/g, '[- ]')}([^a-z]|$)`, 'i');
    if (re.test(low) || re.test(rawLow)) return TEAM_ISO[k];
  }
  return '';
}

function parseFirstRuns(scoreStr = '') {
  const beforeParen = String(scoreStr || '').split('(')[0].trim();
  const lastInnings = beforeParen.split('&').pop().trim();
  const m = lastInnings.match(/^(\d+)/);
  return m ? Number(m[1]) : null;
}

function enrichMatch(m) {
  const rawScoreA = String(m.scoreA || '');
  const rawScoreB = String(m.scoreB || '');
  const targetMatch = rawScoreA.match(/target\s+(\d+)/i) || rawScoreB.match(/target\s+(\d+)/i);
  let target = m.target || (targetMatch ? Number(targetMatch[1]) : null);

  // Strip ", target 333" from both display scores cleanly
  const cleanDisplay = (s) =>
    String(s || '')
      .replace(/,?\s*target\s+\d+/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

  const scoreA = cleanDisplay(rawScoreA);
  const scoreB = cleanDisplay(rawScoreB);

  // Determine which side is chasing (explicit target OR side with overs while other side already batted)
  let chasingRaw = rawScoreA.match(/target\s+\d+/i)
    ? rawScoreA
    : rawScoreB.match(/target\s+\d+/i)
    ? rawScoreB
    : '';
  let otherRaw = chasingRaw === rawScoreA ? rawScoreB : rawScoreA;

  if (!chasingRaw && m.state === 'in') {
    const aHasMaxOv = /\/\d+\s*ov/i.test(scoreA);
    const bHasMaxOv = /\/\d+\s*ov/i.test(scoreB);
    const aRuns = parseFirstRuns(scoreA);
    const bRuns = parseFirstRuns(scoreB);
    if (aHasMaxOv && !bHasMaxOv && bRuns != null && bRuns > 0 && aRuns != null) {
      chasingRaw = scoreA;
      otherRaw = scoreB;
      if (!target) target = bRuns + 1;
    } else if (bHasMaxOv && !aHasMaxOv && aRuns != null && aRuns > 0 && bRuns != null) {
      chasingRaw = scoreB;
      otherRaw = scoreA;
      if (!target) target = aRuns + 1;
    }
  }

  const chasingScore = cleanDisplay(chasingRaw || (scoreA.includes('(') ? scoreA : scoreB));
  let runsNeeded = m.runsNeeded ?? null;
  let ballsRemaining = m.ballsRemaining ?? null;
  let rrr = m.rrr || '';
  let crr = m.crr || '';
  let isTest = Boolean(m.isTest);

  // Parse overs like "(37.6/50 ov)" or "(3 ov)"
  const ovInfoMatch = chasingScore.match(/\(([^)]+)\)/);
  const ovInfo = ovInfoMatch?.[1] || m.oversInfo || '';
  const maxOvMatch = ovInfo.match(/\/(\d+)\s*ov/i);
  const maxOvers = maxOvMatch ? Number(maxOvMatch[1]) : null;
  if (!maxOvers && (chasingScore.includes('&') || /test/i.test(`${m.format} ${m.series}`))) {
    isTest = true;
  }

  const curRuns = parseFirstRuns(chasingScore);
  if (!target && m.state === 'in' && maxOvers && otherRaw) {
    const otherRuns = parseFirstRuns(otherRaw);
    if (otherRuns != null && otherRuns > 0 && curRuns != null) {
      target = otherRuns + 1;
    }
  }

  if (m.state === 'in' && target && curRuns != null) {
    if (runsNeeded == null) runsNeeded = Math.max(0, target - curRuns);
    const curOvMatch = ovInfo.match(/^(\d+)(?:\.(\d))?/);
    if (curOvMatch) {
      const oversInt = Number(curOvMatch[1]);
      const ballsPart = Number(curOvMatch[2] || 0);
      const ballsBowled = oversInt * 6 + ballsPart;
      if (ballsBowled > 0 && !crr) {
        crr = ((curRuns / ballsBowled) * 6).toFixed(2);
      }
      if (maxOvers && ballsRemaining == null) {
        ballsRemaining = Math.max(0, maxOvers * 6 - ballsBowled);
      }
    }
    if (!rrr && runsNeeded > 0 && ballsRemaining > 0) {
      rrr = ((runsNeeded / ballsRemaining) * 6).toFixed(2);
    }
  } else if (m.state === 'in' && curRuns != null && !crr) {
    const curOvMatch = ovInfo.match(/^(\d+)(?:\.(\d))?/);
    if (curOvMatch) {
      const ballsBowled = Number(curOvMatch[1]) * 6 + Number(curOvMatch[2] || 0);
      if (ballsBowled > 0) crr = ((curRuns / ballsBowled) * 6).toFixed(2);
    }
  }

  // Build localized chaseSummary / statusText
  let statusText = { si: m.status || '', en: m.status || '', ta: m.status || '' };
  if (m.state === 'in') {
    if (target && runsNeeded != null && runsNeeded > 0 && ballsRemaining != null && ballsRemaining > 0) {
      const rrrPart = rrr ? ` • RRR: ${rrr}` : '';
      statusText = {
        si: `🎯 තව බෝල ${ballsRemaining}කින් ලකුණු ${runsNeeded}ක් අවශ්‍යයි${rrrPart}`,
        en: `🎯 Need ${runsNeeded} runs in ${ballsRemaining} balls${rrrPart}`,
        ta: `🎯 ${ballsRemaining} பந்துகளில் ${runsNeeded} ஓட்டங்கள் தேவை${rrrPart}`,
      };
    } else if (target && runsNeeded != null && runsNeeded > 0) {
      statusText = {
        si: `🎯 ජයග්‍රහණයට තව ලකුණු ${runsNeeded}ක් අවශ්‍යයි (ඉලක්කය: ${target})`,
        en: `🎯 Need ${runsNeeded} more runs to win (Target: ${target})`,
        ta: `🎯 வெற்றிக்கு மேலும் ${runsNeeded} ஓட்டங்கள் தேவை (இலக்கு: ${target})`,
      };
    } else {
      const crrPart = crr ? ` • CRR: ${crr}` : '';
      statusText = {
        si: `🔴 සජීවීව ක්‍රියාත්මකයි${crrPart}`,
        en: `🔴 Live in progress${crrPart}`,
        ta: `🔴 நேரலை போட்டி${crrPart}`,
      };
    }
  }

  return {
    ...m,
    isoA: m.isoA || getIso(m.teamA),
    isoB: m.isoB || getIso(m.teamB),
    scoreA,
    scoreB,
    displayScoreA: scoreA,
    displayScoreB: scoreB,
    target,
    isTest,
    runsNeeded,
    ballsRemaining,
    crr,
    rrr,
    chaseSummary: statusText,
    statusText,
  };
}

function cleanScoreInfo(raw = '') {
  // Remove ", target 333" or "target 333" from overs string so team names never clip
  const targetMatch = String(raw || '').match(/target\s+(\d+)/i);
  const target = targetMatch ? Number(targetMatch[1]) : null;
  const cleaned = String(raw || '')
    .replace(/,?\s*target\s+\d+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { cleaned, target };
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
    const infoA = cleanScoreInfo(m.teams?.[0]?.scoreInfo || '');
    const oversA = infoA.cleaned ? `(${infoA.cleaned})` : '';
    const scoreB = m.teams?.[1]?.score || '';
    const infoB = cleanScoreInfo(m.teams?.[1]?.scoreInfo || '');
    const oversB = infoB.cleaned ? `(${infoB.cleaned})` : '';
    const target = infoB.target || infoA.target || m.live?.target || null;

    const rawState = String(m.state || '').toUpperCase();
    const state = rawState === 'LIVE' ? 'in' : rawState === 'POST' ? 'post' : 'pre';

    const oversRaw = infoB.cleaned || infoA.cleaned || '';
    const statusText = m.statusText || m.status || (state === 'pre' ? 'Scheduled' : '');
    let runsNeeded = m.live?.requiredRuns != null ? Number(m.live.requiredRuns) : null;
    let ballsRemaining = m.live?.remainingBalls != null ? Number(m.live.remainingBalls) : null;
    let rrr = m.live?.requiredRunRate ? String(m.live.requiredRunRate) : '';

    // Parse "need Y runs in X balls"
    if ((runsNeeded == null || ballsRemaining == null) && statusText) {
      const chaseMatch = statusText.match(/need\s+(\d+)\s+runs?\s+(?:in|from)\s+(\d+)\s+balls?/i);
      if (chaseMatch) {
        runsNeeded = Number(chaseMatch[1]);
        ballsRemaining = Number(chaseMatch[2]);
      }
    }

    // Auto-calculate runsNeeded, ballsRemaining & RRR from target + current score + max overs
    const fmt = `${m.format || ''} ${oversRaw}`.toUpperCase();
    const maxOversMatch = oversRaw.match(/\/(\d+)\s*ov/i);
    const maxOvers = maxOversMatch ? Number(maxOversMatch[1]) : /T20/.test(fmt) ? 20 : /ODI/.test(fmt) ? 50 : null;
    const isTest = /TEST/i.test(fmt) && !maxOvers;
    if (target && scoreB && state === 'in') {
      const curRunsMatch = String(scoreB).match(/^(\d+)/);
      const curRuns = curRunsMatch ? Number(curRunsMatch[1]) : null;
      if (curRuns != null && runsNeeded == null) {
        runsNeeded = Math.max(0, target - curRuns);
      }
      const curOvMatch = oversRaw.match(/^(\d+)(?:\.(\d))?/);
      if (curOvMatch && maxOvers && ballsRemaining == null) {
        const ballsBowled = Number(curOvMatch[1]) * 6 + Number(curOvMatch[2] || 0);
        ballsRemaining = Math.max(0, maxOvers * 6 - ballsBowled);
      }
      if (!rrr && runsNeeded != null && ballsRemaining > 0) {
        rrr = ((runsNeeded / ballsRemaining) * 6).toFixed(2);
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
      teamA,
      isoA: getIso(t0.name || teamA),
      scoreA: [scoreA, oversA].filter(Boolean).join(' '),
      teamB,
      isoB: getIso(t1.name || teamB),
      scoreB: [scoreB, oversB].filter(Boolean).join(' '),
      oversInfo: oversRaw,
      target,
      isTest,
      maxOvers,
      inningsNumber: m.live?.innings?.inningNumber ?? (scoreA && scoreB ? 2 : 1),
      runsNeeded,
      ballsRemaining,
      crr: m.live?.runRate ? String(m.live.runRate) : '',
      rrr,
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
          teamA,
          isoA: getIso(teamA),
          scoreA: c0?.score || '',
          teamB,
          isoB: getIso(teamB),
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
      teamA: a.team,
      isoA: getIso(a.team),
      scoreA: a.score,
      teamB: b.team,
      isoB: getIso(b.team),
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
    'Cache-Control': 'public, s-maxage=4, max-age=0',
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
    .map(enrichMatch)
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
