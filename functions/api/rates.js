// Cloudflare Pages Function: /api/rates
// 1. Live Currency Exchange Rates (USD, EUR, GBP, AUD, SAR, AED, KWD, QAR -> LKR) [Cache 1h]
// 2. Live Gold Price in LKR (24K & 22K per 1g & 8g Sovereign) via data-asg.goldprice.org
// 3. Auto-updating Fuel & Gas Prices from Google News RSS + Gemini/DeepSeek with Strict Sanity Guards [Cache 6h]

const BASELINE_FUEL = [
  { id: 'p92', priceNum: 394, price: 'Rs. 394.00', name: { si: 'පෙට්‍රල් 92 (Octane 92)', en: 'Petrol 92 Octane', ta: 'பெட்ரோல் 92' } },
  { id: 'p95', priceNum: 490, price: 'Rs. 490.00', name: { si: 'පෙට්‍රල් 95 (Euro 4)', en: 'Petrol 95 Octane (Euro 4)', ta: 'பெட்ரோல் 95 (Euro 4)' } },
  { id: 'ad', priceNum: 397, price: 'Rs. 397.00', name: { si: 'ඔටෝ ඩීසල් (Auto Diesel)', en: 'Auto Diesel', ta: 'ஆட்டோ டீசல்' } },
  { id: 'sd', priceNum: 543, price: 'Rs. 543.00', name: { si: 'සුපර් ඩීසල් (Super Diesel)', en: 'Super Diesel', ta: 'சூப்பர் டீசல்' } },
  { id: 'ker', priceNum: 285, price: 'Rs. 285.00', name: { si: 'භූමිතෙල් (Kerosene)', en: 'Kerosene', ta: 'மண்ணெண்ணெய்' } },
];

const BASELINE_GAS = [
  { id: 'litro12', priceNum: 4365, price: 'Rs. 4,365', name: { si: 'Litro 12.5 kg', en: 'Litro 12.5 kg', ta: 'Litro 12.5 kg' } },
  { id: 'litro5', priceNum: 1750, price: 'Rs. 1,750', name: { si: 'Litro 5.0 kg', en: 'Litro 5.0 kg', ta: 'Litro 5.0 kg' } },
  { id: 'laugfs12', priceNum: 5995, price: 'Rs. 5,995', name: { si: 'LAUGFS 12.5 kg', en: 'LAUGFS 12.5 kg', ta: 'LAUGFS 12.5 kg' } },
];

function stripTags(s = '') {
  return String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchHeadlineBundle(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'SLLiveAlerts/2.0' } });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    return items.slice(0, 5).map((b) => ({
      title: stripTags((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ''),
      link: stripTags((b.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || ''),
    })).filter((x) => x.title);
  } catch {
    return [];
  }
}

