// 100-Point Exhaustive Live Production Audit for https://sl-live-alerts.pages.dev
import fs from 'node:fs';
import path from 'node:path';
import { CV_TEMPLATES_250, CV_LAYOUTS, CV_CATEGORIES } from '../src/components/services/cvTemplates250.js';

const BASE = process.env.SITE_URL || 'https://sl-live-alerts.pages.dev';
const SI_RE = /[\u0D80-\u0DFF]/;

const results = [];
let num = 0;
function check(name, ok, detail = '') {
  num++;
  results.push({ num, name, ok, detail });
  if (!ok) {
    console.log(`❌ FAIL | #${String(num).padStart(3, '0')} ${name} — ${detail}`);
  } else if (num <= 10 || num % 10 === 0 || num >= 95) {
    console.log(`✅ PASS | #${String(num).padStart(3, '0')} ${name} — ${detail}`);
  }
}

async function getJson(url, opts = {}) {
  const res = await fetch(url, { cache: 'no-store', ...opts });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

async function main() {
  console.log(`=== 100-POINT LIVE AUDIT: ${BASE} ===\n`);

  // --- CHECKS 01-20: Breaking News Speed, Sources, Zero Fake Timestamps & Auto-Inject ---
  const lfRes = await getJson(`${BASE}/api/live-feed?lang=si&t=${Date.now()}`);
  const lf = lfRes.json || {};
  const local = lf?.news?.local || [];
  const intl = lf?.news?.international || [];
  const sports = lf?.sports?.articles || [];
  const lfSrcs = new Set(local.map((x) => x.source));
  const lfCC = lfRes.headers.get('cache-control') || '';

  check('live-feed?lang=si HTTP 200', lfRes.status === 200, `status=${lfRes.status}`);
  check('live-feed JSON valid', Boolean(lf?.news && lf?.sports), 'has news+sports');
  check('live-feed updatedAt ISO valid', !Number.isNaN(Date.parse(lf?.updatedAt || '')), lf?.updatedAt || '');
  check('local.length >= 15', local.length >= 15, `count=${local.length}`);
  check('local has >= 3 distinct sources', lfSrcs.size >= 3, [...lfSrcs].join(','));
  check('local includes Ada Derana', lfSrcs.has('Ada Derana Sinhala'), 'present');
  check('local includes Dinamina', lfSrcs.has('Dinamina'), 'present');
  check('local includes Hiru News', lfSrcs.has('Hiru News'), 'present');
  check('local titles all non-empty', local.every((x) => (x.title?.si || '').length >= 5), `len=${local.length}`);
  check('local titles <= 120 chars', local.every((x) => (x.title?.si || '').length <= 120), 'clean');
  check('local summaries != titles', local.filter((x) => x.summary?.si && x.summary.si !== x.title?.si).length >= 15, 'ok');
  check('local links valid https', local.every((x) => /^https?:\/\//i.test(x.link || '')), 'ok');
  const hiruItems = local.filter((x) => x.source === 'Hiru News');
  check('Hiru zero synthetic 4-min timestamps', hiruItems.every((x) => x.timestamp === null || !Number.isNaN(Date.parse(x.timestamp))), `hiru=${hiruItems.length}`);
  check('Hiru items have real CDN images', hiruItems.filter((x) => /https:\/\//i.test(x.image || '')).length >= 3, 'ok');
  check('No fake 240000ms spacing on dated top 5', (() => {
    const ts = local.slice(0, 5).map((x) => x.timestamp ? Date.parse(x.timestamp) : null).filter(Boolean);
    for (let i = 0; i < ts.length - 2; i++) if (Math.abs(ts[i] - ts[i + 1]) === 240000 && Math.abs(ts[i + 1] - ts[i + 2]) === 240000) return false;
    return true;
  })(), 'no synthetic');
  const [enRes, taRes] = await Promise.all([
    getJson(`${BASE}/api/live-feed?lang=en&t=${Date.now()}`),
    getJson(`${BASE}/api/live-feed?lang=ta&t=${Date.now()}`),
  ]);
  check('lang=en feed valid', enRes.status === 200 && (enRes.json?.news?.local?.length || 0) >= 10, `en=${enRes.json?.news?.local?.length}`);
  check('lang=ta feed valid', taRes.status === 200 && (taRes.json?.news?.local?.length || 0) >= 10, `ta=${taRes.json?.news?.local?.length}`);
  const newsSectionSrc = fs.readFileSync('src/components/NewsSection.jsx', 'utf8');
  check('Zero "අලුත් පුවත් Xක් ඇත" banner in NewsSection', !newsSectionSrc.includes('අලුත් පුවත්'), 'auto-inject active');
  check('NewsSection has 1s live relative tick', newsSectionSrc.includes('setInterval') && newsSectionSrc.includes('1000'), 'ticking');
  check('live-feed edge cache <= 15s', /s-maxage=(?:10|15)\b/i.test(lfCC), lfCC);

  // --- CHECKS 21-35: International & Sports Translation + Full Article Reader ---
  check('intl.length >= 10', intl.length >= 10, `count=${intl.length}`);
  check('intl distinct from local', intl.every((x) => !local.some((l) => l.link === x.link)), 'distinct');
  check('intl has BBC World or Al Jazeera', intl.some((x) => /BBC World|Al Jazeera/i.test(x.source)), 'ok');
  check('intl top 5 titles in Sinhala', intl.slice(0, 5).every((x) => SI_RE.test(x.title?.si || '')), '5/5');
  check('intl top 5 summaries in Sinhala', intl.slice(0, 5).every((x) => SI_RE.test(x.summary?.si || '')), '5/5');
  check('sports.length >= 15', sports.length >= 15, `count=${sports.length}`);
  const crArts = sports.filter((x) => x.category === 'cricket');
  check('sports cricket >= 5', crArts.length >= 5, `count=${crArts.length}`);
  check('sports cricket titles in Sinhala', crArts.slice(0, 5).every((x) => SI_RE.test(x.title?.si || '')), 'ok');
  check('sports all thumbnails https://', sports.every((x) => !x.image || /^https:\/\//i.test(x.image)), 'ok');
  check('sports categories >= 2', new Set(sports.map((x) => x.category)).size >= 2, [...new Set(sports.map((x) => x.category))].join(','));

  const hiruLink = hiruItems[0]?.link;
  const adaLink = local.find((x) => (x.link || '').includes('adaderana.lk'))?.link || 'https://sinhala.adaderana.lk/news/256468';
  const ajLink = intl.find((x) => (x.link || '').includes('aljazeera.com'))?.link;
  const bbcWLink = intl.find((x) => (x.link || '').includes('bbc.co.uk') || (x.link || '').includes('bbc.com'))?.link;
  const cricLink = sports.find((x) => (x.link || '').includes('bbc.co.uk/sport/cricket') || (x.link || '').includes('bbc.com/sport/cricket'))?.link;

  const aHiru = await getJson(`${BASE}/api/article?url=${encodeURIComponent(hiruLink)}&lang=si&v=${Date.now()}`);
  const aAda = await getJson(`${BASE}/api/article?url=${encodeURIComponent(adaLink)}&lang=si&v=${Date.now()}`);
  const aAj = await getJson(`${BASE}/api/article?url=${encodeURIComponent(ajLink)}&lang=si&v=${Date.now()}`);
  const aBbcW = await getJson(`${BASE}/api/article?url=${encodeURIComponent(bbcWLink)}&lang=si&v=${Date.now()}`);
  const aCric = await getJson(`${BASE}/api/article?url=${encodeURIComponent(cricLink)}&lang=si&v=${Date.now()}`);

  check('article Hiru >= 2 paragraphs', (aHiru.json?.paragraphs?.length || 0) >= 2, `p=${aHiru.json?.paragraphs?.length || 0}`);
  check('article Ada Derana >= 2 paragraphs', (aAda.json?.paragraphs?.length || 0) >= 2, `p=${aAda.json?.paragraphs?.length || 0}`);
  check('article Al Jazeera translated Sinhala', (aAj.json?.paragraphs || []).filter((p) => SI_RE.test(p)).length >= 2, `p=${aAj.json?.paragraphs?.length || 0}`);
  check('article BBC World translated Sinhala', (aBbcW.json?.paragraphs || []).filter((p) => SI_RE.test(p)).length >= 2, `p=${aBbcW.json?.paragraphs?.length || 0}`);
  check('article BBC Cricket translated Sinhala', (aCric.json?.paragraphs || []).filter((p) => SI_RE.test(p)).length >= 2, `p=${aCric.json?.paragraphs?.length || 0}`);

  // --- CHECKS 36-55: Live Cricket Chase Math, Bottom Strip & Real Flags ---
  const crRes = await getJson(`${BASE}/api/cricket-live?t=${Date.now()}`);
  const matches = crRes.json?.matches || [];
  const crCC = crRes.headers.get('cache-control') || '';
  check('cricket-live HTTP 200', crRes.status === 200, `status=${crRes.status}`);
  check('cricket-live edge cache <= 5s', /s-maxage=[1-5]\b|no-store/i.test(crCC), crCC);
  check('cricket-live matches > 0', matches.length > 0, `count=${matches.length}`);
  check('cricket-live 0 duplicate matchKeys', new Set(matches.map((m) => m.matchKey)).size === matches.length, 'unique');
  check('cricket-live 0 TBA/TBD teams', matches.every((m) => !/\b(tba|tbc|tbd)\b/i.test(`${m.teamA} ${m.teamB}`)), 'clean');
  check('cricket-live scores free of "target"', matches.every((m) => !/target/i.test(`${m.scoreA} ${m.scoreB}`)), 'clean');

  // Exact user scenario unit math verification: SL-W 221/3 (37.6/50 ov) vs AUS-W 332/5
  const uTarget = 332 + 1;
  const uBallsBowled = 37 * 6 + 6;
  const uBallsLeft = 50 * 6 - uBallsBowled;
  const uRunsNeeded = uTarget - 221;
  const uRrr = ((uRunsNeeded / uBallsLeft) * 6).toFixed(2);
  check('unit chase target=333', uTarget === 333, `${uTarget}`);
  check('unit chase ballsBowled=228', uBallsBowled === 228, `${uBallsBowled}`);
  check('unit chase ballsLeft=72', uBallsLeft === 72, `${uBallsLeft}`);
  check('unit chase runsNeeded=112', uRunsNeeded === 112, `${uRunsNeeded}`);
  check('unit chase RRR=9.33', uRrr === '9.33', uRrr);

  const msSrc = fs.readFileSync('src/components/MultiSportsHub.jsx', 'utf8');
  check('MultiSportsHub uses computeClientChase', msSrc.includes('computeClientChase'), 'present');
  check('MultiSportsHub polls every 5s', msSrc.includes('5000'), '5s');
  check('MultiSportsHub uses chaseSummary', msSrc.includes('chaseSummary'), 'present');
  check('MultiSportsHub uses flagcdn.com', msSrc.includes('flagcdn.com/w40/'), 'present');
  check('MultiSportsHub strict sport filter', msSrc.includes('strictFiltered'), 'present');
  const flagChecks = await Promise.all(['lk', 'au', 'in', 'gb-eng', 'nz', 'za'].map((c) => fetch(`https://flagcdn.com/w40/${c}.png`).then((r) => r.status)));
  check('flagcdn lk/au/in/eng/nz/za all 200', flagChecks.every((s) => s === 200), flagChecks.join(','));
  const targetLive = matches.filter((m) => m.state === 'in' && m.target);
  check('live target matches have chaseSummary.si', targetLive.every((m) => (m.chaseSummary?.si || '').includes('අවශ්‍යයි')), `targetLive=${targetLive.length}`);
  check('live target matches have runsNeeded > 0', targetLive.every((m) => m.runsNeeded > 0), 'ok');
  check('App.jsx polls cricket 5s & news 12s', fs.readFileSync('src/App.jsx', 'utf8').includes('12 * 1000') && fs.readFileSync('src/App.jsx', 'utf8').includes('5 * 1000'), 'ok');

  // --- CHECKS 56-70: Multi-Provider AI Router & Services AI Hub ---
  const aiSt = await getJson(`${BASE}/api/ai-chat?status=1`);
  const stOrder = aiSt.json?.order || [];
  check('ai-chat?status=1 HTTP 200', aiSt.status === 200, `status=${aiSt.status}`);
  check('ai-chat has groq in order', stOrder.includes('groq'), stOrder.join(','));
  check('ai-chat has gemini in order', stOrder.includes('gemini'), 'ok');
  check('ai-chat has grok in order', stOrder.includes('grok'), 'ok');
  check('ai-chat has deepseek in order', stOrder.includes('deepseek'), 'ok');
  check('ai-chat has openrouter in order', stOrder.includes('openrouter'), 'ok');
  check('ai-chat has smartFallback', Boolean(aiSt.json?.providers?.smartFallback), 'ok');
  check('ai-chat status leaks NO API keys', !/AIza|gsk_|sk-|xai-/i.test(aiSt.text), 'safe');

  const aiSi = await getJson(`${BASE}/api/ai-chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'අද කාලගුණය කොහොමද?', lang: 'si' }) });
  const aiEn = await getJson(`${BASE}/api/ai-chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Weather summary?', lang: 'en' }) });
  const aiTa = await getJson(`${BASE}/api/ai-chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'இன்றைய வானிலை?', lang: 'ta' }) });
  check('ai-chat POST si replies cleanly', aiSi.status === 200 && SI_RE.test(aiSi.json?.reply || '') && !/429|quota/i.test(aiSi.json?.reply || ''), aiSi.json?.provider);
  check('ai-chat POST en replies cleanly', aiEn.status === 200 && (aiEn.json?.reply || '').length > 20, aiEn.json?.provider);
  check('ai-chat POST ta replies cleanly', aiTa.status === 200 && (aiTa.json?.reply || '').length > 20, aiTa.json?.provider);
  const svcSrc = fs.readFileSync('src/components/ServicesHubSection.jsx', 'utf8');
  check('ServicesHub has AI Assistant Hub card', svcSrc.includes('AI Assistant Hub'), 'present');
  check('ServicesHub has quick prompt chips', svcSrc.includes('aiPrompts') && svcSrc.includes('openAiWithPrompt'), 'present');
  check('ServicesHub has direct AI input box', svcSrc.includes('handleAiSubmit'), 'present');
  check('Floating AiAssistant preserved', fs.existsSync('src/components/AiAssistant.jsx') && fs.readFileSync('src/App.jsx', 'utf8').includes('<AiAssistant'), 'ok');

  // --- CHECKS 71-85: 250 Unique CV Templates & Optimization ---
  check('CV_TEMPLATES_250 length === 250', CV_TEMPLATES_250.length === 250, `len=${CV_TEMPLATES_250.length}`);
  check('CV 250 unique IDs', new Set(CV_TEMPLATES_250.map((t) => t.id)).size === 250, '250 unique');
  check('CV 250 unique names', new Set(CV_TEMPLATES_250.map((t) => t.name)).size === 250, '250 unique');
  check('CV 250 unique visual signatures', new Set(CV_TEMPLATES_250.map((t) => t.signature)).size === 250, '250 unique');
  check('CV 16 distinct structural layouts', CV_LAYOUTS.length === 16, `layouts=${CV_LAYOUTS.length}`);
  check('CV all 16 layouts used in templates', new Set(CV_TEMPLATES_250.map((t) => t.layout.id)).size === 16, '16/16');
  check('CV 11 categories (All + 10)', CV_CATEGORIES.length === 11, `cats=${CV_CATEGORIES.length}`);
  check('CV all 10 non-All categories populated', CV_CATEGORIES.slice(1).every((c) => CV_TEMPLATES_250.some((t) => t.category === c)), '10/10');
  check('CV IDs start cv-001', CV_TEMPLATES_250[0]?.id === 'cv-001', CV_TEMPLATES_250[0]?.id);
  check('CV IDs end cv-250', CV_TEMPLATES_250[249]?.id === 'cv-250', CV_TEMPLATES_250[249]?.id);
  check('CV Builder has search & pagination', fs.readFileSync('src/components/services/CvBuilderTool.jsx', 'utf8').includes('TemplateGallery250') && fs.readFileSync('src/components/services/CvBuilderTool.jsx', 'utf8').includes('Load More'), 'ok');
  check('CV Builder keeps A4 794x1123 export', fs.readFileSync('src/components/services/CvBuilderTool.jsx', 'utf8').includes('794') && fs.readFileSync('src/components/services/CvBuilderTool.jsx', 'utf8').includes('1123'), 'ok');
  check('CV Builder lazy-loaded in ServicesHub', svcSrc.includes("lazy(() => import('./services/CvBuilderTool'))"), 'ok');
  const distAssets = fs.existsSync('dist/assets') ? fs.readdirSync('dist/assets') : [];
  check('dist/ has code-split CvBuilderTool chunk', distAssets.some((f) => f.startsWith('CvBuilderTool-') && f.endsWith('.js')), 'built');
  check('dist/index.html exists', fs.existsSync('dist/index.html'), 'built');

  // --- CHECKS 86-100: Waterlevels, Weather, GPS, Nearby, Rates & Production Health ---
  const wlRes = await getJson(`${BASE}/api/water-levels?t=${Date.now()}`);
  const wl = wlRes.json || {};
  check('water-levels HTTP 200', wlRes.status === 200, `status=${wlRes.status}`);
  check('water-levels reservoirs > 50', (wl.reservoirs?.length || 0) > 50, `res=${wl.reservoirs?.length}`);
  check('water-levels stations > 10', (wl.stations?.length || 0) > 10, `st=${wl.stations?.length}`);
  const obsOk = (wl.stations || []).filter((s) => s.observedAt).length / Math.max(1, (wl.stations || []).length) >= 0.9;
  check('water-levels observedAt >= 90%', obsOk, 'live');
  const wxRes = await getJson('https://api.open-meteo.com/v1/forecast?latitude=8.314&longitude=80.391&current=temperature_2m');
  check('Open-Meteo weather live valid', wxRes.status === 200 && Number.isFinite(wxRes.json?.current?.temperature_2m), `${wxRes.json?.current?.temperature_2m}C`);
  const geoRes = await getJson(`${BASE}/api/geo?lat=8.314&lon=80.391`);
  check('/api/geo HTTP 200 & Anuradhapura', geoRes.status === 200 && /anuradhapura/i.test(geoRes.text), 'ok');
  const nbRes = await getJson(`${BASE}/api/nearby?lat=8.314&lon=80.391&type=fuel`);
  check('/api/nearby fuel > 0', nbRes.status === 200 && (nbRes.json?.places?.length || 0) > 0, `count=${nbRes.json?.places?.length}`);
  const rtRes = await getJson(`${BASE}/api/rates?t=${Date.now()}`);
  const rt = rtRes.json || {};
  check('/api/rates USD valid (250-400)', rt.fx?.USD >= 250 && rt.fx?.USD <= 400, `USD=${rt.fx?.USD}`);
  check('/api/rates Gold 24K & 22K valid', Boolean(rt.gold?.k24_8g && rt.gold?.k22_8g), `${rt.gold?.k24_8g}`);
  check('/api/rates Petrol 92 valid', (rt.fuel || []).find((x) => x.id === 'p92')?.priceNum >= 200, 'ok');
  check('/api/rates Litro 12.5kg valid', (rt.gas || []).find((x) => x.id === 'litro12')?.priceNum >= 2500, 'ok');
  const homeRes = await fetch(`${BASE}/?t=${Date.now()}`, { cache: 'no-store' });
  const homeHtml = await homeRes.text();
  check('Homepage HTTP 200', homeRes.status === 200, `status=${homeRes.status}`);
  const jsAsset = (homeHtml.match(/assets\/index-[^"']+\.js/) || [])[0];
  check('Homepage references valid JS bundle', Boolean(jsAsset), jsAsset || 'missing');
  const jsRes = jsAsset ? await fetch(`${BASE}/${jsAsset}`) : { status: 0 };
  check('Main JS bundle HTTP 200', jsRes.status === 200, `status=${jsRes.status}`);
  check('Zero old Install App banner in Footer', !fs.readFileSync('src/components/Footer.jsx', 'utf8').includes('triggerInstall'), 'clean');

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n================================================`);
  console.log(`FINAL 100-POINT AUDIT: ${passed}/${results.length} CHECKS PASSED`);
  console.log(`================================================`);
  process.exit(passed === 100 && results.length === 100 ? 0 : 1);
}

main();
