// Trilingual Dictionary & Translation API (සිංහල ↔ English ↔ தமிழ்)
// GET /api/dictionary?q=<word>&from=<si|en|ta>&to=<si|en|ta>
// 24-hour Cloudflare Edge Cache (s-maxage=86400), 3500ms timeout per upstream, CPU-safe.

const CACHE_TTL = 86400; // 24 hours
const SUPPORTED_LANGS = new Set(['si', 'en', 'ta']);

async function fetchJsonWithTimeout(url, ms = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SLLiveAlerts/1.0)',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function translateMyMemory(q, from, to) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(`${from}|${to}`)}`;
  const data = await fetchJsonWithTimeout(url, 3500);
  if (!data || data.responseStatus !== 200) return null;

  const main = String(data.responseData?.translatedText || '').trim();
  if (!main || main.toLowerCase() === q.toLowerCase() && from !== to) {
    // Allow fallback check if MyMemory echoed the input unchanged
  }

  const alternatives = [];
  const seen = new Set([main.toLowerCase()]);
  if (Array.isArray(data.matches)) {
    for (const m of data.matches) {
      const t = String(m?.translation || '').trim();
      if (!t || seen.has(t.toLowerCase())) continue;
      if (t.length > 120) continue;
      seen.add(t.toLowerCase());
      alternatives.push(t);
      if (alternatives.length >= 6) break;
    }
  }

  return main ? { translation: main, alternatives, source: 'mymemory' } : null;
}

async function translateGtx(q, from, to) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(q)}`;
  const data = await fetchJsonWithTimeout(url, 3500);
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const text = data[0].map((part) => (Array.isArray(part) ? part[0] || '' : '')).join('').trim();
  return text ? { translation: text, alternatives: [], source: 'gtx' } : null;
}

async function fetchEnglishDefinition(wordRaw) {
  const clean = String(wordRaw || '').trim().toLowerCase();
  if (!clean || /\s/.test(clean) || !/^[a-z-]+$/.test(clean)) return null;

  const data = await fetchJsonWithTimeout(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
    3500
  );
  if (!Array.isArray(data) || !data[0]) return null;

  const entry = data[0];
  const phonetic =
    entry.phonetic ||
    (Array.isArray(entry.phonetics) ? entry.phonetics.find((p) => p?.text)?.text : '') ||
    '';

  const meanings = [];
  for (const m of (entry.meanings || []).slice(0, 4)) {
    const defs = (m.definitions || []).slice(0, 3).map((d) => ({
      definition: d.definition || '',
      example: d.example || '',
    }));
    const synonyms = Array.isArray(m.synonyms) ? m.synonyms.slice(0, 6) : [];
    meanings.push({
      partOfSpeech: m.partOfSpeech || '',
      definitions: defs,
      synonyms,
    });
  }

  return {
    word: entry.word || clean,
    phonetic,
    meanings,
  };
}

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const q = String(reqUrl.searchParams.get('q') || '').trim().slice(0, 140);
  let from = String(reqUrl.searchParams.get('from') || 'en').toLowerCase();
  let to = String(reqUrl.searchParams.get('to') || 'si').toLowerCase();

  const corsHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  };

  if (!q) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Missing query parameter q' }),
      { status: 400, headers: corsHeaders }
    );
  }

  if (!SUPPORTED_LANGS.has(from)) from = 'en';
  if (!SUPPORTED_LANGS.has(to)) to = 'si';

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(
    `https://sl-live-alerts.internal/api/dictionary-v1?q=${encodeURIComponent(q.toLowerCase())}&from=${from}&to=${to}`
  );
  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const h = new Headers(hit.headers);
        h.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: 200, headers: h });
      }
    } catch {}
  }

  // Run translation (MyMemory -> GTX fallback) and English definition (when source is EN) in parallel
  const [mmRes, enDefInitial] = await Promise.all([
    translateMyMemory(q, from, to),
    from === 'en' ? fetchEnglishDefinition(q) : Promise.resolve(null),
  ]);

  let trans = mmRes;
  if (!trans || (from !== to && trans.translation.toLowerCase() === q.toLowerCase())) {
    const gtxRes = await translateGtx(q, from, to);
    if (gtxRes) trans = gtxRes;
  }

  let englishDetails = enDefInitial;
  if (!englishDetails && to === 'en' && trans?.translation) {
    englishDetails = await fetchEnglishDefinition(trans.translation);
  }

  const payload = {
    ok: Boolean(trans?.translation),
    query: q,
    from,
    to,
    translation: trans?.translation || '',
    alternatives: trans?.alternatives || [],
    source: trans?.source || '',
    englishDetails: englishDetails || null,
  };

  const headers = {
    ...corsHeaders,
    'Cache-Control': `public, s-maxage=${CACHE_TTL}, max-age=3600`,
  };
  const body = JSON.stringify(payload);

  if (cache && payload.ok) {
    context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers })));
  }

  return new Response(body, { status: 200, headers });
}
