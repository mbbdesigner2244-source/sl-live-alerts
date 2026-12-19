// Netlify Serverless Function: Floating AI Assistant (Gemini 3.5 Flash Lite + Google Search Grounding)
// Reads GEMINI_API_KEY strictly from Netlify environment variables (never exposed to browser).

export async function handler(event) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: 'MISSING_KEY',
        reply:
          'AI Assistant සක්‍රීය කිරීමට Netlify Site Settings → Environment Variables හි GEMINI_API_KEY එක් කරන්න. (Please configure GEMINI_API_KEY in Netlify environment variables.)',
      }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}');
    const message = String(payload.message || '').trim().slice(0, 1200);
    const lang = payload.lang || 'si';
    const context = String(payload.context || '').slice(0, 2500);
    const history = Array.isArray(payload.history) ? payload.history.slice(-6) : [];

    if (!message) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Empty message' }) };
    }

    const langName = lang === 'ta' ? 'Tamil' : lang === 'en' ? 'English' : 'Sinhala';
    const systemInstruction =
      `You are the helpful, calm, accurate AI Assistant inside "SL Live Alerts" (Sri Lanka's Super App). ` +
      `Reply naturally like a knowledgeable Sri Lankan human helper in ${langName} (unless the user writes in another language, then match theirs). ` +
      `Use live Google Search whenever needed for current news, prices, sports scores, weather, recipes, or any question. ` +
      `Current live app snapshot context:\n${context}`;

    const contents = [
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(h.text || '').slice(0, 1000) }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents,
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        statusCode: res.status,
        headers,
        body: JSON.stringify({
          error: 'GEMINI_ERROR',
          reply: data?.error?.message || 'AI සේවාවෙන් පිළිතුරක් ලබාගත නොහැකි විය.',
        }),
      };
    }

    const candidate = data?.candidates?.[0] || {};
    const reply =
      candidate?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n').trim() ||
      'No response generated.';

    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .filter((c) => c?.web?.uri)
      .slice(0, 5)
      .map((c) => ({ title: c.web.title || c.web.uri, uri: c.web.uri }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply, sources }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'SERVER_ERROR', reply: err.message }),
    };
  }
}
