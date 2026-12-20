// Automated Live Verification Script for https://sl-live-alerts.pages.dev
// Checks all 6 critical endpoints and outputs PASS / FAIL report

const BASE = process.env.SITE_URL || 'https://sl-live-alerts.pages.dev';
const SINHALA_RE = /[\u0D80-\u0DFF]/;

async function main() {
  const results = [];
  const check = (name, ok, detail) => {
    results.push({ name, ok, detail });
    console.log(`${ok ? '✅ PASS' : '❌ FAIL'} | ${name} — ${detail}`);
  };

  // Check 1: /api/live-feed?lang=si
  let feed = null;
  try {
    feed = await fetch(`${BASE}/api/live-feed?lang=si&t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
    const localLen = feed?.news?.local?.length || 0;
    const intlLen = feed?.news?.international?.length || 0;
    const sportsLen = feed?.sports?.articles?.length || 0;
    const intlSi = feed?.news?.international?.[0]?.title?.si || '';
    const sportSi = feed?.sports?.articles?.[0]?.title?.si || '';
    const intlOk = SINHALA_RE.test(intlSi);
    const sportOk = SINHALA_RE.test(sportSi);
    const ok = localLen >= 10 && intlLen >= 5 && sportsLen >= 10 && intlOk && sportOk;
    check(
      'Check 1 (/api/live-feed?lang=si)',
      ok,
      `local=${localLen} intl=${intlLen} sports=${sportsLen} intlSi=${intlOk} sportSi=${sportOk} tr=${JSON.stringify(feed?.translationStatus)}`
    );
    if (!ok) {
      console.log('   intl[0]:', intlSi);
      console.log('   sports[0]:', sportSi);
      console.log('   translationDebug:', JSON.stringify(feed?.translationDebug));
    }
  } catch (e) {
    check('Check 1 (/api/live-feed?lang=si)', false, e.message);
  }

  // Check 2: /api/article (both real Hiru News AND real Ada Derana links from feed)
  try {
    const hiruLink = feed?.news?.local?.find((x) => (x.link || '').includes('hirunews.lk'))?.link;
    const adaLink = feed?.news?.local?.find((x) => (x.link || '').includes('adaderana.lk'))?.link || 'https://sinhala.adaderana.lk/news/256468';
    const [hiruArt, adaArt] = await Promise.all([
      hiruLink ? fetch(`${BASE}/api/article?url=${encodeURIComponent(hiruLink)}&lang=si&t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json()) : null,
      fetch(`${BASE}/api/article?url=${encodeURIComponent(adaLink)}&lang=si&t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json()),
    ]);
    const hiruLen = (hiruArt?.paragraphs || []).join(' ').length;
    const adaLen = (adaArt?.paragraphs || []).join(' ').length;
    const hiruOk = !hiruArt || ((hiruArt.paragraphs?.length || 0) >= 2 && hiruArt.paragraphs[0] !== hiruArt.title);
    const adaOk = (adaArt?.paragraphs?.length || 0) >= 2 && adaLen > 250;
    const ok = hiruOk && adaOk;
    check('Check 2 (/api/article)', ok, `hiru=${hiruArt?.paragraphs?.length || 0}p/${hiruLen}c | adaderana=${adaArt?.paragraphs?.length || 0}p/${adaLen}c`);
  } catch (e) {
    check('Check 2 (/api/article)', false, e.message);
  }

  // Check 3: /api/cricket-live
  try {
    const cr = await fetch(`${BASE}/api/cricket-live?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
    const matches = cr?.matches || [];
    const targetLive = matches.filter((m) => m.state === 'in' && m.target);
    const noTargetTextInScore = targetLive.every((m) => !/target/i.test(m.scoreA || '') && !/target/i.test(m.scoreB || ''));
    const hasNeededSi = targetLive.every((m) => (m.statusText?.si || '').includes('අවශ්‍යයි'));
    const slMatch = matches.find((m) => /sl-w|sri lanka/i.test(`${m.teamA} ${m.teamB}`));
    const flagsOk = !slMatch || (slMatch.isoA === 'lk' || slMatch.isoB === 'lk');
    const ok = matches.length > 0 && noTargetTextInScore && hasNeededSi && flagsOk;
    check(
      'Check 3 (/api/cricket-live)',
      ok,
      `matches=${matches.length} targetLive=${targetLive.length} cleanScore=${noTargetTextInScore} chaseSi=${hasNeededSi} slFlag=${flagsOk}`
    );
    if (!ok && targetLive[0]) {
      console.log('   sample targetLive:', JSON.stringify(targetLive[0]));
    }
  } catch (e) {
    check('Check 3 (/api/cricket-live)', false, e.message);
  }

  // Check 4: /api/water-levels
  try {
    const wl = await fetch(`${BASE}/api/water-levels?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
    const ok = (wl?.reservoirs?.length || 0) > 0 && (wl?.stations?.length || 0) > 0;
    check('Check 4 (/api/water-levels)', ok, `stations=${wl?.stations?.length || 0} reservoirs=${wl?.reservoirs?.length || 0} spilling=${wl?.counts?.spilling || 0}`);
  } catch (e) {
    check('Check 4 (/api/water-levels)', false, e.message);
  }

  // Check 5: /api/rates
  try {
    const rt = await fetch(`${BASE}/api/rates?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
    const usd = Number(rt?.fx?.USD || 0);
    const hasGold = Boolean(rt?.gold);
    const ok = usd > 200 && usd < 500 && hasGold;
    check('Check 5 (/api/rates)', ok, `USD=${usd} hasGold=${hasGold} keys=${Object.keys(rt || {}).join(',')}`);
  } catch (e) {
    check('Check 5 (/api/rates)', false, e.message);
  }

  // Check 6: /api/ai-chat
  try {
    const ai = await fetch(`${BASE}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'අද කාලගුණය කොහොමද?', lang: 'si' }),
    }).then((r) => r.json());
    const reply = ai?.reply || '';
    const ok = reply.length > 20 && SINHALA_RE.test(reply) && !/quota|429/i.test(reply);
    check('Check 6 (/api/ai-chat)', ok, `provider=${ai?.provider || ai?.tier || 'unknown'} replyLen=${reply.length}`);
  } catch (e) {
    check('Check 6 (/api/ai-chat)', false, e.message);
  }

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n=== SUMMARY: ${passed}/${results.length} CHECKS PASSED ===`);
  process.exit(passed === results.length ? 0 : 1);
}

main();
