// ZERO-CHEAT LIVE PRODUCTION VERIFICATION SCRIPT (NO fs.readFileSync / NO file-grep!)
// Directly hits https://sl-live-alerts.pages.dev and PRINTS actual live headlines, cricket chase text,
// water levels, article paragraphs, rates, AI response & repeat-stress results.

const BASE = process.env.SITE_URL || 'https://sl-live-alerts.pages.dev';
const SI_RE = /[\u0D80-\u0DFF]/;

function toSLTime(iso) {
  if (!iso) return 'Date Only';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
}

async function main() {
  let failed = 0;
  const assert = (label, ok, extra = '') => {
    if (!ok) failed++;
    console.log(`${ok ? '✅ PASS' : '❌ FAIL'} | ${label}${extra ? ` — ${extra}` : ''}`);
  };

  console.log(`\n=============================================================`);
  console.log(`ZERO-CHEAT LIVE VERIFICATION: ${BASE}`);
  console.log(`=============================================================\n`);

  // 1. LIVE TOP 10 SINHALA LOCAL NEWS
  const now = Date.now();
  const lf = await fetch(`${BASE}/api/live-feed?lang=si&t=${now}`, { cache: 'no-store' }).then((r) => r.json());
  const local = lf?.news?.local || [];
  console.log(`--- 1. LIVE TOP 10 SINHALA LOCAL NEWS (feedStatus: ${JSON.stringify(lf?.feedStatus)}) ---`);
  let futureCount = 0;
  local.slice(0, 10).forEach((x, i) => {
    const ms = x.timestamp ? Date.parse(x.timestamp) : null;
    const ageMin = ms != null ? Math.round((now - ms) / 60000) : null;
    if (ageMin != null && ageMin < -2) futureCount++;
    console.log(`${String(i + 1).padStart(2, '0')}. [${x.source}] | ${toSLTime(x.timestamp)} | ${ageMin != null ? `${ageMin}m ago` : x.dateLabel || 'today'} | ${x.title?.si}`);
  });
  const newestAgeMin = local[0]?.timestamp ? Math.round((now - Date.parse(local[0].timestamp)) / 60000) : 999;
  assert('Zero future timestamps (> +2m)', futureCount === 0, `future=${futureCount}`);
  assert('Newest local news within last 3 hours', newestAgeMin <= 180, `newestAge=${newestAgeMin}m`);

  // 2. LIVE CRICKET CARDS EXACT OUTPUT
  const cr = await fetch(`${BASE}/api/cricket-live?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
  const matches = cr?.matches || [];
  console.log(`\n--- 2. LIVE CRICKET CARDS (source: ${cr?.source}, count: ${matches.length}) ---`);
  matches.slice(0, 6).forEach((m, i) => {
    console.log(`${i + 1}. [${m.state.toUpperCase()}] ${m.teamA} (${m.isoA || 'none'}) ${m.scoreA}  vs  ${m.teamB} (${m.isoB || 'none'}) ${m.scoreB}`);
    console.log(`   Bottom Strip: ${m.chaseSummary?.si || m.status}`);
  });
  const targetLive = matches.filter((m) => m.state === 'in' && m.target);
  const chaseOk = targetLive.every((m) => (m.chaseSummary?.si || '').includes('අවශ්‍යයි') && !/target/i.test(`${m.scoreA} ${m.scoreB}`));
  assert('All live target matches show Sinhala chase text (never plain Live)', chaseOk, `targetLive=${targetLive.length}`);

  // 3. LIVE WATER LEVELS EXACT OUTPUT
  const wl = await fetch(`${BASE}/api/water-levels?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
  console.log(`\n--- 3. LIVE WATER LEVELS (updatedAt: ${toSLTime(wl?.generatedAt)}, spilling: ${wl?.counts?.spilling}) ---`);
  console.log('Top 3 Spilling Reservoirs:');
  (wl?.spillingReservoirs || []).slice(0, 3).forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.name} (${r.district}) — ${r.storagePercent ?? '?'}% | ${r.flow?.cusecs ?? 0} cusecs | ${r.readingDay || 'live'}`);
  });
  console.log('Top 3 River Gauges:');
  (wl?.stations || []).slice(0, 3).forEach((s, i) => {
    console.log(`  ${i + 1}. ${s.river} (${s.station}) — ${s.level} ${s.unit || 'ft'} [${s.status}] | observedAt: ${toSLTime(s.observedAt)}`);
  });
  assert('Live waterlevels.lk reservoirs & stations present', (wl?.reservoirs?.length || 0) > 50 && (wl?.stations?.length || 0) > 10, `res=${wl?.reservoirs?.length} st=${wl?.stations?.length}`);

  // 4. LIVE ARTICLE BODY PROOF (local #1 + intl #1)
  console.log(`\n--- 4. LIVE ARTICLE BODY PROOF ---`);
  const local1Link = local[0]?.link;
  const intl1Link = lf?.news?.international?.[0]?.link;
  const [aLocal, aIntl] = await Promise.all([
    fetch(`${BASE}/api/article?url=${encodeURIComponent(local1Link)}&lang=si&t=${Date.now()}`).then((r) => r.json()),
    fetch(`${BASE}/api/article?url=${encodeURIComponent(intl1Link)}&lang=si&t=${Date.now()}`).then((r) => r.json()),
  ]);
  console.log(`LOCAL #1 (${local[0]?.source}) — ${aLocal?.paragraphs?.length || 0} paragraphs:`);
  (aLocal?.paragraphs || []).slice(0, 2).forEach((p, i) => console.log(`  P${i + 1}: ${p.slice(0, 140)}...`));
  console.log(`INTL #1 (${lf?.news?.international?.[0]?.source}) — ${aIntl?.paragraphs?.length || 0} paragraphs:`);
  (aIntl?.paragraphs || []).slice(0, 2).forEach((p, i) => console.log(`  P${i + 1}: ${p.slice(0, 140)}...`));
  assert('Local #1 full article extracted', (aLocal?.paragraphs?.length || 0) >= 2);
  assert('Intl #1 full article translated to Sinhala', (aIntl?.paragraphs || []).slice(0, 2).every((p) => SI_RE.test(p)));

  // 5. LIVE RATES + AI CHAT PROOF
  console.log(`\n--- 5. LIVE RATES & AI CHAT ---`);
  const [rt, ai] = await Promise.all([
    fetch(`${BASE}/api/rates?t=${Date.now()}`).then((r) => r.json()),
    fetch(`${BASE}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'අද කාලගුණය සහ ජල මට්ටම් කොහොමද?', lang: 'si' }),
    }).then((r) => r.json()),
  ]);
  console.log(`USD: Rs. ${rt?.fx?.USD} | 24K Gold (8g): ${rt?.gold?.k24_8g} | Petrol 92: ${rt?.fuel?.find((x) => x.id === 'p92')?.price} | Litro 12.5kg: ${rt?.gas?.find((x) => x.id === 'litro12')?.price}`);
  console.log(`AI (${ai?.provider}): ${(ai?.reply || '').replace(/\s+/g, ' ').slice(0, 150)}...`);
  assert('Rates & AI Chat valid', Number(rt?.fx?.USD) > 250 && SI_RE.test(ai?.reply || ''));

  // 6. REPEAT-STRESS CHECK (5 requests each endpoint)
  console.log(`\n--- 6. REPEAT-STRESS CHECK (5x each endpoint) ---`);
  let stressErrs = 0;
  for (const ep of ['/api/live-feed?lang=si', '/api/cricket-live', '/api/water-levels']) {
    const statuses = await Promise.all(
      [1, 2, 3, 4, 5].map((i) => fetch(`${BASE}${ep}${ep.includes('?') ? '&' : '?'}s=${Date.now()}-${i}`).then((r) => r.status).catch(() => 0))
    );
    const bad = statuses.filter((s) => s !== 200).length;
    stressErrs += bad;
    console.log(`  ${ep} → [${statuses.join(', ')}]`);
  }
  assert('Zero 500/429 errors across 15 stress requests', stressErrs === 0, `errors=${stressErrs}`);

  console.log(`\n=============================================================`);
  console.log(`RESULT: ${failed === 0 ? 'ALL REAL LIVE CHECKS PASSED ✅' : `${failed} CHECK(S) FAILED ❌`}`);
  console.log(`=============================================================`);
  process.exit(failed === 0 ? 0 : 1);
}

main();
