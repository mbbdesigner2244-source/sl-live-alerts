// Cloudflare Pages Function: /api/holidays
// Primary: Google Calendar Public Sri Lanka Holidays ICS feed (auto-updates every year!)
// Backup: https://date.nager.at/api/v3/PublicHolidays/{year}/LK
// Edge Cache: 24 hours (s-maxage=86400)

function parseIcsHolidays(icsText, minYear, maxYear) {
  const events = icsText.split(/BEGIN:VEVENT/i).slice(1);
  const out = [];
  const seen = new Set();

  for (const ev of events) {
    const end = ev.split(/END:VEVENT/i)[0] || ev;
    const dtMatch = end.match(/DTSTART(?:;[^:]*)?:(\d{4})(\d{2})(\d{2})/i);
    const sumMatch = end.match(/SUMMARY(?:;[^:]*)?:([^\r\n]+)/i);
    if (!dtMatch || !sumMatch) continue;

    const year = Number(dtMatch[1]);
    if (year < minYear || year > maxYear) continue;
    const date = `${dtMatch[1]}-${dtMatch[2]}-${dtMatch[3]}`;
    const name = sumMatch[1].replace(/\\,/g, ',').replace(/\\;/g, ';').trim();
    const key = `${date}|${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const isPoya = /poya/i.test(name);
    const isBank = /bank/i.test(name);
    out.push({
      date,
      year,
      name,
      type: isPoya ? 'poya' : isBank ? 'bank' : 'public',
    });
  }

  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export async function onRequestGet() {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, s-maxage=86400, max-age=3600',
  };

  const nowYear = new Date().getFullYear();
  const minYear = Math.min(2026, nowYear);
  const maxYear = Math.max(2027, nowYear + 1);
  let holidays = [];
  let source = 'none';

  // 1. Primary: Google Calendar Public Sri Lanka Holidays ICS
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(
      'https://calendar.google.com/calendar/ical/en.lk%23holiday%40group.v.calendar.google.com/public/basic.ics',
      { signal: controller.signal, headers: { 'User-Agent': 'SLLiveAlerts/2.0' } }
    );
    clearTimeout(timer);
    if (res.ok) {
      const ics = await res.text();
      holidays = parseIcsHolidays(ics, minYear, maxYear);
      if (holidays.length > 0) source = 'google-calendar-ics';
    }
  } catch {}

  // 2. Backup: date.nager.at public API
  if (holidays.length === 0) {
    try {
      const [r1, r2] = await Promise.all([
        fetch(`https://date.nager.at/api/v3/PublicHolidays/${minYear}/LK`).then((r) => (r.ok ? r.json() : [])),
        fetch(`https://date.nager.at/api/v3/PublicHolidays/${maxYear}/LK`).then((r) => (r.ok ? r.json() : [])),
      ]);
      const combined = [...(Array.isArray(r1) ? r1 : []), ...(Array.isArray(r2) ? r2 : [])];
      holidays = combined
        .map((h) => ({
          date: h.date,
          year: Number(String(h.date).slice(0, 4)),
          name: h.localName || h.name,
          type: /poya/i.test(h.name || '') ? 'poya' : 'public',
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
      if (holidays.length > 0) source = 'nager-date';
    } catch {}
  }

  return new Response(
    JSON.stringify({
      updatedAt: new Date().toISOString(),
      source,
      count: holidays.length,
      holidays,
    }),
    { status: 200, headers }
  );
}
