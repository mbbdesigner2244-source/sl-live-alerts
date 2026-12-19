// Cloudflare Pages Function: /api/ai-chat
// 3-Tier Zero-Downtime Fallback Chain:
//   Tier 1: Gemini (GEMINI_API_KEY) — fast direct call
//   Tier 2: DeepSeek (DEEPSEEK_API_KEY) — automatic backup on 429/error
//   Tier 3: Smart App Data Fallback — never exposes raw API errors!

function buildSmartFallbackReply(lang, contextSummary, message) {
  const cleanCtx = String(contextSummary || '').trim();
  const hasCtx = cleanCtx.length > 0;
  const lines = hasCtx ? `\n\n${cleanCtx}` : '';

  if (lang === 'ta') {
    return (
      `தற்போது நேரலை AI சேவை அதிக நெருக்கடியில் உள்ளது, ஆனால் உங்கள் பயன்பாட்டின் சமீபத்திய தகவல்கள் இங்கே உள்ளன:${lines}\n\n` +
      `விரைவில் "${message.slice(0, 60)}" குறித்து மீண்டும் முயற்சிக்கவும்.`
    );
  }
  if (lang === 'en') {
    return (
      `Our live AI provider is temporarily busy, so here is your latest real-time snapshot from SL Live Alerts:${lines}\n\n` +
      `You can also check the Alerts, News, Weather, Rates, and SOS tabs directly for instant offline/live details.`
    );
  }
  return (
    `දැනට AI සේවාව කාර්යබහුල බැවින්, SL Live Alerts හි වත්මන් සජීවී තොරතුරු සාරාංශය මෙසේය:${lines}\n\n` +
    `Alerts, පුවත්, කාලගුණය, මිල ගණන් සහ SOS tabs හරහාද සියලුම සජීවී තොරතුරු කෙලින්ම බලාගත හැක.`
  );
}

async function tryGemini(apiKey, systemInstruction, contents) {
  const models = ['gemini-2.5-flash-lite', 'gemini-3.5-flash-lite'];
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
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
    } catch {
      // try next model
    }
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
        temperature: 0.4,
        max_tokens: 800,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (text) return { reply: text, provider: 'deepseek-chat' };
  } catch {
    // fall through to Tier 3
  }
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

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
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
    contextSummary = String(payload?.context || '').slice(0, 2500);
    history = Array.isArray(payload?.history) ? payload.history.slice(-6) : [];
  } catch {
    return new Response(JSON.stringify({ reply: buildSmartFallbackReply('si', '', '') }), {
      status: 200,
      headers,
    });
  }

  if (!message) {
    return new Response(JSON.stringify({ reply: buildSmartFallbackReply(lang, contextSummary, '') }), {
      status: 200,
      headers,
    });
  }

  const langName = lang === 'ta' ? 'Tamil' : lang === 'en' ? 'English' : 'Sinhala';
  const systemInstruction =
    `You are the helpful, calm, accurate AI Assistant inside "SL Live Alerts" (Sri Lanka's Super App). ` +
    `Reply naturally like a knowledgeable Sri Lankan human helper in ${langName} (unless the user writes in another language, then match theirs). ` +
    `Be concise, practical, and friendly. Live app context:\n${contextSummary}`;

  const geminiContents = [
    ...history.map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(h.text || '').slice(0, 1000) }],
    })),
    { role: 'user', parts: [{ text: message }] },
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

  // Tier 2: DeepSeek backup
  if (env?.DEEPSEEK_API_KEY) {
    const ds = await tryDeepSeek(env.DEEPSEEK_API_KEY, systemInstruction, history, message);
    if (ds) {
      return new Response(JSON.stringify({ reply: ds.reply, provider: ds.provider, sources: [] }), {
        status: 200,
        headers,
      });
    }
  }

  // Tier 3: Smart App Data Fallback (zero raw API errors shown to user)
  return new Response(
    JSON.stringify({
      reply: buildSmartFallbackReply(lang, contextSummary, message),
      provider: 'smart-fallback',
      sources: [],
    }),
    { status: 200, headers }
  );
}
