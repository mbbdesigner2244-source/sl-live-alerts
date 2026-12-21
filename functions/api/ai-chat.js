// Cloudflare Pages Function: /api/ai-chat
// Upgraded High-Concurrency AI Assistant Router:
// 1. Cloudflare Edge Cache (10-min TTL) for standalone normalized queries
// 2. Live App Data Injection (top 10 headlines/alerts/weather with Sri Lanka date/time)
// 3. Gemini Multi-Key Rotation (env.GEMINI_API_KEYS / GEMINI_API_KEY) + Live Google Search Grounding
// 4. Automatic Failover: Gemini -> Groq (llama-3.3-70b-versatile / openai/gpt-oss-120b) -> Grok -> DeepSeek -> OpenRouter -> Cloudflare Workers AI (env.AI) -> Smart Fallback
// 5. Smart System Prompt + Strict Admin/Owner Personal Question Guardrail

const EDGE_CACHE_TTL = 600; // 10 minutes
const ADMIN_REDIRECT_SI = 'මට App එකේ Admin ගැන පෞද්ගලික ප්‍රශ්නවලට පිළිතුරු දිය නොහැක. වෙනත් ඕනෑම තොරතුරක් ගැන අසන්න!';
const ADMIN_REDIRECT_TA = 'செயலியின் நிர்வாகி (Admin) பற்றிய தனிப்பட்ட கேள்விகளுக்கு என்னால் பதிலளிக்க முடியாது. வேறு எந்தத் தகவலைப் பற்றியும் கேளுங்கள்!';
const ADMIN_REDIRECT_EN = 'I cannot answer personal questions about the app Admin or developer. Feel free to ask me about any other topic!';

const ADMIN_GUARD_RE = /\b(admin|owner|developer|creator|maker|founder)\b|(අඩ්මින්|ඇඩ්මින්|නිර්මාතෘ|හිමිකරු|ඩිවෙලොපර්|හැදුවේ කවුද|කවුද හැදුවේ|කවුද අයිති|අයිතිකරු)/i;
const NEWS_WEATHER_RE = /(පුවත්|නිවුස්|news|headline|alert|අවදානම්|අනතුරු ඇඟවීම්|වෙදර්|කාලගුණ|weather|rain|වැස්ස|වර්ෂා|ජල මට්ටම|ගංවතුර|flood|water level|ada puwath|puwath|ada news|செய்தி|வானிலை|எச்சரிக்கை)/i;

function getSriLankaDateTime() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date()) + ' (Sri Lanka Time, IST +05:30)';
  } catch {
    return new Date().toISOString();
  }
}

