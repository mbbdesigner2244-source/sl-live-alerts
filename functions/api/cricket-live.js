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

function parseScoreParts(scoreStr = '') {
  const s = String(scoreStr || '').trim();
  const beforeParen = s.split('(')[0].trim();
  const inningsParts = beforeParen.split('&').map((p) => p.trim()).filter(Boolean);
  const lastInn = inningsParts[inningsParts.length - 1] || '';
  const rw = lastInn.match(/^(\d+)(?:\/(\d+))?/);
  const runs = rw ? Number(rw[1]) : null;
  const wickets = rw && rw[2] != null ? Number(rw[2]) : null;
  // Total runs across all innings (for Test matches like "240 & 40/2" vs "171 & 107")
  const totalRuns = inningsParts.reduce((acc, p) => {
    const m = p.match(/^(\d+)/);
    return acc + (m ? Number(m[1]) : 0);
  }, 0);
  const ovMatch = s.match(/\((\d+)(?:\.(\d))?(?:\/(\d+))?\s*ov/i);
  const oversInt = ovMatch ? Number(ovMatch[1]) : null;
  const ballsPart = ovMatch ? Number(ovMatch[2] || 0) : 0;
  const maxOvers = ovMatch && ovMatch[3] ? Number(ovMatch[3]) : null;
  const ballsBowled = oversInt != null ? oversInt * 6 + ballsPart : null;
  return { runs, wickets, totalRuns, hasMulti: inningsParts.length > 1, oversInt, ballsPart, maxOvers, ballsBowled };
}

function translateOfficialNote(note = '', fallbackTeam = '') {
  const s = String(note || '').trim();
  // e.g. "Australia Women won by 51 runs"
  let m = s.match(/^(.+?)\s+won\s+by\s+(\d+)\s+runs?/i);
  if (m) {
    return {
      si: `🏆 ${m[1].trim()} ලකුණු ${m[2]}කින් ජය ගත්තේය`,
      en: `🏆 ${s}`,
      ta: `🏆 ${m[1].trim()} ${m[2]} ஓட்டங்களால் வெற்றி பெற்றது`,
    };
  }
  // e.g. "India won by 9 wickets (with 16 balls remaining)"
  m = s.match(/^(.+?)\s+won\s+by\s+(\d+)\s+wickets?(?:\s*\(with\s+(\d+)\s+balls?\s+remaining\))?/i);
  if (m) {
    const balls = m[3] ? ` (බෝල ${m[3]}ක් ඉතිරිව)` : '';
    const ballsEn = m[3] ? ` (${m[3]} balls remaining)` : '';
    const ballsTa = m[3] ? ` (${m[3]} பந்துகள் மீதம்)` : '';
    return {
      si: `🏆 ${m[1].trim()} කඩුලු ${m[2]}කින් ජය ගත්තේය${balls}`,
      en: `🏆 ${m[1].trim()} won by ${m[2]} wickets${ballsEn}`,
      ta: `🏆 ${m[1].trim()} ${m[2]} விக்கெட்டுகளால் வெற்றி${ballsTa}`,
    };
  }
  if (/match\s+tied/i.test(s)) {
    return { si: '🤝 තරගය සම විය (Match Tied)', en: '🤝 Match Tied', ta: '🤝 போட்டி சமநிலையில் முடிந்தது' };
  }
  if (/match\s+drawn/i.test(s)) {
    return { si: '🤝 තරගය ජය පැරදුමෙන් තොරව අවසන් විය', en: '🤝 Match Drawn', ta: '🤝 போட்டி சமனில் முடிந்தது' };
  }
  m = s.match(/need\s+(\d+)\s+runs?\s+(?:in|from)\s+(\d+)\s+balls?/i);
  if (m) {
    const who = fallbackTeam ? `${fallbackTeam} ට ` : '';
    return {
      si: `🎯 ${who}ජයග්‍රහණයට තව බෝල ${m[2]}කින් ලකුණු ${m[1]}ක් අවශ්‍යයි`,
      en: `🎯 ${s}`,
      ta: `🎯 ${m[2]} பந்துகளில் ${m[1]} ஓட்டங்கள் தேவை`,
    };
  }
  return null;
}

function enrichMatch(m) {
  const rawScoreA = String(m.scoreA || '');
  const rawScoreB = String(m.scoreB || '');
  const targetMatch = rawScoreA.match(/target\s+(\d+)/i) || rawScoreB.match(/target\s+(\d+)/i);
  let target = m.target || (targetMatch ? Number(targetMatch[1]) : null);

  const cleanDisplay = (s) =>
    String(s || '')
      .replace(/,?\s*target\s+\d+/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

  const scoreA = cleanDisplay(rawScoreA);
  const scoreB = cleanDisplay(rawScoreB);
  const pA = parseScoreParts(scoreA);
  const pB = parseScoreParts(scoreB);

  let state = m.state;
  const officialTr = translateOfficialNote(m.status, m.teamA);

  // Auto-Finish Detection for 2nd-innings ODI/T20 (e.g. SL-W 281/9 (50 ov) vs AUS-W 332/5)
  let autoResult = null;
  const isChasingA = Boolean(rawScoreA.match(/target\s+\d+/i) || (pA.maxOvers && !pB.maxOvers));
  const isChasingB = Boolean(rawScoreB.match(/target\s+\d+/i) || (pB.maxOvers && !pA.maxOvers));
  const chaser = isChasingB ? { team: m.teamB, p: pB, otherTeam: m.teamA, otherP: pA } : { team: m.teamA, p: pA, otherTeam: m.teamB, otherP: pB };

  if (chaser.p.maxOvers && chaser.p.runs != null && chaser.otherP.runs != null && (state === 'in' || state === 'post')) {
    const ovDone = chaser.p.ballsBowled != null && chaser.p.ballsBowled >= chaser.p.maxOvers * 6;
    const allOut = chaser.p.wickets != null && chaser.p.wickets >= 10;
    const chasedDown = chaser.p.runs > chaser.otherP.runs;
    if (chasedDown) {
      state = 'post';
      const wLeft = chaser.p.wickets != null ? Math.max(1, 10 - chaser.p.wickets) : 10;
      const bLeft = chaser.p.ballsBowled != null ? Math.max(0, chaser.p.maxOvers * 6 - chaser.p.ballsBowled) : null;
      autoResult = {
        si: `🏆 ${chaser.team} කඩුලු ${wLeft}කින් ජය ගත්තේය${bLeft != null ? ` (බෝල ${bLeft}ක් ඉතිරිව)` : ''}`,
        en: `🏆 ${chaser.team} won by ${wLeft} wickets${bLeft != null ? ` (${bLeft} balls remaining)` : ''}`,
        ta: `🏆 ${chaser.team} ${wLeft} விக்கெட்டுகளால் வெற்றி`,
      };
    } else if (ovDone || allOut || state === 'post') {
      state = 'post';
      const margin = chaser.otherP.runs - chaser.p.runs;
      if (margin > 0) {
        autoResult = {
          si: `🏆 ${chaser.otherTeam} ලකුණු ${margin}කින් ජය ගත්තේය`,
          en: `🏆 ${chaser.otherTeam} won by ${margin} runs`,
          ta: `🏆 ${chaser.otherTeam} ${margin} ஓட்டங்களால் வெற்றி`,
        };
      } else if (margin === 0) {
        autoResult = { si: '🤝 තරගය සම විය (Match Tied)', en: '🤝 Match Tied', ta: '🤝 போட்டி சமநிலையில் முடிந்தது' };
      }
    }
  } else if (state === 'post' && pA.totalRuns > 0 && pB.totalRuns > 0 && pA.totalRuns !== pB.totalRuns) {
    // Test / Multi-innings finished match (e.g. IN-AW 240 & 40/2 vs EN-AW 171 & 107)
    const winner = pA.totalRuns > pB.totalRuns ? { team: m.teamA, p: pA } : { team: m.teamB, p: pB };
    const marginRuns = Math.abs(pA.totalRuns - pB.totalRuns);
    if (winner.p.wickets != null && winner.p.wickets < 10 && target && winner.p.runs != null && winner.p.runs >= target) {
      const wLeft = Math.max(1, 10 - winner.p.wickets);
      autoResult = {
        si: `🏆 ${winner.team} කඩුලු ${wLeft}කින් ජය ගත්තේය`,
        en: `🏆 ${winner.team} won by ${wLeft} wickets`,
        ta: `🏆 ${winner.team} ${wLeft} விக்கெட்டுகளால் வெற்றி`,
      };
    } else {
      autoResult = {
        si: `🏆 ${winner.team} ලකුණු ${marginRuns}කින් ජය ගත්තේය`,
        en: `🏆 ${winner.team} won by ${marginRuns} runs`,
        ta: `🏆 ${winner.team} ${marginRuns} ஓட்டங்களால் வெற்றி`,
      };
    }
  }

  // Live chase calculations
  let chasingRaw = rawScoreA.match(/target\s+\d+/i) ? rawScoreA : rawScoreB.match(/target\s+\d+/i) ? rawScoreB : '';
  let otherRaw = chasingRaw === rawScoreA ? rawScoreB : rawScoreA;
  if (!chasingRaw && state === 'in') {
    if (pA.maxOvers && !pB.maxOvers && pB.runs != null && pA.runs != null) {
      chasingRaw = scoreA;
      otherRaw = scoreB;
      if (!target) target = pB.runs + 1;
    } else if (pB.maxOvers && !pA.maxOvers && pA.runs != null && pB.runs != null) {
      chasingRaw = scoreB;
      otherRaw = scoreA;
      if (!target) target = pA.runs + 1;
    }
  }

  const chasingScore = cleanDisplay(chasingRaw || (scoreA.includes('(') ? scoreA : scoreB));
  const chasingTeam = chasingScore === scoreB ? m.teamB : m.teamA;
  const cp = parseScoreParts(chasingScore);
  let runsNeeded = m.runsNeeded ?? null;
  let ballsRemaining = m.ballsRemaining ?? null;
  let rrr = m.rrr || '';
  let crr = m.crr || '';
  let isTest = Boolean(m.isTest) || (!cp.maxOvers && (chasingScore.includes('&') || /test/i.test(`${m.format} ${m.series}`)));

  if (!target && state === 'in' && cp.maxOvers && otherRaw) {
    const oRuns = parseFirstRuns(otherRaw);
    if (oRuns != null && oRuns > 0 && cp.runs != null) target = oRuns + 1;
  }

  if (state === 'in' && target && cp.runs != null) {
    if (runsNeeded == null) runsNeeded = Math.max(0, target - cp.runs);
    if (cp.ballsBowled > 0 && !crr) crr = ((cp.runs / cp.ballsBowled) * 6).toFixed(2);
    if (cp.maxOvers && cp.ballsBowled != null && ballsRemaining == null) {
      ballsRemaining = Math.max(0, cp.maxOvers * 6 - cp.ballsBowled);
    }
    if (!rrr && runsNeeded > 0 && ballsRemaining > 0) rrr = ((runsNeeded / ballsRemaining) * 6).toFixed(2);
  } else if (state === 'in' && cp.runs != null && cp.ballsBowled > 0 && !crr) {
    crr = ((cp.runs / cp.ballsBowled) * 6).toFixed(2);
  }

  // Final bottomText (used across ALL states: Result, Live Chase, 1st Innings, Upcoming)
  let bottomText = { si: m.status || '', en: m.status || '', ta: m.status || '' };
  if (state === 'post') {
    bottomText = officialTr || autoResult || { si: '🏆 තරගය අවසන් විය', en: '🏆 Match Ended', ta: '🏆 போட்டி முடிவடைந்தது' };
  } else if (state === 'in') {
    if (target && runsNeeded != null && runsNeeded > 0 && ballsRemaining != null && ballsRemaining > 0) {
      const rrrPart = rrr ? ` • RRR: ${rrr}` : '';
      bottomText = {
        si: `🎯 ${chasingTeam} ට ජයග්‍රහණයට තව බෝල ${ballsRemaining}කින් ලකුණු ${runsNeeded}ක් අවශ්‍යයි${rrrPart}`,
        en: `🎯 ${chasingTeam} need ${runsNeeded} runs in ${ballsRemaining} balls${rrrPart}`,
        ta: `🎯 ${chasingTeam} அணிக்கு ${ballsRemaining} பந்துகளில் ${runsNeeded} ஓட்டங்கள் தேவை${rrrPart}`,
      };
    } else if (target && runsNeeded != null && runsNeeded > 0) {
      bottomText = {
        si: `🎯 ${chasingTeam} ට ජයග්‍රහණයට තව ලකුණු ${runsNeeded}ක් අවශ්‍යයි (ඉලක්කය: ${target})`,
        en: `🎯 ${chasingTeam} need ${runsNeeded} more runs to win (Target: ${target})`,
        ta: `🎯 ${chasingTeam} வெற்றிக்கு மேலும் ${runsNeeded} ஓட்டங்கள் தேவை (இலக்கு: ${target})`,
      };
    } else if (officialTr) {
      bottomText = officialTr;
    } else {
      const crrPart = crr ? ` • CRR: ${crr}` : '';
      bottomText = {
        si: `🔴 සජීවීව ක්‍රියාත්මකයි${crrPart}`,
        en: `🔴 Live in progress${crrPart}`,
        ta: `🔴 நேரலை போட்டி${crrPart}`,
      };
    }
  } else if (state === 'pre') {
    bottomText = {
      si: m.status && !/^scheduled$/i.test(m.status) ? `🕒 ${m.status}` : '🕒 ඉදිරියේදී පැවැත්වේ',
      en: m.status ? `🕒 ${m.status}` : '🕒 Scheduled',
      ta: '🕒 விரைவில் நடைபெறும்',
    };
  }

  return {
    ...m,
    state,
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
    bottomText,
    chaseSummary: bottomText,
    statusText: bottomText,
    matchUrl: m.matchUrl || m.link || '',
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
        const winnerTeam = ev.competitors?.find((c) => c.winner)?.abbreviation || '';
        const officialStatus =
          ev.fullStatus?.longSummary ||
          ev.fullStatus?.summary ||
          ev.summary ||
          ev.note ||
          ev.fullStatus?.type?.description ||
          (state === 'pre' ? 'Scheduled' : '');
        const matchUrl = (ev.links || []).find((l) => /^https?:\/\//i.test(l.href || ''))?.href || ev.link || '';
        const seriesNote = [ev.title, lg.name].filter(Boolean).join(' • ');

        out.push({
          id: String(ev.id || normKey(teamA, teamB)),
          eventId: String(ev.id || ''),
          leagueSlug: String(lg.slug || ''),
          matchKey: normKey(teamA, teamB),
          state,
          completed: Boolean(ev.fullStatus?.type?.completed || state === 'post'),
          winnerTeam,
          format: ev.title || lg.name || ev.class?.name || 'CRICKET',
          series: lg.name || '',
          seriesNote,
          venue: ev.location || '',
          teamA,
          isoA: getIso(teamA),
          scoreA: c0?.score || '',
          teamB,
          isoB: getIso(teamB),
          scoreB: c1?.score || '',
          crr: '',
          rrr: '',
          status: officialStatus,
          link: matchUrl,
          matchUrl,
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

  // 1. PRIMARY: ESPN Official Cricket Header Scoreboard JSON (never 403-blocked on Cloudflare Workers!)
  try {
    const data = await fetchJson('https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket');
    matches = parseHeaderScoreboard(data);
    if (matches.length > 0) source = 'espn-scoreboard';
  } catch {}

  // 2. Fallback: Cricinfo Consumer Current Matches JSON
  if (matches.length === 0) {
    try {
      const data = await fetchJson('https://hs-consumer-api.espncricinfo.com/v1/pages/matches/current?lang=en&latest=true');
      matches = parseConsumerMatches(data);
      if (matches.length > 0) source = 'espncricinfo-json';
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
