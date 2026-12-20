// Cloudflare Pages Function: /api/article?url=...&lang=si|en|ta
// On-Demand Full Article Reader (extracts real paragraphs, og:image, date; translates if si/ta)
// Cache: 30 minutes at edge

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function decodeEntities(str = '') {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripTags(str = '') {
  return decodeEntities(String(str).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function enforceHttps(url = '') {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url.replace(/^http:\/\//i, 'https://');
}

function extractMeta(html, names) {
  for (const name of names) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i');
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["']`, 'i');
    const m = html.match(re1) || html.match(re2);
    if (m?.[1]) return decodeEntities(m[1].trim());
  }
  return '';
}

function decodeUnicodeEscapes(str = '') {
  return String(str)
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\n')
    .replace(/\\"/g, '"')
    .replace(/\\\//g, '/');
}

function extractJsonLdBody(html, title = '') {
  const m = html.match(/"articleBody"\s*:\s*""?([\s\S]*?)""?\s*(?:,\s*"[a-zA-Z]|\r?\n\s*})/i);
  if (!m?.[1]) return [];
  const raw = decodeUnicodeEscapes(m[1]);
  const clean = decodeEntities(raw.replace(/<[^>]+>/g, '\n')).trim();
  if (clean.length < 60) return [];
  const parts = clean
    .split(/\n{2,}|\r\n\r\n|\n+/)
    .map((x) => x.replace(/\s+/g, ' ').trim())
    .filter((x) => x.length >= 25 && x !== title);
  if (parts.length === 1 && parts[0].length > 260) {
    // Split long single block by Sinhala/English sentence boundaries into readable paragraphs
    const sentences = parts[0].split(/(?<=[.!?।])\s+/);
    const grouped = [];
    let cur = '';
    for (const s of sentences) {
      if ((cur + ' ' + s).length > 320 && cur.length > 60) {
        grouped.push(cur.trim());
        cur = s;
      } else {
        cur = cur ? `${cur} ${s}` : s;
      }
    }
    if (cur.trim()) grouped.push(cur.trim());
    return grouped.filter((g) => g !== title);
  }
  return parts;
}

function extractParagraphs(html, title = '') {
  // 1. Try JSON-LD articleBody first (works great for Hiru News even with broken double quotes!)
  const ldParagraphs = extractJsonLdBody(html, title);
  if (ldParagraphs.length >= 2) return ldParagraphs.slice(0, 20);

  // Remove scripts, styles, nav, header, footer, aside, noscript
  let cleaned = html
    .replace(/<(script|style|noscript|svg|iframe|form|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, ' ');

  // Prefer <article> or <main> content if present
  const articleMatch =
    cleaned.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
    cleaned.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (articleMatch?.[1] && articleMatch[1].length > 300) {
    cleaned = articleMatch[1];
  }

  // Convert <br><br> into paragraph delimiters for sites that don't wrap in <p>
  const pMatches = cleaned.match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
  const paragraphs = [];
  const seen = new Set();

  for (const p of pMatches) {
    const txt = stripTags(p);
    if (txt.length < 35) continue;
    if (title && txt.toLowerCase() === title.toLowerCase()) continue;
    if (/cookie|subscribe|newsletter|all rights reserved|follow us|advertisement|copyright|privacy policy|read more:|share this/i.test(txt)) {
      continue;
    }
    const key = txt.slice(0, 60).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    paragraphs.push(txt);
    if (paragraphs.length >= 20) break;
  }

  if (paragraphs.length >= 2) return paragraphs;
  return ldParagraphs.length > 0 ? ldParagraphs : paragraphs;
}

function isMostlyEnglish(text = '') {
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const nonLatin = (text.match(/[\u0D80-\u0DFF\u0B80-\u0BFF]/g) || []).length;
  return latin > 20 && latin > nonLatin * 2;
}

async function translateChunkGtx(chunk, targetLang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA } });
  if (!res.ok) throw new Error(`GTX ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data?.[0])) throw new Error('GTX shape');
  return data[0].map((part) => part?.[0] || '').join('');
}

async function translateParagraphs(paragraphs, targetLang, env) {
  if (targetLang === 'en' || paragraphs.length === 0) return paragraphs;
  const joinedSample = paragraphs.slice(0, 3).join(' ');
  if (!isMostlyEnglish(joinedSample)) return paragraphs;

  // Method 1: Fast chunked Google Translate (chunks <= 850 chars)
  try {
    const out = [];
    for (const p of paragraphs.slice(0, 14)) {
      const piece = p.slice(0, 800);
      const tr = await translateChunkGtx(piece, targetLang);
      out.push(tr?.trim() || p);
    }
    if (out.some((t, i) => t !== paragraphs[i])) return out;
  } catch {}

  // Method 2: AI JSON batch (DeepSeek or Gemini)
  const langName = targetLang === 'si' ? 'Sinhala' : 'Tamil';
  const prompt = `Translate each paragraph in this JSON array into natural, fluent ${langName}. Return ONLY JSON: {"p": ["...", ...]}.\nInput: ${JSON.stringify(paragraphs.slice(0, 10).map((x) => x.slice(0, 600)))}`;
  if (env?.DEEPSEEK_API_KEY) {
    try {
      const res = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.2,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
        if (Array.isArray(parsed.p) && parsed.p.length > 0) return parsed.p;
      }
    } catch {}
  }

  if (env?.GEMINI_API_KEY) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
        if (Array.isArray(parsed.p) && parsed.p.length > 0) return parsed.p;
      }
    } catch {}
  }

  return paragraphs;
}

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const targetUrl = reqUrl.searchParams.get('url') || '';
  const lang = ['si', 'en', 'ta'].includes(reqUrl.searchParams.get('lang'))
    ? reqUrl.searchParams.get('lang')
    : 'si';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, s-maxage=1800, max-age=300',
  };

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return new Response(JSON.stringify({ error: 'Invalid URL', paragraphs: [] }), { status: 400, headers });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,*/*',
        'Accept-Language': 'si,en;q=0.9,ta;q=0.8',
      },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return new Response(JSON.stringify({ error: `HTTP ${res.status}`, paragraphs: [] }), { status: 200, headers });
    }

    const html = await res.text();
    const image = enforceHttps(extractMeta(html, ['og:image', 'twitter:image']));
    const publishedAt = extractMeta(html, ['article:published_time', 'og:updated_time', 'publishdate']);
    const title = stripTags(extractMeta(html, ['og:title', 'twitter:title']));
    const rawParagraphs = extractParagraphs(html, title);
    const paragraphs = await translateParagraphs(rawParagraphs, lang, context.env);

    return new Response(
      JSON.stringify({
        url: targetUrl,
        lang,
        title,
        image,
        publishedAt,
        paragraphs,
        count: paragraphs.length,
      }),
      { status: 200, headers }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ url: targetUrl, paragraphs: [], error: err.message }),
      { status: 200, headers }
    );
  }
}