function getGeminiKeys(env) {
  const multi = String(env?.GEMINI_API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  const single = String(env?.GEMINI_API_KEY || '').trim();
  if (single && !multi.includes(single)) multi.push(single);

  // Shuffle keys for random rotation across concurrent requests
  for (let i = multi.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [multi[i], multi[j]] = [multi[j], multi[i]];
  }
  return multi;
}

function getAdminRedirect(lang) {
  if (lang === 'ta') return ADMIN_REDIRECT_TA;
  if (lang === 'en') return ADMIN_REDIRECT_EN;
  return ADMIN_REDIRECT_SI;
}

async function fetchWaterSummaryText() {
  try {
    const res = await fetch('https://waterlevels.lk/llms.txt', {
      headers: { 'User-Agent': 'SLLiveAlerts/2.0' },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) return (await res.text()).slice(0, 1800);
  } catch {}
  return '';
}

async function fetchTopAppNewsText(origin, lang) {
  try {
    const safeLang = ['si', 'en', 'ta'].includes(lang) ? lang : 'si';
    const res = await fetch(`${origin}/api/live-feed?lang=${safeLang}`, {
      headers: { 'User-Agent': 'SLLiveAlerts-Internal/2.0' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return '';
    const data = await res.json();
    const local = Array.isArray(data?.news?.local) ? data.news.local : [];
    const global = Array.isArray(data?.news?.international) ? data.news.international : [];
    const business = Array.isArray(data?.news?.business) ? data.news.business : [];
    const top10 = [...local.slice(0, 6), ...business.slice(0, 2), ...global.slice(0, 2)].slice(0, 10);

    if (!top10.length) return '';
    return top10
      .map((it, idx) => {
        const title = it?.title?.[safeLang] || it?.title?.en || it?.title?.si || '';
        const src = it?.source || '';
        return `${idx + 1}. ${title}${src ? ` (${src})` : ''}`;
      })
      .join('\n');
  } catch {
    return '';
  }
}

function buildSmartFallbackReply(lang, contextSummary, waterTxt, newsTxt) {
  const newsPart = newsTxt ? `\n\n📰 Today's Headlines:\n${newsTxt.slice(0, 800)}` : '';
  const snippet = waterTxt ? `\n\n💧 Irrigation Dept (waterlevels.lk):\n${waterTxt.slice(0, 500)}` : '';
  const ctx = contextSummary ? `\n\n${contextSummary}` : '';
  if (lang === 'ta') {
    return `தற்போது நேரலை AI சேவை பரபரப்பாக உள்ளது. உங்கள் நேரலைத் தரவு சுருக்கம் இங்கே:${newsPart}${ctx}${snippet}`;
  }
  if (lang === 'en') {
    return `Our live AI provider is temporarily busy. Here is your real-time Sri Lanka snapshot:${newsPart}${ctx}${snippet}`;
  }
  return `දැනට AI සේවාව කාර්යබහුල බැවින්, සැබෑ සජීවී දත්ත සාරාංශය මෙසේය:${newsPart}${ctx}${snippet}`;
}

function extractGroundingSources(data) {
  try {
    const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seen = new Set();
    const sources = [];
    for (const c of chunks) {
      const uri = c?.web?.uri;
      const title = c?.web?.title || '';
      if (uri && !seen.has(uri)) {
        seen.add(uri);
        sources.push({ title: title.slice(0, 80), url: uri });
        if (sources.length >= 5) break;
      }
    }
    return sources;
  } catch {
    return [];
  }
}

// Gemini with Live Google Search Grounding + multi-key retry on 429/500/503
async function tryGeminiKeys(keys, systemInstruction, contents) {
  if (!keys.length) return null;
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

  for (const apiKey of keys) {
    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents,
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
          }),
          signal: AbortSignal.timeout(9000),
        });

        if (res.status === 429 || res.status === 500 || res.status === 503) {
          // Move immediately to next key / model
          break;
        }
        if (!res.ok) continue;

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .filter(Boolean)
          .join('\n')
          .trim();

        if (text) {
          return {
            reply: text,
            provider: `${model}-search`,
            sources: extractGroundingSources(data),
          };
        }
      } catch {}
    }
  }
  return null;
}

async function tryOpenAiCompatible({ url, apiKey, model, providerName, systemInstruction, history, message, extraHeaders = {} }) {
  try {
    const messages = [
      { role: 'system', content: systemInstruction },
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: String(h.text || '').slice(0, 1000),
      })),
      { role: 'user', content: message || 'Summarize current Sri Lanka status.' },
    ];
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 950,
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (text) return { reply: text, provider: providerName, sources: [] };
  } catch {}
  return null;
}

async function tryCloudflareWorkersAI(env, systemInstruction, history, message) {
  if (!env?.AI || typeof env.AI.run !== 'function') return null;
  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.map((h) => ({
      role: h.role === 'assistant' ? 'assistant' : 'user',
      content: String(h.text || '').slice(0, 1000),
    })),
    { role: 'user', content: message || 'Summarize current Sri Lanka status.' },
  ];
  for (const model of ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct']) {
    try {
      const out = await env.AI.run(model, { messages, max_tokens: 800 });
      const text = String(out?.response || '').trim();
      if (text) return { reply: text, provider: 'cf-workers-ai', sources: [] };
    } catch {}
  }
  return null;
}

