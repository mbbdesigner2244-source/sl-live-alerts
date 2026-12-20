// Cloudflare Pages Function: /api/ai-chat
// Universal Multi-Provider AI Router (Zero-Credit-Exhaustion Failover)
// Order: 1. Groq (Llama 3.3 70B) -> 2. Gemini -> 3. Grok (xAI) -> 4. DeepSeek -> 5. OpenRouter (Meta) -> 6. Smart Live Fallback
// GET /api/ai-chat?status=1 returns boolean provider status without revealing any keys.

async function fetchWaterSummaryText() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://waterlevels.lk/llms.txt', {
      headers: { 'User-Agent': 'SLLiveAlerts/2.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const txt = await res.text();
      return txt.slice(0, 2200);
    }
  } catch {}
  return '';
}

function buildSmartFallbackReply(lang, contextSummary, waterTxt) {
  const snippet = waterTxt ? `\n\n💧 Irrigation Dept (waterlevels.lk):\n${waterTxt.slice(0, 600)}` : '';
  const ctx = contextSummary ? `\n\n${contextSummary}` : '';
  if (lang === 'ta') {
    return `தற்போது நேரலை AI சேவை பரபரப்பாக உள்ளது. உங்கள் நேரலைத் தரவு சுருக்கம் இங்கே:${ctx}${snippet}`;
  }
  if (lang === 'en') {
    return `Our live AI provider is temporarily busy. Here is your real-time Sri Lanka snapshot:${ctx}${snippet}`;
  }
  return `දැනට AI සේවාව කාර්යබහුල බැවින්, සැබෑ සජීවී දත්ත සාරාංශය මෙසේය:${ctx}${snippet}`;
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
        temperature: 0.35,
        max_tokens: 850,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (text) return { reply: text, provider: providerName };
  } catch {}
  return null;
}

async function tryGemini(apiKey, systemInstruction, contents) {
  for (const model of ['gemini-2.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.0-flash']) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.35, maxOutputTokens: 850 },
        }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('\n')
        .trim();
      if (text) return { reply: text, provider: model };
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

  // GET /api/ai-chat?status=1 — reveal configured providers (booleans only, never keys!)
  if (request.method === 'GET' && reqUrl.searchParams.get('status') === '1') {
    const providers = {
      groq: Boolean(env?.GROQ_API_KEY),
      gemini: Boolean(env?.GEMINI_API_KEY),
      grok: Boolean(env?.XAI_API_KEY || env?.GROK_API_KEY),
      deepseek: Boolean(env?.DEEPSEEK_API_KEY),
      openrouter: Boolean(env?.OPENROUTER_API_KEY || env?.META_API_KEY),
      smartFallback: true,
    };
    return new Response(
      JSON.stringify({
        ok: true,
        order: ['groq', 'gemini', 'grok', 'deepseek', 'openrouter', 'smartFallback'],
        providers,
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
    lang = payload?.lang || 'si';
    contextSummary = String(payload?.context || '').slice(0, 2000);
    history = Array.isArray(payload?.history) ? payload.history.slice(-6) : [];
  } catch {}

  const waterTxt = await fetchWaterSummaryText();
  const langName = lang === 'ta' ? 'Tamil' : lang === 'en' ? 'English' : 'Sinhala';
  const systemInstruction =
    `You are the helpful, factual AI Assistant inside "SL Live Alerts" (Sri Lanka). ` +
    `Reply naturally in ${langName} (unless the user asks in another language). ` +
    `ONLY state real facts from the live data below; never invent fake alerts or scores.\n\n` +
    `LIVE APP CONTEXT:\n${contextSummary}\n\n` +
    (waterTxt ? `LIVE IRRIGATION DEPT DATA (waterlevels.lk):\n${waterTxt}` : '');

  // 1. Groq (Llama 3.3 70B — ultra-fast)
  if (env?.GROQ_API_KEY) {
    const r = await tryOpenAiCompatible({
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: env.GROQ_API_KEY,
      model: 'llama-3.3-70b-versatile',
      providerName: 'groq-llama-3.3-70b',
      systemInstruction,
      history,
      message,
    });
    if (r) return new Response(JSON.stringify({ reply: r.reply, provider: r.provider, sources: [] }), { status: 200, headers });
  }

  // 2. Google Gemini
  if (env?.GEMINI_API_KEY) {
    const geminiContents = [
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(h.text || '').slice(0, 1000) }],
      })),
      { role: 'user', parts: [{ text: message || 'Summarize current Sri Lanka status.' }] },
    ];
    const g = await tryGemini(env.GEMINI_API_KEY, systemInstruction, geminiContents);
    if (g) return new Response(JSON.stringify({ reply: g.reply, provider: g.provider, sources: [] }), { status: 200, headers });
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
      if (r) return new Response(JSON.stringify({ reply: r.reply, provider: r.provider, sources: [] }), { status: 200, headers });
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
    if (ds) return new Response(JSON.stringify({ reply: ds.reply, provider: ds.provider, sources: [] }), { status: 200, headers });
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
    if (r) return new Response(JSON.stringify({ reply: r.reply, provider: r.provider, sources: [] }), { status: 200, headers });
  }

  // 6. Final Smart Live Data Fallback (zero raw errors)
  return new Response(
    JSON.stringify({
      reply: buildSmartFallbackReply(lang, contextSummary, waterTxt),
      provider: 'smart-fallback',
      sources: [],
    }),
    { status: 200, headers }
  );
}
