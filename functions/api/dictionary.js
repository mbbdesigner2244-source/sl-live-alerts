// Trilingual Dictionary & Translation API (සිංහල ↔ English ↔ தமிழ்)
// GET /api/dictionary?q=<word>&from=<si|en|ta>&to=<si|en|ta>
// Multi-tier zero-fail chain: clients5 (Chrome dict) -> MyMemory (extended quota) -> Google GTX -> Gemini/DeepSeek env fallback
// 24-hour Cloudflare Edge Cache (s-maxage=86400), 3500ms timeout per upstream, CPU-safe.

const CACHE_TTL = 86400; // 24 hours
const SUPPORTED_LANGS = new Set(['si', 'en', 'ta']);
const LANG_NAMES = { si: 'Sinhala', en: 'English', ta: 'Tamil' };
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

async function fetchJsonWithTimeout(url, options = {}, ms = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'application/json, text/plain, */*',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: await res.json() };
  } catch (e) {
    return { ok: false, status: 0, error: e?.message || 'err', data: null };
  } finally {
    clearTimeout(timer);
  }
}

// Tier 1: Google Translate Chrome dictionary endpoint (returns crisp si/en/ta)
async function translateClients5(q, from, to) {
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&q=${encodeURIComponent(q)}`;
  const { ok, data } = await fetchJsonWithTimeout(url, {}, 3500);
  if (!ok || !data) return null;

  let text = '';
  if (Array.isArray(data)) {
    if (typeof data[0] === 'string') text = data[0];
    else if (Array.isArray(data[0]) && typeof data[0][0] === 'string') text = data[0][0];
  }
  text = String(text || '').trim();
  return text ? { translation: text, alternatives: [], source: 'clients5' } : null;
}

// Tier 2: MyMemory API (with contact email for 10x free quota, rejects masked "******" garbage)
async function translateMyMemory(q, from, to) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(`${from}|${to}`)}&de=sllivealerts@gmail.com`;
  const { ok, status, data } = await fetchJsonWithTimeout(url, {}, 3500);
  if (!ok || !data || data.responseStatus !== 200) return { _err: `mm:${status}` };

  const isBad = (s) => !s || /^\*+$/.test(s) || /^MYMEMORY WARNING/i.test(s);
  const rawMain = String(data.responseData?.translatedText || '').trim();
  const main = isBad(rawMain) ? '' : rawMain;

  const alternatives = [];
  const seen = new Set(main ? [main.toLowerCase()] : []);
  if (Array.isArray(data.matches)) {
    for (const m of data.matches) {
      const t = String(m?.translation || '').trim();
      if (isBad(t) || seen.has(t.toLowerCase()) || t.length > 120) continue;
      seen.add(t.toLowerCase());
      alternatives.push(t);
      if (alternatives.length >= 6) break;
    }
  }
  const best = main || alternatives.shift() || '';
  return best ? { translation: best, alternatives, source: 'mymemory' } : { _err: 'mm:empty' };
}

// Tier 3: Google Translate GTX endpoint
async function translateGtx(q, from, to) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(q)}`;
  const { ok, data } = await fetchJsonWithTimeout(url, {}, 3500);
  if (!ok || !Array.isArray(data) || !Array.isArray(data[0])) return null;
  const text = data[0].map((part) => (Array.isArray(part) ? part[0] || '' : '')).join('').trim();
  return text ? { translation: text, alternatives: [], source: 'gtx' } : null;
}

// Tier 4: Optional AI fallback using already-configured CF env keys
async function translateWithAI(q, from, to, env) {
  const prompt = `Translate "${q}" from ${LANG_NAMES[from]} to natural Sri Lankan ${LANG_NAMES[to]}. Return ONLY valid JSON: {"translation":"...","alternatives":["...","..."]}.`;

  if (env?.DEEPSEEK_API_KEY) {
    const { ok, data } = await fetchJsonWithTimeout(
      'https://api.deepseek.com/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          response_format: { type: 'json_object' },
        }),
      },
      4500
    );
    if (ok && data?.choices?.[0]?.message?.content) {
      try {
        const parsed = JSON.parse(data.choices[0].message.content);
        if (parsed?.translation) {
          return {
            translation: String(parsed.translation).trim(),
            alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 4) : [],
            source: 'deepseek',
          };
        }
      } catch {}
    }
  }

  if (env?.GEMINI_API_KEY) {
    const { ok, data } = await fetchJsonWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
      },
      4500
    );
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (ok && raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.translation) {
          return {
            translation: String(parsed.translation).trim(),
            alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 4) : [],
            source: 'gemini',
          };
        }
      } catch {}
    }
  }

  return null;
}

async function fetchEnglishDefinition(wordRaw) {
  const clean = String(wordRaw || '').trim().toLowerCase();
  if (!clean || /\s/.test(clean) || !/^[a-z-]+$/.test(clean)) return null;

  const { ok, data } = await fetchJsonWithTimeout(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
    {},
    3500
  );
  if (!ok || !Array.isArray(data) || !data[0]) return null;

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
    `https://sl-live-alerts.internal/api/dictionary-v2?q=${encodeURIComponent(q.toLowerCase())}&from=${from}&to=${to}`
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

  // Run English definition + translation chain in parallel
  const enDefPromise = from === 'en' ? fetchEnglishDefinition(q) : Promise.resolve(null);
  const diag = [];
  const transPromise = (async () => {
    const gtx = await translateGtx(q, from, to);
    if (gtx && (from === to || gtx.translation.toLowerCase() !== q.toLowerCase())) return gtx;
    diag.push(gtx ? 'gtx:same' : 'gtx:null');

    const c5 = await translateClients5(q, from, to);
    if (c5 && (from === to || c5.translation.toLowerCase() !== q.toLowerCase())) return c5;
    diag.push(c5 ? 'c5:same' : 'c5:null');

    const mm = await translateMyMemory(q, from, to);
    if (mm && !mm._err && (from === to || mm.translation.toLowerCase() !== q.toLowerCase())) return mm;
    diag.push(mm?._err || (mm ? 'mm:same' : 'mm:null'));

    const ai = await translateWithAI(q, from, to, context.env);
    if (ai) return ai;
    diag.push('ai:null');

    return null;
  })();

  const [enDefInitial, trans] = await Promise.all([enDefPromise, transPromise]);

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
    ...(trans?.translation ? {} : { diag }),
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
