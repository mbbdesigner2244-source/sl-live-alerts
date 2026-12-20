import React from 'react';
import { Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { CardSnowDrift } from './SnowCap';

export default React.memo(function CricketScoreBar({ liveMatch, onOpenSports }) {
  const { lang } = useApp();
  if (!liveMatch?.active) return null;

  return (
    <button
      onClick={onOpenSports}
      className="snow-cap-card w-full text-left rounded-2xl bg-gradient-to-r from-teal-500/12 via-surface to-sky-500/12 border border-teal-500/30 px-3.5 py-2.5 shadow-sm hover:border-primary/50 transition-all flex flex-wrap items-center justify-between gap-2"
    >
      <CardSnowDrift variant="center-mound" />
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          CRICKET LIVE
        </span>
        <span className="text-[11px] font-semibold text-muted truncate">
          {pickText(liveMatch.series, lang)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-text font-mono">
        <span>
          {liveMatch.teamA} <span className="text-primary">{liveMatch.scoreA}</span>
        </span>
        <span className="text-muted text-[10px]">vs</span>
        <span>
          {liveMatch.teamB} <span className="text-accent">{liveMatch.scoreB}</span>
        </span>
      </div>

      <div className="w-full sm:w-auto flex items-center gap-1.5 text-[11px] font-bold text-primary">
        <Trophy className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{pickText(liveMatch.status, lang)}</span>
      </div>
    </button>
  );
});
