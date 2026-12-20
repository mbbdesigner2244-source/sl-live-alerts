import React, { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getItemEngagement, toggleReaction, getUserReactions } from '../services/firebaseService';
import { CardSnowDrift } from './SnowCap';

const PULSE_OPTIONS = [
  { key: 'rain', emoji: '🌧️', color: 'bg-sky-500' },
  { key: 'noPower', emoji: '⚡', color: 'bg-amber-500' },
  { key: 'traffic', emoji: '🚗', color: 'bg-indigo-500' },
  { key: 'normal', emoji: '☀️', color: 'bg-emerald-500' },
];

export default function CommunityPulse() {
  const { t, lang, districtId, activeDistrict } = useApp();
  const itemId = `pulse-${districtId}`;

  const [counts, setCounts] = useState({ '🌧️': 4, '⚡': 2, '🚗': 3, '☀️': 7 });
  const [userVotes, setUserVotes] = useState([]);

  useEffect(() => {
    let mounted = true;
    getItemEngagement(itemId).then((res) => {
      if (mounted) {
        setCounts({
          '🌧️': res.reactions?.['🌧️'] ?? 4,
          '⚡': res.reactions?.['⚡'] ?? 2,
          '🚗': res.reactions?.['🚗'] ?? 3,
          '☀️': res.reactions?.['☀️'] ?? 7,
        });
      }
    });
    setUserVotes(getUserReactions(itemId));
    return () => {
      mounted = false;
    };
  }, [itemId]);

  const handleVote = async (emoji) => {
    const res = await toggleReaction(itemId, emoji);
    setCounts((prev) => ({
      ...prev,
      [emoji]: res.reactions[emoji] ?? prev[emoji],
    }));
    setUserVotes(res.userReacted);
  };

  const total = Math.max(
    1,
    PULSE_OPTIONS.reduce((sum, o) => sum + (counts[o.emoji] || 0), 0)
  );

  return (
    <div className="snow-cap-card rounded-3xl bg-surface border border-border p-4 shadow-sm space-y-3">
      <CardSnowDrift variant="right-heavy" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-text flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-primary animate-pulse" />
            <span>{t.pulse.title}</span>
          </h3>
          <p className="text-[11px] text-muted">
            {pickText(activeDistrict.name, lang)} • {t.pulse.sub}
          </p>
        </div>
        <span className="text-[11px] font-mono font-bold text-muted">
          {total} {t.pulse.totalVotes}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PULSE_OPTIONS.map((opt) => {
          const val = counts[opt.emoji] || 0;
          const pct = Math.round((val / total) * 100);
          const active = userVotes.includes(opt.emoji);

          return (
            <button
              key={opt.key}
              onClick={() => handleVote(opt.emoji)}
              className={`relative overflow-hidden text-left rounded-2xl p-2.5 border transition-all active:scale-[0.98] ${
                active
                  ? 'bg-primary/12 border-primary ring-1 ring-primary/40'
                  : 'bg-surface-elevated border-border hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs font-bold text-text mb-1.5">
                <span className="truncate">{t.pulse[opt.key]}</span>
                <span className="font-mono text-[11px] text-primary shrink-0">{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${opt.color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
