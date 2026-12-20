// Cloudflare Pages Function: /api/ai-chat
// Injects live waterlevels.lk/llms.txt + app context into system prompt.
// 3-Tier Zero-Downtime Fallback Chain:
//   Tier 1: Gemini (GEMINI_API_KEY)
//   Tier 2: DeepSeek (DEEPSEEK_API_KEY)
//   Tier 3: Smart Real-Data Fallback (zero raw API errors shown!)

async function fetchWaterSummaryText() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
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

async function tryGemini(apiKey, systemInstruction, contents) {
  for (const model of ['gemini-2.5-flash-lite', 'gemini-3.5-flash-lite']) {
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

async function tryDeepSeek(apiKey, systemInstruction, history, message) {
  try {
    const messages = [
      { role: 'system', content: systemInstruction },
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'assistant' : 'user',
        content: String(h.text || '').slice(0, 1000),
      })),
      { role: 'user', content: message },
    ];
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        temperature: 0.35,
        max_tokens: 850,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (text) return { reply: text, provider: 'deepseek-chat' };
  } catch {}
  return null;
}

export async function onRequest(context) {
  const { request, env } = context;

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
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

  const geminiContents = [
    ...history.map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(h.text || '').slice(0, 1000) }],
    })),
    { role: 'user', parts: [{ text: message || 'Summarize current Sri Lanka status.' }] },
  ];

  // Tier 1: Gemini
  if (env?.GEMINI_API_KEY) {
    const g = await tryGemini(env.GEMINI_API_KEY, systemInstruction, geminiContents);
    if (g) {
      return new Response(JSON.stringify({ reply: g.reply, provider: g.provider, sources: [] }), {
        status: 200,
        headers,
      });
    }
  }

  // Tier 2: DeepSeek
  if (env?.DEEPSEEK_API_KEY) {
    const ds = await tryDeepSeek(env.DEEPSEEK_API_KEY, systemInstruction, history, message);
    if (ds) {
      return new Response(JSON.stringify({ reply: ds.reply, provider: ds.provider, sources: [] }), {
        status: 200,
        headers,
      });
    }
  }

  // Tier 3: Smart Live Data Fallback (zero raw errors)
  return new Response(
    JSON.stringify({
      reply: buildSmartFallbackReply(lang, contextSummary, waterTxt),
      provider: 'smart-fallback',
      sources: [],
    }),
    { status: 200, headers }
  );
}
