import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';
import { loadLiveCricket } from '../services/alertsService';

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

export default function MultiSportsHub({ sports }) {
  const { lang, setReaderItem } = useApp();
  const [selectedSport, setSelectedSport] = useState('cricket');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'in' | 'pre' | 'post'
  const [scores, setScores] = useState(() => sports?.scoreboards || {});

  useEffect(() => {
    if (sports?.scoreboards) {
      setScores((prev) => ({ ...prev, ...sports.scoreboards }));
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
    const timer = setInterval(poll, 10000);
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
    return raw;
  }, [scores, selectedSport, sports?.liveMatch, lang]);

  const filteredMatches = allMatches.filter((m) => statusFilter === 'all' || m.state === statusFilter);

  const articles = (sports?.articles || []).filter((a) => {
    const cat = String(a.category || '').toLowerCase();
    return cat === selectedSport || cat.includes(selectedSport) || selectedSport === 'cricket';
  });

  return (
    <div className="space-y-4">
      {/* Sport Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {SPORTS_TABS.map((s) => {
          const active = selectedSport === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedSport(s.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
                active
                  ? 'bg-primary text-primary-fg border-primary shadow-sm'
                  : 'bg-surface border-border text-muted hover:text-text'
              }`}
            >
              <span>{s.emoji}</span>
              <span>{pickText(s.label, lang)}</span>
            </button>
          );
        })}
      </div>

      {/* ESPNcricinfo Status Filter Pills */}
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

      {/* Google Sports-Style Horizontal Swipeable Match Scorecards Carousel */}
      {filteredMatches.length > 0 ? (
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {filteredMatches.map((m) => (
            <div
              key={m.id}
              className="min-w-[285px] max-w-[310px] shrink-0 rounded-2xl bg-surface border border-border p-3.5 shadow-sm flex flex-col justify-between gap-2.5"
            >
              {/* Top Row: Pulsing LIVE/RESULT/UPCOMING + Format/Venue */}
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded uppercase tracking-wide shrink-0 ${
                    m.state === 'in'
                      ? 'bg-danger text-white'
                      : m.state === 'post'
                      ? 'bg-surface-elevated text-text border border-border'
                      : 'bg-primary/12 text-primary'
                  }`}
                >
                  {m.state === 'in' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  )}
                  <span>
                    {m.state === 'in' ? 'LIVE' : m.state === 'post' ? 'RESULT' : 'UPCOMING'}
                  </span>
                </span>
                <span className="text-muted truncate font-semibold">
                  {m.format || pickText(activeMeta.label, lang)}{m.venue ? ` • ${m.venue}` : ''}
                </span>
              </div>

              {/* Middle Row: Teams (with Flags/Logos) + Bold Score & Overs */}
              {m.teamA && m.teamB ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {m.logoA ? (
                        <img src={m.logoA} alt="" className="w-5 h-5 object-contain shrink-0" />
                      ) : null}
                      <span className="text-xs font-extrabold text-text truncate">{m.teamA}</span>
                    </div>
                    <span className="font-mono text-xs sm:text-sm font-black text-text shrink-0">
                      {m.scoreA || '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {m.logoB ? (
                        <img src={m.logoB} alt="" className="w-5 h-5 object-contain shrink-0" />
                      ) : null}
                      <span className="text-xs font-extrabold text-text truncate">{m.teamB}</span>
                    </div>
                    <span className="font-mono text-xs sm:text-sm font-black text-text shrink-0">
                      {m.scoreB || '—'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-xs font-extrabold text-text py-1">{m.name}</div>
              )}

              {/* Bottom Status + CRR / RRR badges */}
              <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 truncate">
                  {m.status || (m.state === 'pre'
                    ? (lang === 'si' ? 'ඉදිරියේදී පැවැත්වේ' : lang === 'ta' ? 'விரைவில் நடைபெறும்' : 'Scheduled')
                    : 'Match updates')}
                </span>
                {(m.crr || m.rrr) && (
                  <div className="flex items-center gap-1 shrink-0 font-mono text-[9px] font-extrabold">
                    {m.crr && (
                      <span className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-text">
                        CRR {m.crr}
                      </span>
                    )}
                    {m.rrr && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                        RRR {m.rrr}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface border border-border p-5 text-center text-xs text-muted">
          No matches in this filter right now — browse Top Stories below.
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
    </div>
  );
}
