import React, { useEffect, useState } from 'react';
import { Trophy, Clock, ChevronRight, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';

const SPORTS_TABS = [
  { id: 'cricket', label: 'Cricket', emoji: '🏏', espn: 'https://site.api.espn.com/apis/site/v2/sports/cricket/8039/scoreboard' },
  { id: 'football', label: 'Football', emoji: '⚽', espn: 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard' },
  { id: 'rugby', label: 'Rugby', emoji: '🏉', espn: 'https://site.api.espn.com/apis/site/v2/sports/rugby/267979/scoreboard' },
  { id: 'tennis', label: 'Tennis', emoji: '🎾', espn: 'https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard' },
  { id: 'f1', label: 'Formula 1', emoji: '🏎️', espn: 'https://site.api.espn.com/apis/site/v2/sports/racing/f1/scoreboard' },
  { id: 'basketball', label: 'Basketball', emoji: '🏀', espn: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard' },
];

export default function MultiSportsHub({ sports }) {
  const { lang, setReaderItem } = useApp();
  const [selectedSport, setSelectedSport] = useState('cricket');
  const [scores, setScores] = useState(() => sports?.scoreboards || {});
  const [loading, setLoading] = useState(false);

  // Sync from server scoreboards if updated
  useEffect(() => {
    if (sports?.scoreboards) {
      setScores((prev) => ({ ...prev, ...sports.scoreboards }));
    }
  }, [sports?.scoreboards]);

  // Direct ESPN public API fallback when running locally without Netlify Functions
  useEffect(() => {
    const existing = scores[selectedSport];
    if (Array.isArray(existing) && existing.length > 0) return;

    const meta = SPORTS_TABS.find((s) => s.id === selectedSport);
    if (!meta) return;

    let cancelled = false;
    setLoading(true);
    fetch(meta.espn)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.events) return;
        const parsed = data.events.slice(0, 6).map((ev) => {
          const comp = ev.competitions?.[0] || {};
          const competitors = comp.competitors || [];
          return {
            id: ev.id,
            name: ev.name || ev.shortName || '',
            status: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
            state: comp.status?.type?.state || 'pre',
            teamA: competitors[0]?.team?.shortDisplayName || competitors[0]?.team?.displayName || competitors[0]?.athlete?.displayName || '',
            scoreA: competitors[0]?.score ?? '',
            teamB: competitors[1]?.team?.shortDisplayName || competitors[1]?.team?.displayName || competitors[1]?.athlete?.displayName || '',
            scoreB: competitors[1]?.score ?? '',
          };
        });
        setScores((prev) => ({ ...prev, [selectedSport]: parsed }));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSport]);

  const matches = scores[selectedSport] || [];
  const articles = (sports?.articles || []).filter((a) => {
    const cat = String(a.category || '').toLowerCase();
    return cat === selectedSport || cat.includes(selectedSport) || selectedSport === 'cricket';
  });

  return (
    <div className="space-y-4">
      {/* 6 Clickable Sport Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SPORTS_TABS.map((s) => {
          const active = selectedSport === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedSport(s.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
                active
                  ? 'bg-primary text-primary-fg border-primary shadow-sm'
                  : 'bg-surface border-border text-muted hover:text-text'
              }`}
            >
              <span>{s.emoji}</span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live Scores & Matches */}
      <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-text flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>Live Scores & Fixtures (ESPN)</span>
          </h3>
          {loading && <span className="text-[11px] text-muted">Loading...</span>}
        </div>

        {matches.length === 0 ? (
          <div className="rounded-2xl bg-surface-elevated border border-border p-4 text-center text-xs text-muted">
            {sports?.liveMatch?.active && selectedSport === 'cricket' ? (
              <div className="space-y-1">
                <div className="font-extrabold text-text">
                  {sports.liveMatch.teamA} {sports.liveMatch.scoreA} vs {sports.liveMatch.teamB} {sports.liveMatch.scoreB}
                </div>
                <div className="text-primary font-bold">{pickText(sports.liveMatch.status, lang)}</div>
              </div>
            ) : (
              'No live matches scheduled right now — check sports news below.'
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {matches.map((m) => (
              <div key={m.id} className="rounded-2xl bg-surface-elevated border border-border/80 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span
                    className={`px-2 py-0.5 rounded-full ${
                      m.state === 'in'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-surface text-muted'
                    }`}
                  >
                    {m.state === 'in' ? '● LIVE' : m.status || 'Scheduled'}
                  </span>
                  {m.state === 'in' && <span className="text-muted">{m.status}</span>}
                </div>
                {m.teamA && m.teamB ? (
                  <div className="space-y-1 text-xs font-extrabold text-text">
                    <div className="flex items-center justify-between">
                      <span className="truncate">{m.teamA}</span>
                      <span className="font-mono text-primary">{m.scoreA}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="truncate">{m.teamB}</span>
                      <span className="font-mono text-accent">{m.scoreB}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-extrabold text-text">{m.name}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sports Articles */}
      {articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {articles.map((article) => (
            <button
              key={article.id}
              onClick={() => setReaderItem({ type: 'news', data: article })}
              className="text-left rounded-3xl bg-surface border border-border p-4 shadow-sm hover:border-primary/40 transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                  <Trophy className="w-3 h-3" />
                  {article.source}
                </span>
                <span className="inline-flex items-center gap-1 text-muted">
                  <Clock className="w-3 h-3" />
                  {formatTimeAgo(article.timestamp, lang)}
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-text leading-snug group-hover:text-primary">
                {pickText(article.title, lang)}
              </h4>
              <p className="text-xs text-muted line-clamp-2">{pickText(article.summary, lang)}</p>
              <div className="flex items-center justify-end text-xs font-bold text-primary">
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