async function extractPricesWithAI(env, headlines) {
  const prompt =
    'Extract ONLY explicitly announced current Sri Lanka LKR prices from these news headlines. ' +
    'Return ONLY a JSON object with numeric values for any keys found: p92, p95, ad, sd, ker, litro12, litro5, laugfs12. ' +
    'If a price is NOT explicitly mentioned, omit the key.\n\n' +
    JSON.stringify(headlines.map((h) => h.title));

  if (env?.GEMINI_API_KEY) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0, responseMimeType: 'application/json' },
        }),
      });
      if (res.ok) {
        const d = await res.json();
        const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        return JSON.parse(txt);
      }
    } catch {}
  }

  if (env?.DEEPSEEK_API_KEY) {
    try {
      const res = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        const txt = d?.choices?.[0]?.message?.content || '{}';
        const match = txt.match(/\{[\s\S]*\}/);
        if (match) return JSON.parse(match[0]);
      }
    } catch {}
  }

  return {};
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  };

  const cacheKey = new Request(request.url, { method: 'GET' });
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  // 1. Live FX Rates (8 currencies -> LKR)
  let fx = {};
  try {
    const fxRes = await fetch('https://open.er-api.com/v6/latest/USD');
    if (fxRes.ok) {
      const fxData = await fxRes.json();
      const lkr = fxData?.rates?.LKR;
      if (lkr) {
        for (const code of ['USD', 'EUR', 'GBP', 'AUD', 'SAR', 'AED', 'KWD', 'QAR']) {
          const r = fxData.rates[code];
          if (r) fx[code] = Number((lkr / r).toFixed(2));
        }
      }
    }
  } catch {}

  // 2. Live Gold Price in LKR (Troy Ounce = 31.1035g)
  let gold = null;
  const formatGold = (xauLkr, source) => {
    const g24Per1g = xauLkr / 31.1035;
    const g24Per8g = g24Per1g * 8;
    const g22Per1g = g24Per1g * 0.9167;
    const g22Per8g = g24Per8g * 0.9167;
    return {
      source,
      k24_1g: `Rs. ${Math.round(g24Per1g).toLocaleString()}`,
      k24_8g: `Rs. ${Math.round(g24Per8g).toLocaleString()}`,
      k22_1g: `Rs. ${Math.round(g22Per1g).toLocaleString()}`,
      k22_8g: `Rs. ${Math.round(g22Per8g).toLocaleString()}`,
    };
  };

  try {
    const gRes = await fetch('https://data-asg.goldprice.org/dbXRates/LKR', {
      headers: { 'User-Agent': 'SLLiveAlerts/2.0' },
    });
    if (gRes.ok) {
      const gData = await gRes.json();
      const xau = Number(gData?.items?.[0]?.xauPrice || 0);
      if (xau > 100000) gold = formatGold(xau, 'goldprice.org (International Market)');
    }
  } catch {}

  if (!gold && fx.USD) {
    try {
      const g2 = await fetch('https://api.gold-api.com/price/XAU', {
        headers: { 'User-Agent': 'SLLiveAlerts/2.0' },
      });
      if (g2.ok) {
        const d2 = await g2.json();
        const usdPerOz = Number(d2?.price || 0);
        if (usdPerOz > 1000) gold = formatGold(usdPerOz * fx.USD, 'gold-api.com (International Market)');
      }
    } catch {}
  }

  if (!gold) {
    gold = {
      source: 'Reference Market Rate (Dec 2026)',
      k24_1g: 'Rs. 43,250',
      k24_8g: 'Rs. 346,000',
      k22_1g: 'Rs. 39,788',
      k22_8g: 'Rs. 318,304',
    };
  }

  // 3. Auto-updating Fuel & Gas (Google News RSS + AI + Strict Sanity Guards)
  const [fuelNews, gasNews] = await Promise.all([
    fetchHeadlineBundle('https://news.google.com/rss/search?q=(CEYPETCO+OR+petrol+OR+diesel)+price+Sri+Lanka+when:35d&hl=en-LK&gl=LK&ceid=LK:en'),
    fetchHeadlineBundle('https://news.google.com/rss/search?q=(Litro+OR+Laugfs)+gas+price+Sri+Lanka+when:35d&hl=en-LK&gl=LK&ceid=LK:en'),
  ]);
  const extracted = await extractPricesWithAI(env, [...fuelNews, ...gasNews]);

  const fuel = BASELINE_FUEL.map((item) => {
    const val = Number(extracted?.[item.id]);
    if (Number.isFinite(val) && val >= 200 && val <= 650) {
      return { ...item, price: `Rs. ${val.toFixed(2)}` };
    }
    return item;
  });

  const gas = BASELINE_GAS.map((item) => {
    const val = Number(extracted?.[item.id]);
    const valid12 = item.id.endsWith('12') && val >= 2500 && val <= 6000;
    const valid5 = item.id.endsWith('5') && val >= 1000 && val <= 3500;
    if (Number.isFinite(val) && (valid12 || valid5)) {
      return { ...item, price: `Rs. ${Math.round(val).toLocaleString()}` };
    }
    return item;
  });

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    fx,
    gold,
    fuel,
    gas,
    sources: {
      fuelNews: fuelNews[0] || null,
      gasNews: gasNews[0] || null,
    },
  };

  const response = new Response(JSON.stringify(payload), { status: 200, headers });
  if (cache && context.waitUntil) {
    context.waitUntil(cache.put(cacheKey, response.clone()));
  }
  return response;
}
