import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CricketDetailModal({ match, onClose }) {
  const { lang } = useApp();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeInn, setActiveInn] = useState(0);

  useEffect(() => {
    if (!match) return;
    let cancelled = false;
    const matchUrl = match.matchUrl || match.link || '';
    const sidMatch = matchUrl.match(/\/series\/(\d+)\//);
    const seriesId = match.seriesId || sidMatch?.[1] || '';

    const load = async (initial = false) => {
      if (initial) setLoading(true);
      try {
        const res = await fetch(
          `/api/cricket-detail?id=${encodeURIComponent(match.id)}&seriesId=${encodeURIComponent(seriesId)}&t=${Date.now()}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const json = await res.json();
          if (!cancelled) setDetail(json);
        }
      } catch {}
      if (!cancelled && initial) setLoading(false);
    };

    load(true);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load(false);
    }, 8000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [match]);

  if (!match) return null;
  const innings = detail?.innings || [];
  const curInn = innings[activeInn] || innings[0];
  const externalUrl = detail?.matchUrl || match.matchUrl || match.link || '';

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-surface border border-border rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-slate-900 to-teal-900 text-white flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-teal-200 truncate">
              {detail?.title || match.series || match.format}
            </div>
            <h3 className="text-sm sm:text-base font-extrabold mt-0.5 truncate">
              {match.teamA} {match.scoreA} vs {match.teamB} {match.scoreB}
            </h3>
            <div className="text-[11px] text-sky-200 font-bold mt-1">
              {match.bottomText?.[lang] || detail?.status || match.status}
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs">
          {(detail?.venue || detail?.toss) && (
            <div className="rounded-2xl bg-surface-elevated border border-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
              <span>{detail.venue ? `🏟️ ${detail.venue}` : ''}</span>
              <span>{detail.toss || ''}</span>
              <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                <RefreshCw className="w-3 h-3" /> 8s Live
              </span>
            </div>
          )}

          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-muted font-bold">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span>{lang === 'si' ? 'සම්පූර්ණ Scorecard පූරණය වෙමින්...' : 'Loading live scorecard...'}</span>
            </div>
          ) : innings.length > 0 ? (
            <div className="space-y-4">
              {/* Innings Tabs */}
              {innings.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {innings.map((inn, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveInn(idx)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border ${
                        activeInn === idx
                          ? 'bg-primary text-primary-fg border-primary'
                          : 'bg-surface-elevated text-muted border-border'
                      }`}
                    >
                      {inn.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Batting Table */}
              {curInn?.batsmen?.length > 0 && (
                <div className="rounded-2xl border border-border overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-elevated text-[10px] font-extrabold text-muted uppercase">
                        <th className="px-3 py-2">Batter</th>
                        <th className="px-2 py-2 text-right">R</th>
                        <th className="px-2 py-2 text-right">B</th>
                        <th className="px-2 py-2 text-right">4s</th>
                        <th className="px-2 py-2 text-right">6s</th>
                        <th className="px-3 py-2 text-right">SR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {curInn.batsmen.map((b, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2">
                            <div className="font-bold text-text">{b.name}</div>
                            {b.dismissal && <div className="text-[10px] text-muted">{b.dismissal}</div>}
                          </td>
                          <td className="px-2 py-2 text-right font-mono font-black text-text">{b.runs}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.balls}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.fours}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.sixes}</td>
                          <td className="px-3 py-2 text-right font-mono text-muted">{b.sr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Bowling Table */}
              {curInn?.bowlers?.length > 0 && (
                <div className="rounded-2xl border border-border overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-elevated text-[10px] font-extrabold text-muted uppercase">
                        <th className="px-3 py-2">Bowler</th>
                        <th className="px-2 py-2 text-right">O</th>
                        <th className="px-2 py-2 text-right">M</th>
                        <th className="px-2 py-2 text-right">R</th>
                        <th className="px-2 py-2 text-right">W</th>
                        <th className="px-3 py-2 text-right">ECON</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {curInn.bowlers.map((b, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-bold text-text">{b.name}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.overs}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.maidens}</td>
                          <td className="px-2 py-2 text-right font-mono text-muted">{b.runs}</td>
                          <td className="px-2 py-2 text-right font-mono font-black text-text">{b.wickets}</td>
                          <td className="px-3 py-2 text-right font-mono text-muted">{b.econ}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Fall of Wickets */}
              {curInn?.fow?.length > 0 && (
                <div className="rounded-2xl bg-surface-elevated border border-border p-3 space-y-1">
                  <div className="text-[10px] font-extrabold uppercase text-muted">Fall of Wickets</div>
                  <p className="text-[11px] text-text leading-relaxed">{curInn.fow.join(' • ')}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-surface-elevated border border-border p-5 text-center text-muted text-xs">
              {detail?.status || 'Full ball-by-ball details are available directly on ESPNcricinfo below.'}
            </div>
          )}

          {externalUrl && (
            <div className="flex justify-end pt-1">
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold hover:opacity-90"
              >
                <span>ESPNcricinfo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
