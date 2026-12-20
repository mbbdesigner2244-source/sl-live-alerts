// Cloudflare Pages Function: /api/cricket-detail?id=<matchId>&seriesId=<seriesId>
// Returns full ESPNcricinfo-style live scorecard: batting, bowling, toss, venue, status & matchUrl.

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

async function fetchJson(url, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function parseCricinfoInnings(data) {
  const inningsList = data?.scorecard?.innings || [];
  return inningsList.map((inn) => ({
    title: `${inn.team?.name || inn.team?.abbreviation || 'Innings'} ${inn.runs ?? ''}${inn.wickets != null ? `/${inn.wickets}` : ''} (${inn.overs ?? ''} ov)`.trim(),
    batsmen: (inn.inningBatsmen || []).slice(0, 12).map((b) => ({
      name: b.player?.longName || b.player?.name || '',
      dismissal: b.dismissalText?.long || b.dismissalText?.short || (b.battedType === 'yes' ? 'not out' : 'did not bat'),
      runs: b.runs ?? '—',
      balls: b.balls ?? '—',
      fours: b.fours ?? '—',
      sixes: b.sixes ?? '—',
      sr: b.strikerate ?? '—',
    })),
    bowlers: (inn.inningBowlers || []).slice(0, 10).map((b) => ({
      name: b.player?.longName || b.player?.name || '',
      overs: b.overs ?? '—',
      maidens: b.maidens ?? '—',
      runs: b.conceded ?? '—',
      wickets: b.wickets ?? '—',
      econ: b.economy ?? '—',
    })),
    fow: (inn.inningWickets || []).map((w) => `${w.fowRuns}/${w.fowWicketNum} (${w.player?.name || ''}, ${w.fowOvers} ov)`),
  }));
}

function parseEspnSummaryInnings(data) {
  const box = data?.boxscore?.players || [];
  return box.map((teamObj) => {
    const teamName = teamObj?.team?.displayName || teamObj?.team?.abbreviation || 'Team';
    const battingStat = (teamObj?.statistics || []).find((s) => /bat/i.test(s.name || s.type || ''));
    const bowlingStat = (teamObj?.statistics || []).find((s) => /bowl/i.test(s.name || s.type || ''));
    return {
      title: teamName,
      batsmen: (battingStat?.athletes || []).slice(0, 12).map((a) => ({
        name: a.athlete?.displayName || '',
        dismissal: a.notes || '',
        runs: a.stats?.[0] ?? '—',
        balls: a.stats?.[1] ?? '—',
        fours: a.stats?.[2] ?? '—',
        sixes: a.stats?.[3] ?? '—',
        sr: a.stats?.[4] ?? '—',
      })),
      bowlers: (bowlingStat?.athletes || []).slice(0, 10).map((a) => ({
        name: a.athlete?.displayName || '',
        overs: a.stats?.[0] ?? '—',
        maidens: a.stats?.[1] ?? '—',
        runs: a.stats?.[2] ?? '—',
        wickets: a.stats?.[3] ?? '—',
        econ: a.stats?.[4] ?? '—',
      })),
      fow: [],
    };
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = url.searchParams.get('id') || '';
  const seriesId = url.searchParams.get('seriesId') || '';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, s-maxage=6, max-age=0',
  };

  if (!id) {
    return new Response(JSON.stringify({ error: 'Missing match id', innings: [] }), { status: 400, headers });
  }

  // 1. Try Cricinfo match details API first (richest batting/bowling/FOW)
  if (seriesId) {
    try {
      const ci = await fetchJson(`https://hs-consumer-api.espncricinfo.com/v1/pages/match/details?lang=en&seriesId=${encodeURIComponent(seriesId)}&matchId=${encodeURIComponent(id)}`);
      const innings = parseCricinfoInnings(ci);
      if (innings.length > 0) {
        const m = ci?.match || {};
        return new Response(
          JSON.stringify({
            id,
            seriesId,
            source: 'espncricinfo',
            title: `${m.title || ''} • ${m.series?.name || ''}`.replace(/^[•\s]+|[•\s]+$/g, ''),
            venue: m.ground?.name || '',
            toss: m.tossWinnerTeamId ? `Toss: ${m.tossText || 'Completed'}` : '',
            status: m.statusText || m.status || '',
            innings,
            recentOvers: (ci?.recentBallCommentary?.ballComments || []).slice(0, 6).map((b) => `${b.oversActual}: ${b.totalRuns} ${b.title || ''}`),
            matchUrl: m.slug && m.series?.slug ? `https://www.espncricinfo.com/series/${m.series.slug}/${m.slug}/full-scorecard` : '',
          }),
          { status: 200, headers }
        );
      }
    } catch {}
  }

  // 2. Fallback: ESPN site summary API
  const trySeries = [seriesId, '8039', '24887', '24198', '24270'].filter(Boolean);
  for (const sid of trySeries) {
    try {
      const data = await fetchJson(`https://site.web.api.espn.com/apis/site/v2/sports/cricket/${encodeURIComponent(sid)}/summary?event=${encodeURIComponent(id)}`);
      const innings = parseEspnSummaryInnings(data);
      const comp = data?.header?.competitions?.[0] || {};
      const matchUrl = (data?.header?.links || []).find((l) => /^https?:\/\//i.test(l.href || ''))?.href || '';
      if (innings.length > 0 || comp?.status?.type?.detail) {
        return new Response(
          JSON.stringify({
            id,
            seriesId: sid,
            source: 'espn-summary',
            title: data?.header?.league?.name || comp?.notes?.[0]?.headline || 'Cricket Match',
            venue: data?.gameInfo?.venue?.fullName || '',
            toss: data?.gameInfo?.toss || '',
            status: comp?.status?.type?.detail || comp?.status?.type?.description || '',
            innings,
            recentOvers: [],
            matchUrl,
          }),
          { status: 200, headers }
        );
      }
    } catch {}
  }

  return new Response(
    JSON.stringify({
      id,
      seriesId,
      source: 'unavailable',
      title: 'Match Summary',
      venue: '',
      toss: '',
      status: 'Open official ESPNcricinfo scorecard for live ball-by-ball details.',
      innings: [],
      recentOvers: [],
      matchUrl: '',
    }),
    { status: 200, headers }
  );
}
