// 30-Point Exhaustive Live Production Audit for https://sl-live-alerts.pages.dev
// Tests all APIs, real timestamps, Sinhala translations, full article body translation,
// cricket chase math & flags, water levels, pinpoint GPS, nearby stations, rates, AI bot, caching & homepage.

const BASE = process.env.SITE_URL || 'https://sl-live-alerts.pages.dev';
const SI_RE = /[\u0D80-\u0DFF]/;

const results = [];
function record(num, name, ok, detail = '') {
  results.push({ num, name, ok, detail });
  console.log(`${ok ? '✅ PASS' : '❌ FAIL'} | #${String(num).padStart(2, '0')} ${name} — ${detail}`);
}

async function getJson(url, opts = {}) {
  const res = await fetch(url, { cache: 'no-store', ...opts });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

async function main() {
  console.log(`=== 30-POINT LIVE AUDIT: ${BASE} ===\n`);

  // ---- CHECKS 1-5: Local News Real-Time & Anti-Fake Timestamp Audit ----
  const feedRes = await getJson(`${BASE}/api/live-feed?lang=si&t=${Date.now()}`);
  const feed = feedRes.json;
  record(1, 'live-feed?lang=si HTTP 200 & JSON', feedRes.status === 200 && Boolean(feed?.news), `status=${feedRes.status}`);

  const local = feed?.news?.local || [];
  const localSources = new Set(local.map((x) => x.source));
  record(2, 'Local news >= 15 & > 2 sources', local.length >= 15 && localSources.size > 2, `count=${local.length} sources=${[...localSources].join(', ')}`);

  // Anti-Fake Timestamp Check: no synthetic 4-min (240000ms) spacing on top items
  const tsList = local.slice(0, 6).map((x) => (x.timestamp ? Date.parse(x.timestamp) : null)).filter(Boolean);
  let hasFake4Min = false;
  for (let i = 0; i < tsList.length - 2; i++) {
    const d1 = Math.abs(tsList[i] - tsList[i + 1]);
    const d2 = Math.abs(tsList[i + 1] - tsList[i + 2]);
    if (d1 === 240000 && d2 === 240000) hasFake4Min = true;
  }
  const hiruItems = local.filter((x) => x.source === 'Hiru News');
  const hiruHasRealOrNullTs = hiruItems.every((x) => x.timestamp === null || !Number.isNaN(Date.parse(x.timestamp)));
  record(3, 'Anti-Fake Timestamp (no 4-min synthetic)', !hasFake4Min && hiruHasRealOrNullTs, `fake4m=${hasFake4Min} hiruCount=${hiruItems.length} hiruNullOrReal=${hiruHasRealOrNullTs}`);

  const withSummary = local.filter((x) => (x.summary?.si || '').trim().length > 0 && x.summary.si !== x.title?.si);
  record(4, 'Local news summaries non-empty & != title', withSummary.length >= Math.min(10, local.length), `validSummaries=${withSummary.length}/${local.length}`);

  const [enFeed, taFeed] = await Promise.all([
    getJson(`${BASE}/api/live-feed?lang=en&t=${Date.now()}`),
    getJson(`${BASE}/api/live-feed?lang=ta&t=${Date.now()}`),
  ]);
  record(5, 'lang=en & lang=ta feeds OK', enFeed.status === 200 && (enFeed.json?.news?.local?.length || 0) >= 5 && taFeed.status === 200 && (taFeed.json?.news?.local?.length || 0) >= 5, `en=${enFeed.json?.news?.local?.length || 0} ta=${taFeed.json?.news?.local?.length || 0}`);

  // ---- CHECKS 6-10: International & Sports Translation Audit ----
  const intl = feed?.news?.international || [];
  const localTitleSet = new Set(local.map((x) => (x.title?.en || '').toLowerCase().slice(0, 40)));
  const noIntlDup = intl.every((x) => !localTitleSet.has((x.title?.en || '').toLowerCase().slice(0, 40)));
  record(6, 'International >= 8 & distinct from local', intl.length >= 8 && noIntlDup, `count=${intl.length} noDup=${noIntlDup}`);

  const intlTop5TitleSi = intl.slice(0, 5).filter((x) => SI_RE.test(x.title?.si || '')).length;
  const intlTop5SumSi = intl.slice(0, 5).filter((x) => SI_RE.test(x.summary?.si || '')).length;
  record(7, 'Intl top 5 title.si & summary.si in Sinhala', intlTop5TitleSi === 5 && intlTop5SumSi >= 4, `titlesSi=${intlTop5TitleSi}/5 sumsSi=${intlTop5SumSi}/5 tr=${JSON.stringify(feed?.translationStatus)}`);

  const sports = feed?.sports?.articles || [];
  const cricketArts = sports.filter((x) => x.category === 'cricket');
  const cricketSiCount = cricketArts.filter((x) => SI_RE.test(x.title?.si || '')).length;
  record(8, 'Sports cricket articles >= 5 & Sinhala', cricketArts.length >= 5 && cricketSiCount >= 5, `cricket=${cricketArts.length} si=${cricketSiCount}`);

  const sportCats = new Set(sports.map((x) => x.category));
  record(9, 'Accurate multi-sport categories', sportCats.size >= 2, `cats=${[...sportCats].join(', ')}`);

  const badImg = sports.filter((x) => x.image && !/^https:\/\//i.test(x.image));
  record(10, 'Sports thumbnails use valid https://', badImg.length === 0, `total=${sports.length} withImg=${sports.filter((x) => x.image).length} bad=${badImg.length}`);

  // ---- CHECKS 11-16: Full Article Reader & Body Translation Audit ----
  const hiruLink = local.find((x) => (x.link || '').includes('hirunews.lk'))?.link;
  const adaLink = local.find((x) => (x.link || '').includes('adaderana.lk'))?.link || 'https://sinhala.adaderana.lk/news/256468';
  const ajLink = intl.find((x) => (x.link || '').includes('aljazeera.com'))?.link;
  const bbcWorldLink = intl.find((x) => (x.link || '').includes('bbc.com') || (x.link || '').includes('bbc.co.uk'))?.link;
  const cricLink =
    sports.find((x) => (x.link || '').includes('bbc.co.uk/sport/cricket') || (x.link || '').includes('bbc.com/sport/cricket'))?.link ||
    sports.find((x) => (x.link || '').includes('espncricinfo.com'))?.link;
  let bbcSiLink = local.find((x) => (x.link || '').includes('bbci.co.uk') || (x.link || '').includes('bbc.com/sinhala'))?.link;
  if (!bbcSiLink) {
    try {
      const bbcRss = await fetch('https://feeds.bbci.co.uk/sinhala/rss.xml').then((r) => r.text());
      bbcSiLink = (bbcRss.match(/<link>(https:\/\/www\.bbc\.com\/sinhala\/[^<]+)<\/link>/i) || [])[1]?.replace(/&amp;/g, '&');
    } catch {}
  }

  const fetchArt = async (link) =>
    link ? getJson(`${BASE}/api/article?url=${encodeURIComponent(link)}&lang=si&v=${Date.now()}`) : null;

  // Fetch article checks sequentially to avoid simultaneous Gemini burst 429s
  const aHiru = await fetchArt(hiruLink);
  const aAda = await fetchArt(adaLink);
  const aAj = await fetchArt(ajLink);
  const aBbcW = await fetchArt(bbcWorldLink);
  const aCric = await fetchArt(cricLink);
  const aBbcSi = await fetchArt(bbcSiLink);

  const hiruP = aHiru?.json?.paragraphs || [];
  record(11, 'Article Hiru News >= 2 paragraphs', hiruP.length >= 2 && hiruP.join(' ').length > 120, `p=${hiruP.length} chars=${hiruP.join(' ').length}`);

  const adaP = aAda?.json?.paragraphs || [];
  record(12, 'Article Ada Derana >= 2 paragraphs', adaP.length >= 2, `p=${adaP.length} chars=${adaP.join(' ').length}`);

  const ajP = aAj?.json?.paragraphs || [];
  const ajSiP = ajP.filter((p) => SI_RE.test(p)).length;
  record(13, 'Article Al Jazeera translated to Sinhala', ajP.length >= 2 && ajSiP >= Math.min(2, ajP.length), `p=${ajP.length} siP=${ajSiP}`);

  const bbcWP = aBbcW?.json?.paragraphs || [];
  const bbcWSiP = bbcWP.filter((p) => SI_RE.test(p)).length;
  record(14, 'Article BBC World translated to Sinhala', bbcWP.length >= 2 && bbcWSiP >= Math.min(2, bbcWP.length), `p=${bbcWP.length} siP=${bbcWSiP}`);

  const cricP = aCric?.json?.paragraphs || [];
  const cricSiP = cricP.filter((p) => SI_RE.test(p)).length;
  record(15, 'Article Cricket story translated to Sinhala', cricP.length >= 2 && cricSiP >= Math.min(2, cricP.length), `p=${cricP.length} siP=${cricSiP}`);

  const bbcSiP = aBbcSi?.json?.paragraphs || [];
  record(16, 'Article BBC Sinhala >= 2 paragraphs', bbcSiP.length >= 2, `p=${bbcSiP.length} chars=${bbcSiP.join(' ').length}`);

  // ---- CHECKS 17-22: Cricket Live Score, Chase Math & Flags Audit ----
  const crRes = await getJson(`${BASE}/api/cricket-live?t=${Date.now()}`);
  const matches = crRes.json?.matches || [];
  const matchKeys = new Set(matches.map((m) => m.matchKey));
  record(17, 'Cricket HTTP 200 & 0 duplicates', crRes.status === 200 && matches.length > 0 && matchKeys.size === matches.length, `matches=${matches.length} unique=${matchKeys.size}`);

  const tbaCount = matches.filter((m) => /\b(tba|tbc|tbd)\b/i.test(`${m.teamA} ${m.teamB}`)).length;
  record(18, 'Cricket 0 TBA/TBD matches', tbaCount === 0, `tba=${tbaCount}`);

  const targetLive = matches.filter((m) => m.state === 'in' && m.target);
  const chaseValid = targetLive.every((m) => m.runsNeeded > 0 && (m.chaseSummary?.si || '').includes('අවශ්‍යයි'));
  record(19, 'Cricket live target chaseSummary.si', targetLive.length === 0 || chaseValid, `targetLive=${targetLive.length} sample="${targetLive[0]?.chaseSummary?.si || 'none'}"`);

  const odiChase = targetLive.filter((m) => !m.isTest);
  const odiValid = odiChase.every((m) => m.ballsRemaining > 0 && Number(m.rrr) > 0);
  record(20, 'Cricket ODI/T20 ballsRemaining & RRR', odiChase.length === 0 || odiValid, `odiChase=${odiChase.length} balls=${odiChase[0]?.ballsRemaining ?? 'n/a'} rrr=${odiChase[0]?.rrr ?? 'n/a'}`);

  const knownTeams = matches.filter((m) => /^(SL|AUS|IND|IN-|EN-|ENG|NZ|SA|PAK|BAN|AFG|WI)/i.test(m.teamA));
  const flagsSet = knownTeams.every((m) => Boolean(m.isoA));
  const flagRes = await fetch('https://flagcdn.com/w40/lk.png');
  record(21, 'Cricket country flags mapped & flagcdn 200', flagsSet && flagRes.status === 200, `checked=${knownTeams.length} flagcdnLk=${flagRes.status}`);

  const cleanScores = matches.every((m) => !/target/i.test(m.scoreA || '') && !/target/i.test(m.scoreB || ''));
  record(22, 'Cricket scores clean (no "target" text)', cleanScores, `sampleA="${matches[0]?.scoreA || ''}"`);

  // ---- CHECKS 23-26: Water Levels, Weather & Pinpoint GPS Audit ----
  const wlRes = await getJson(`${BASE}/api/water-levels?t=${Date.now()}`);
  const wl = wlRes.json;
  record(23, 'Water levels live (>50 reservoirs, >10 stations)', wlRes.status === 200 && (wl?.reservoirs?.length || 0) > 50 && (wl?.stations?.length || 0) > 10, `res=${wl?.reservoirs?.length || 0} stations=${wl?.stations?.length || 0}`);

  const totalSt = (wl?.stations || []).length;
  const obsCount = (wl?.stations || []).filter((s) => Boolean(s.observedAt)).length;
  record(24, 'Water stations have real observedAt (>=90%)', totalSt > 0 && obsCount / totalSt >= 0.9, `${obsCount}/${totalSt} sample=${wl?.stations?.[0]?.observedAt || 'none'}`);

  const geoRes = await getJson(`${BASE}/api/geo?lat=8.314&lon=80.391`);
  const geoTxt = JSON.stringify(geoRes.json || {});
  record(25, 'Pinpoint GPS /api/geo Anuradhapura', geoRes.status === 200 && /anuradhapura/i.test(geoTxt), `label="${geoRes.json?.displayName || geoRes.json?.label || geoTxt.slice(0, 80)}"`);

  const nbRes = await getJson(`${BASE}/api/nearby?lat=8.314&lon=80.391&type=fuel`);
  const nbCount = nbRes.json?.places?.length || nbRes.json?.stations?.length || nbRes.json?.items?.length || 0;
  record(26, 'Nearby fuel stations > 0', nbRes.status === 200 && nbCount > 0, `count=${nbCount} source=${nbRes.json?.source || ''}`);

  // ---- CHECKS 27-30: Rates, AI Bot, Caching & Live Stability Audit ----
  const rtRes = await getJson(`${BASE}/api/rates?t=${Date.now()}`);
  const rt = rtRes.json;
  const usd = Number(rt?.fx?.USD || 0);
  const p92 = Number((rt?.fuel || []).find((x) => x.id === 'p92')?.priceNum || 0);
  const l12 = Number((rt?.gas || []).find((x) => x.id === 'litro12')?.priceNum || 0);
  record(27, 'Rates USD, Gold, Fuel & Gas valid', usd >= 250 && usd <= 400 && Boolean(rt?.gold?.k24_8g) && p92 >= 200 && p92 <= 650 && l12 >= 2500 && l12 <= 6000, `USD=${usd} 24K=${rt?.gold?.k24_8g} p92=${p92} l12=${l12}`);

  const aiRes = await getJson(`${BASE}/api/ai-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'අද කාලගුණය සහ ජල මට්ටම් කොහොමද?', lang: 'si' }),
  });
  const reply = aiRes.json?.reply || '';
  record(28, 'AI Chat Sinhala reply without quota error', aiRes.status === 200 && reply.length > 20 && SI_RE.test(reply) && !/429|quota/i.test(reply), `provider=${aiRes.json?.provider} len=${reply.length}`);

  const lfCC = feedRes.headers.get('cache-control') || '';
  const crCC = crRes.headers.get('cache-control') || '';
  const cacheOk = (/no-store/i.test(crCC) || /max-age=0/i.test(crCC)) && (/s-maxage=15/i.test(lfCC) || /no-store/i.test(lfCC) || /max-age=0/i.test(lfCC));
  record(29, 'Edge Cache-Control fresh (0s cricket, <=15s news)', cacheOk, `news="${lfCC}" cricket="${crCC}"`);

  const homeRes = await fetch(`${BASE}/?t=${Date.now()}`, { cache: 'no-store' });
  const homeHtml = await homeRes.text();
  const hasJsAsset = /assets\/index-[^"']+\.js/.test(homeHtml);
  record(30, 'Homepage HTTP 200 & valid JS bundle', homeRes.status === 200 && hasJsAsset, `status=${homeRes.status} hasJs=${hasJsAsset}`);

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n========================================`);
  console.log(`FINAL AUDIT SCORE: ${passed}/30 CHECKS PASSED`);
  console.log(`========================================`);
  process.exit(passed === 30 ? 0 : 1);
}

main();