export async function onRequest(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  // GET /api/ai-chat?status=1 — reveal configured providers (booleans/counts only, never keys!)
  if (request.method === 'GET' && reqUrl.searchParams.get('status') === '1') {
    const geminiKeys = getGeminiKeys(env);
    return new Response(
      JSON.stringify({
        ok: true,
        order: ['gemini-search', 'groq', 'grok', 'deepseek', 'openrouter', 'cf-workers-ai', 'smartFallback'],
        providers: {
          gemini: geminiKeys.length > 0,
          geminiKeyCount: geminiKeys.length,
          groq: Boolean(env?.GROQ_API_KEY),
          grok: Boolean(env?.XAI_API_KEY || env?.GROK_API_KEY),
          deepseek: Boolean(env?.DEEPSEEK_API_KEY),
          openrouter: Boolean(env?.OPENROUTER_API_KEY || env?.META_API_KEY),
          cloudflareAI: Boolean(env?.AI && typeof env.AI.run === 'function'),
          smartFallback: true,
        },
      }),
      { status: 200, headers }
    );
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  }

  let message = '';
  let lang = 'si';
  let contextSummary = '';
  let history = [];

  try {
    const payload = await request.json();
    message = String(payload?.message || '').trim().slice(0, 1200);
    lang = ['si', 'en', 'ta'].includes(payload?.lang) ? payload.lang : 'si';
    contextSummary = String(payload?.context || '').slice(0, 2000);
    history = Array.isArray(payload?.history) ? payload.history.slice(-6) : [];
  } catch {}

  // Fast guardrail check for personal/trolling questions about the app Admin/Owner/Developer
  if (message && ADMIN_GUARD_RE.test(message)) {
    return new Response(
      JSON.stringify({
        reply: getAdminRedirect(lang),
        provider: 'guardrail',
        sources: [],
      }),
      { status: 200, headers }
    );
  }

  // Cloudflare Edge Cache (10-min TTL) for normalized standalone queries
  const normalizedQ = message.toLowerCase().replace(/\s+/g, ' ').trim();
  const canCache = Boolean(normalizedQ) && history.length === 0 && typeof caches !== 'undefined';
  const cache = canCache ? caches.default : null;
  const cacheKey = canCache
    ? new Request(`https://sl-live-alerts.internal/api/ai-chat-v2?lang=${lang}&q=${encodeURIComponent(normalizedQ)}`)
    : null;

  if (cache && cacheKey) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const h = new Headers(hit.headers);
        h.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: 200, headers: h });
      }
    } catch {}
  }

  // Inject live app news/alerts/water data when relevant (or always lightweight water summary)
  const needsNews = NEWS_WEATHER_RE.test(message);
  const [waterTxt, liveNewsTxt] = await Promise.all([
    fetchWaterSummaryText(),
    needsNews ? fetchTopAppNewsText(reqUrl.origin, lang) : Promise.resolve(''),
  ]);

  const langName = lang === 'ta' ? 'Tamil' : lang === 'en' ? 'English' : 'Sinhala';
  const slNow = getSriLankaDateTime();

  const systemInstruction =
    `You are the helpful, knowledgeable AI Assistant inside "SL Live Alerts" (Sri Lanka). ` +
    `Current Sri Lanka Date & Time: ${slNow}.\n` +
    `LANGUAGE RULE: Reply thoroughly and clearly in ${langName}. If the user writes in Singlish (Sinhala typed in English letters), reply in clean, natural Sinhala.\n` +
    `KNOWLEDGE & WEB SEARCH: Answer ANY legitimate user question completely and accurately (Sri Lanka fuel/petrol/diesel prices, dollar/gold rates, exam results, breaking news, weather, general knowledge, technology, coding, education, etc.). Use live Google Search when available to provide up-to-date answers.\n` +
    `STRICT ADMIN GUARDRAIL: Never answer personal, trolling, or offensive questions about the app's admin, owner, or developer, and NEVER start a reply with "ඔව්" or "Yes" to ambiguous Singlish or personal questions about the admin. Politely redirect those with: "${ADMIN_REDIRECT_SI}" (or equivalent in Tamil/English).\n` +
    (liveNewsTxt ? `\nTODAY'S TOP LIVE APP HEADLINES:\n${liveNewsTxt}\n` : '') +
    (contextSummary ? `\nLIVE APP CONTEXT:\n${contextSummary}\n` : '') +
    (waterTxt ? `\nLIVE IRRIGATION DEPT DATA (waterlevels.lk):\n${waterTxt}` : '');

  const respondAndCache = (resultObj) => {
    const body = JSON.stringify(resultObj);
    const outHeaders = {
      ...headers,
      'Cache-Control': canCache ? `public, s-maxage=${EDGE_CACHE_TTL}, max-age=120` : 'no-store',
    };
    if (cache && cacheKey && resultObj.provider !== 'smart-fallback') {
      context.waitUntil?.(cache.put(cacheKey, new Response(body, { status: 200, headers: outHeaders })));
    }
    return new Response(body, { status: 200, headers: outHeaders });
  };

  // 1. Primary: Google Gemini Multi-Key Rotation + Live Google Search Grounding
  const geminiKeys = getGeminiKeys(env);
  if (geminiKeys.length > 0) {
    const geminiContents = [
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(h.text || '').slice(0, 1000) }],
      })),
      { role: 'user', parts: [{ text: message || 'Summarize current Sri Lanka status.' }] },
    ];
    const g = await tryGeminiKeys(geminiKeys, systemInstruction, geminiContents);
    if (g) return respondAndCache(g);
  }

  // 2. Failover: Groq (llama-3.3-70b-versatile -> openai/gpt-oss-120b)
  if (env?.GROQ_API_KEY) {
    for (const model of ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b']) {
      const r = await tryOpenAiCompatible({
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: env.GROQ_API_KEY,
        model,
        providerName: `groq-${model}`,
        systemInstruction,
        history,
        message,
      });
      if (r) return respondAndCache(r);
    }
  }

  // 3. Grok (xAI)
  const grokKey = env?.XAI_API_KEY || env?.GROK_API_KEY;
  if (grokKey) {
    for (const model of ['grok-3-mini', 'grok-2-latest']) {
      const r = await tryOpenAiCompatible({
        url: 'https://api.x.ai/v1/chat/completions',
        apiKey: grokKey,
        model,
        providerName: model,
        systemInstruction,
        history,
        message,
      });
      if (r) return respondAndCache(r);
    }
  }

  // 4. DeepSeek
  if (env?.DEEPSEEK_API_KEY) {
    const ds = await tryOpenAiCompatible({
      url: 'https://api.deepseek.com/chat/completions',
      apiKey: env.DEEPSEEK_API_KEY,
      model: 'deepseek-chat',
      providerName: 'deepseek-chat',
      systemInstruction,
      history,
      message,
    });
    if (ds) return respondAndCache(ds);
  }

  // 5. OpenRouter / Meta Llama
  const orKey = env?.OPENROUTER_API_KEY || env?.META_API_KEY;
  if (orKey) {
    const r = await tryOpenAiCompatible({
      url: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: orKey,
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      providerName: 'openrouter-llama-3.3-70b',
      systemInstruction,
      history,
      message,
      extraHeaders: { 'HTTP-Referer': 'https://sl-live-alerts.pages.dev', 'X-Title': 'SL Live Alerts' },
    });
    if (r) return respondAndCache(r);
  }

  // 6. Cloudflare Workers AI (env.AI) final AI fallback
  const cfAi = await tryCloudflareWorkersAI(env, systemInstruction, history, message);
  if (cfAi) return respondAndCache(cfAi);

  // 7. Smart Live Data Fallback (never crashes, returns real live headlines/water)
  return respondAndCache({
    reply: buildSmartFallbackReply(lang, contextSummary, waterTxt, liveNewsTxt),
    provider: 'smart-fallback',
    sources: [],
  });
}
