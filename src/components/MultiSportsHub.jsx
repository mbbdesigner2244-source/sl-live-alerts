import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Clock, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';
import { loadLiveCricket } from '../services/alertsService';
import CricketDetailModal from './CricketDetailModal';

const SPORTS_TABS = [
  { id: 'cricket', label: { si: 'ක්‍රිකට්', en: 'Cricket', ta: 'கிரிக்கெட்' }, emoji: '🏏', bg: 'from-teal-600 to-sky-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/cricket/8039/scoreboard' },
  { id: 'football', label: { si: 'පාපන්දු', en: 'Football', ta: 'கால்பந்து' }, emoji: '⚽', bg: 'from-emerald-600 to-teal-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { id: 'rugby', label: { si: 'රග්බි', en: 'Rugby', ta: 'ரக்பி' }, emoji: '🏉', bg: 'from-indigo-600 to-blue-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/rugby/267979/scoreboard' },
  { id: 'tennis', label: { si: 'ටෙනිස්', en: 'Tennis', ta: 'டென்னிஸ்' }, emoji: '🎾', bg: 'from-lime-600 to-emerald-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
  { id: 'f1', label: { si: 'F1', en: 'Formula 1', ta: 'F1' }, emoji: '🏎️', bg: 'from-rose-600 to-orange-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { id: 'basketball', label: { si: 'බාස්කට්බෝල්', en: 'Basketball', ta: 'கூடைப்பந்து' }, emoji: '🏀', bg: 'from-orange-600 to-amber-700', espn: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
];

const STATUS_FILTERS = [
  { id: 'all', label: { si: 'සියලු තරග', en: 'All Matches', ta: 'அனைத்து போட்டிகள்' } },
  { id: 'in', label: { si: 'සජීවී', en: 'Live', ta: 'நேரலை' } },
  { id: 'pre', label: { si: 'ඉදිරි', en: 'Upcoming', ta: 'வரவிருப்பவை' } },
  { id: 'post', label: { si: 'ප්‍රතිඵල', en: 'Results', ta: 'முடிவுகள்' } },
];

function formatMatchStart(isoStr, lang) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const timeStr = new Intl.DateTimeFormat(lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-LK', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  const now = new Date();
  const isToday = dt.toDateString() === now.toDateString();
  if (lang === 'si') return isToday ? `අද ${timeStr} ට ආරම්භ වේ` : `${dt.getMonth() + 1}/${dt.getDate()} ${timeStr} ට ආරම්භ වේ`;
  if (lang === 'ta') return isToday ? `இன்று ${timeStr}க்கு தொடங்கும்` : `${dt.getMonth() + 1}/${dt.getDate()} ${timeStr}`;
  return isToday ? `Starts today at ${timeStr}` : `Starts ${dt.getMonth() + 1}/${dt.getDate()} at ${timeStr}`;
}

const FRONTEND_ISO_MAP = {
  'sri lanka': 'lk', 'sl': 'lk',
  'australia': 'au', 'aus': 'au',
  'india': 'in', 'ind': 'in', 'in': 'in',
  'england': 'gb-eng', 'eng': 'gb-eng', 'en': 'gb-eng',
  'new zealand': 'nz', 'nz': 'nz',
  'south africa': 'za', 'sa': 'za',
  'pakistan': 'pk', 'pak': 'pk',
  'bangladesh': 'bd', 'ban': 'bd',
  'afghanistan': 'af', 'afg': 'af',
  'west indies': 'jm', 'wi': 'jm',
  'zimbabwe': 'zw', 'zim': 'zw',
  'ireland': 'ie', 'ire': 'ie',
  'scotland': 'gb-sct', 'sco': 'gb-sct',
  'netherlands': 'nl', 'ned': 'nl',
};

function resolveFlagIso(iso, teamName = '') {
  if (iso) return iso;
  const cleaned = String(teamName || '')
    .toLowerCase()
    .replace(/\b(women|men|u-?19|xi)\b/gi, '')
    .replace(/[-_](aw|w|a|u19)\b/gi, '')
    .trim();
  if (FRONTEND_ISO_MAP[cleaned]) return FRONTEND_ISO_MAP[cleaned];
  for (const [k, v] of Object.entries(FRONTEND_ISO_MAP)) {
    if (cleaned.startsWith(k)) return v;
  }
  return '';
}

function FlagImg({ iso, teamName, logo, fallback }) {
  if (logo) return <img src={logo} alt="" className="w-5 h-5 object-contain shrink-0" />;
  const finalIso = resolveFlagIso(iso, teamName);
  if (finalIso) {
    return (
      <img
        src={`https://flagcdn.com/w40/${finalIso}.png`}
        alt=""
        className="w-5 h-3.5 rounded-sm object-cover shrink-0 border border-border/50"
        loading="lazy"
      />
    );
  }
  return <span className="text-sm shrink-0">{fallback}</span>;
}

function computeClientChase(m, lang) {
  const sA = String(m.displayScoreA || m.scoreA || '');
  const sB = String(m.displayScoreB || m.scoreB || '');
  const parseRuns = (s) => {
    const last = s.split('(')[0].split('&').pop().trim();
    const match = last.match(/^(\d+)/);
    return match ? Number(match[1]) : null;
  };
  const aOv = sA.match(/\((\d+)(?:\.(\d))?\/(\d+)\s*ov/i);
  const bOv = sB.match(/\((\d+)(?:\.(\d))?\/(\d+)\s*ov/i);
  const chaseOv = aOv || bOv;
  const chaseScore = aOv ? sA : bOv ? sB : '';
  const otherScore = aOv ? sB : bOv ? sA : '';
  const targetMatch = `${m.scoreA || ''} ${m.scoreB || ''}`.match(/target\s+(\d+)/i);
  const otherRuns = parseRuns(otherScore);
  const target = m.target || (targetMatch ? Number(targetMatch[1]) : otherRuns != null && otherRuns > 0 ? otherRuns + 1 : null);
  const curRuns = parseRuns(chaseScore);

  if (m.state === 'in' && target && curRuns != null && chaseOv) {
    const oversInt = Number(chaseOv[1]);
    const ballsPart = Number(chaseOv[2] || 0);
    const maxOvers = Number(chaseOv[3]);
    const ballsBowled = oversInt * 6 + ballsPart;
    const ballsLeft = Math.max(0, maxOvers * 6 - ballsBowled);
    const runsNeeded = Math.max(0, target - curRuns);
    const rrr = ballsLeft > 0 ? ((runsNeeded / ballsLeft) * 6).toFixed(2) : '0.00';
    if (runsNeeded > 0 && ballsLeft > 0) {
      if (lang === 'si') return `🎯 තව බෝල ${ballsLeft}කින් ලකුණු ${runsNeeded}ක් අවශ්‍යයි • RRR: ${rrr}`;
      if (lang === 'ta') return `🎯 ${ballsLeft} பந்துகளில் ${runsNeeded} ஓட்டங்கள் தேவை • RRR: ${rrr}`;
      return `🎯 Need ${runsNeeded} runs in ${ballsLeft} balls • RRR: ${rrr}`;
    }
  }
  return '';
}

function getBottomStripText(m, lang) {
  if (m.bottomText && typeof m.bottomText === 'object' && m.bottomText[lang]) {
    return m.bottomText[lang];
  }
  if (m.state === 'in') {
    const computed = computeClientChase(m, lang);
    if (computed) return computed;
    if (m.chaseSummary && typeof m.chaseSummary === 'object' && m.chaseSummary[lang]) {
      return m.chaseSummary[lang];
    }
    if (m.statusText && typeof m.statusText === 'object' && m.statusText[lang]) {
      return m.statusText[lang];
    }
  }
  if (m.state === 'in') {
    let runs = m.runsNeeded;
    let balls = m.ballsRemaining;
    if ((runs == null || balls == null) && m.status) {
      const match = String(m.status).match(/need\s+(\d+)\s+runs?\s+(?:in|from)\s+(\d+)\s+balls?/i);
      if (match) {
        runs = Number(match[1]);
        balls = Number(match[2]);
      }
    }
    const rrrTxt = m.rrr ? ` • RRR: ${m.rrr}` : '';
    // ODI / T20 2nd Innings (target + max overs)
    if (runs != null && balls != null && runs > 0 && balls > 0) {
      if (lang === 'si') return `🎯 තව බෝල ${balls}කින් ලකුණු ${runs}ක් අවශ්‍යයි${rrrTxt}`;
      if (lang === 'ta') return `🎯 ${balls} பந்துகளில் ${runs} ஓட்டங்கள் தேவை${rrrTxt}`;
      return `🎯 Need ${runs} runs in ${balls} balls${rrrTxt}`;
    }
    // Test Match Chase (target without max overs)
    if (m.target && runs != null && runs > 0 && m.isTest) {
      if (lang === 'si') return `🎯 ජයග්‍රහණයට තව ලකුණු ${runs}ක් අවශ්‍යයි (ඉලක්කය: ${m.target})`;
      if (lang === 'ta') return `🎯 வெற்றிக்கு மேலும் ${runs} ஓட்டங்கள் தேவை (இலக்கு: ${m.target})`;
      return `🎯 Need ${runs} more runs to win (Target: ${m.target})`;
    }
    // 1st Innings Live
    if (lang === 'si') return `🔴 සජීවීයි${m.crr ? ` • CRR: ${m.crr}` : ''}`;
    if (lang === 'ta') return `🔴 நேரலை${m.crr ? ` • CRR: ${m.crr}` : ''}`;
    return `🔴 Live${m.crr ? ` • CRR: ${m.crr}` : ''}`;
  }
  if (m.state === 'post') {
    return `🏆 ${m.status || (lang === 'si' ? 'තරගය අවසන්' : 'Match ended')}`;
  }
  const startLabel = formatMatchStart(m.startTime, lang);
  if (startLabel) return `🕒 ${startLabel}`;
  return `🕒 ${m.status || (lang === 'si' ? 'ඉදිරියේදී පැවැත්වේ' : lang === 'ta' ? 'விரைவில் நடைபெறும்' : 'Scheduled')}`;
}

export default function MultiSportsHub({ sports }) {
  const { lang, setReaderItem } = useApp();
  const [selectedSport, setSelectedSport] = useState('cricket');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'in' | 'pre' | 'post'
  const [scores, setScores] = useState(() => sports?.scoreboards || {});
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    // Keep cricket exclusively fed from /api/cricket-live (never overwritten by live-feed!)
    if (sports?.scoreboards) {
      const { cricket, ...otherSports } = sports.scoreboards;
      setScores((prev) => ({ ...prev, ...otherSports }));
    }
  }, [sports?.scoreboards]);

  // Real-time 10s polling for Google Sports-style Live Cricket when tab is visible
  useEffect(() => {
    if (selectedSport !== 'cricket') return;
    let cancelled = false;
    const poll = async () => {
      if (document.visibilityState !== 'visible') return;
      const data = await loadLiveCricket();
      if (!cancelled && Array.isArray(data?.matches) && data.matches.length > 0) {
        setScores((prev) => ({ ...prev, cricket: data.matches }));
      }
    };
    poll();
    const timer = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [selectedSport]);

  // Direct ESPN public API fallback when running locally
  useEffect(() => {
    const existing = scores[selectedSport];
    if (Array.isArray(existing) && existing.length > 0) return;

    const meta = SPORTS_TABS.find((s) => s.id === selectedSport);
    if (!meta) return;

    let cancelled = false;
    fetch(meta.espn)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.events) return;
        const parsed = data.events.slice(0, 8).map((ev) => {
          const comp = ev.competitions?.[0] || {};
          const competitors = comp.competitors || [];
          return {
            id: ev.id,
            name: ev.name || ev.shortName || '',
            venue: comp.venue?.fullName || '',
            format: comp.notes?.[0]?.headline || ev.season?.slug || meta.label,
            status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
            state: comp.status?.type?.state || 'pre',
            teamA: competitors[0]?.team?.shortDisplayName || competitors[0]?.team?.displayName || competitors[0]?.athlete?.displayName || '',
            logoA: competitors[0]?.team?.logo || '',
            scoreA: competitors[0]?.score ?? '',
            teamB: competitors[1]?.team?.shortDisplayName || competitors[1]?.team?.displayName || competitors[1]?.athlete?.displayName || '',
            logoB: competitors[1]?.team?.logo || '',
            scoreB: competitors[1]?.score ?? '',
          };
        });
        setScores((prev) => ({ ...prev, [selectedSport]: parsed }));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSport]);

  const activeMeta = SPORTS_TABS.find((s) => s.id === selectedSport) || SPORTS_TABS[0];

  const allMatches = useMemo(() => {
    const raw = [...(scores[selectedSport] || [])];
    // Include featured Sri Lanka live match from sports.json on Cricket tab
    if (selectedSport === 'cricket' && sports?.liveMatch?.active) {
      raw.unshift({
        id: 'sl-featured-live',
        state: 'in',
        format: pickText(sports.liveMatch.series, lang),
        venue: 'Sri Lanka',
        teamA: sports.liveMatch.teamA,
        scoreA: sports.liveMatch.scoreA,
        teamB: sports.liveMatch.teamB,
        scoreB: sports.liveMatch.scoreB,
        status: pickText(sports.liveMatch.status, lang),
      });
    }
    // Strict deduplication by sorted team names so a match never appears twice
    const seen = new Map();
    for (const m of raw) {
      const clean = (s) => String(s || '').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
      const key = m.matchKey || (m.teamA && m.teamB ? [clean(m.teamA), clean(m.teamB)].sort().join('__') : String(m.id));
      const existing = seen.get(key);
      if (!existing) {
        seen.set(key, m);
      } else if (m.state === 'in' && existing.state !== 'in') {
        seen.set(key, m);
      } else if ((m.scoreA || m.scoreB) && !(existing.scoreA || existing.scoreB)) {
        seen.set(key, m);
      }
    }
    return [...seen.values()];
  }, [scores, selectedSport, sports?.liveMatch, lang]);

  const filteredMatches = allMatches.filter((m) => statusFilter === 'all' || m.state === statusFilter);

  const articles = useMemo(() => {
    const raw = sports?.articles || [];
    const strictFiltered = raw.filter((a) => String(a.category || '').toLowerCase() === selectedSport);
    const seen = new Set();
    return strictFiltered.filter((a) => {
      const k = String(a.title?.en || a.title?.si || a.id).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 40);
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [sports?.articles, selectedSport]);

  return (
    <div className="space-y-4">
      {/* 100% Solid Opaque Sticky Sport & Status Filter Bars (Zero Truncation, Zero Reflow) */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border space-y-1.5"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SPORTS_TABS.map((s) => {
            const active = selectedSport === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSport(s.id);
                  setStatusFilter('all');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border shrink-0 active:scale-95 ${
                  active
                    ? 'bg-primary text-primary-fg border-primary'
                    : 'bg-surface-elevated border-border text-muted hover:text-text'
                }`}
              >
                <span>{s.emoji}</span>
                <span>{pickText(s.label, lang)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-text text-bg border-text'
                  : 'bg-surface-elevated text-muted border-border hover:text-text'
              }`}
            >
              {pickText(f.label, lang)}
            </button>
          );
        })}
        </div>
      </div>

      {/* Google Sports-Style Horizontal Swipeable Match Scorecards Carousel */}
      {filteredMatches.length > 0 ? (
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {filteredMatches.map((m) => (
            <div
              key={m.id}
              onClick={() => {
                if (selectedSport === 'cricket') setSelectedMatch(m);
              }}
              role={selectedSport === 'cricket' ? 'button' : undefined}
              tabIndex={selectedSport === 'cricket' ? 0 : undefined}
              className={`min-w-[295px] max-w-[325px] shrink-0 rounded-2xl bg-surface border border-border shadow-sm flex flex-col justify-between overflow-hidden ${selectedSport === 'cricket' ? 'cursor-pointer hover:border-primary/50 transition-colors' : ''}`}
            >
              <div className="p-3.5 space-y-2.5">
                {/* Top Row: Pulsing LIVE / ✓ RESULT / 🕒 UPCOMING + Format/Venue */}
                <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded uppercase tracking-wide shrink-0 ${
                      m.state === 'in'
                        ? 'bg-danger text-white'
                        : m.state === 'post'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : 'bg-surface-elevated text-muted border border-border'
                    }`}
                  >
                    {m.state === 'in' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                    <span>
                      {m.state === 'in'
                        ? 'LIVE'
                        : m.state === 'post'
                        ? (lang === 'si' ? '✓ ප්‍රතිඵලය' : lang === 'ta' ? '✓ முடிவு' : '✓ RESULT')
                        : (lang === 'si' ? '🕒 ඉදිරි' : lang === 'ta' ? '🕒 விரைவில்' : '🕒 UPCOMING')}
                    </span>
                  </span>
                  <span className="text-muted truncate font-semibold">
                    {m.format || pickText(activeMeta.label, lang)}{m.venue ? ` • ${m.venue}` : ''}
                  </span>
                </div>

                {/* Middle Row: Teams (Winner Bold, Loser Muted) + Flags + Score */}
                {m.teamA && m.teamB ? (() => {
                  const isWinA = m.state === 'post' && m.winnerTeam && m.winnerTeam.toLowerCase() === String(m.teamA).toLowerCase();
                  const isWinB = m.state === 'post' && m.winnerTeam && m.winnerTeam.toLowerCase() === String(m.teamB).toLowerCase();
                  return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FlagImg iso={m.isoA} teamName={m.teamA} logo={m.logoA} fallback={activeMeta.emoji} />
                        <span className={`text-xs truncate ${isWinB ? 'font-semibold text-muted' : 'font-extrabold text-text'}`}>{m.teamA}</span>
                      </div>
                      <span className={`font-mono text-xs sm:text-sm shrink-0 ${isWinB ? 'font-semibold text-muted' : 'font-black text-text'}`}>
                        {m.scoreA || '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FlagImg iso={m.isoB} teamName={m.teamB} logo={m.logoB} fallback={activeMeta.emoji} />
                        <span className={`text-xs truncate ${isWinA ? 'font-semibold text-muted' : 'font-extrabold text-text'}`}>{m.teamB}</span>
                      </div>
                      <span className={`font-mono text-xs sm:text-sm shrink-0 ${isWinA ? 'font-semibold text-muted' : 'font-black text-text'}`}>
                        {m.scoreB || '—'}
                      </span>
                    </div>
                  </div>
                  );
                })() : (
                  <div className="text-xs font-extrabold text-text py-1">{m.name}</div>
                )}
              </div>

              {/* Dedicated Match Box Bottom Footer Strip + Series Note + Direct Official Link */}
              <div className="border-t border-slate-300/60 dark:border-slate-700/60 bg-sky-50 dark:bg-sky-950/40 px-3 py-2 text-[11px] font-bold text-sky-900 dark:text-sky-200 leading-snug flex flex-col gap-1">
                <span>{getBottomStripText(m, lang)}</span>
                {m.seriesNote && (
                  <span className="text-[10px] font-medium text-muted truncate">{m.seriesNote}</span>
                )}
                {(m.matchUrl || m.link) && (
                  <a
                    href={m.matchUrl || m.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold text-primary hover:underline self-end"
                  >
                    <span>
                      {selectedSport === 'cricket'
                        ? (lang === 'si' ? 'ESPNcricinfo සජීවී පුවරුව' : 'ESPNcricinfo Scorecard')
                        : 'ESPN Match'}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface border border-border p-5 text-center space-y-2.5">
          <p className="text-xs font-semibold text-muted">
            {lang === 'si'
              ? 'මේ මොහොතේ සජීවී තරග නොමැත — ඉදිරි සහ අවසන් තරග බලන්න.'
              : lang === 'ta'
              ? 'தற்போது நேரலை போட்டிகள் இல்லை — அனைத்து போட்டிகளையும் பார்க்கவும்.'
              : 'No matches in this filter right now — view upcoming and recent results.'}
          </p>
          {statusFilter !== 'all' && (
            <button
              onClick={() => setStatusFilter('all')}
              className="px-3.5 py-1.5 rounded-full bg-primary text-primary-fg text-xs font-bold"
            >
              {lang === 'si' ? 'සියලු තරග බලන්න' : lang === 'ta' ? 'அனைத்து போட்டிகள்' : 'View All Matches'}
            </button>
          )}
        </div>
      )}

      {/* Top Stories (Square Rounded Thumbnail on Left + Bold Headline on Right) */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold text-muted uppercase tracking-wider flex items-center gap-1.5 px-1">
          <Trophy className="w-3.5 h-3.5 text-primary" />
          <span>{lang === 'si' ? 'ප්‍රධාන ක්‍රීඩා පුවත් (Top Stories)' : 'Top Stories'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {articles.map((article) => (
            <button
              key={article.id}
              onClick={() => setReaderItem({ type: 'news', data: article })}
              className="text-left rounded-2xl bg-surface border border-border p-3 shadow-sm hover:border-primary/40 transition-all flex items-center gap-3 group"
            >
              {/* Left Square Rounded Thumbnail */}
              {article.image ? (
                <img
                  src={article.image}
                  alt=""
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-surface-elevated"
                  loading="lazy"
                />
              ) : (
                <div
                  className={`w-20 h-20 rounded-xl bg-gradient-to-br ${activeMeta.bg} text-white flex items-center justify-center text-3xl shrink-0`}
                >
                  {activeMeta.emoji}
                </div>
              )}

              {/* Right Headline + Meta */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <h4 className="text-xs sm:text-sm font-extrabold text-text leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                  {pickText(article.title, lang)}
                </h4>
                <div className="flex items-center gap-2 text-[10px] font-semibold text-muted">
                  <span className="truncate text-primary">{article.source}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(article.timestamp, lang)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full ESPNcricinfo-Style Live Scorecard Modal */}
      <CricketDetailModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
}
