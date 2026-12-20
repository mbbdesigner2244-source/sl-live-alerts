import React, { useMemo, useState } from 'react';
import { Waves, Droplets, Search, Clock, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STATUS_BADGE = {
  major: 'bg-danger text-white',
  minor: 'bg-orange-500 text-white',
  alert: 'bg-amber-500 text-black',
  watch: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/35',
  normal: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
  stale: 'bg-surface-elevated text-muted border border-border',
  none: 'bg-surface-elevated text-muted border border-border',
};

export default function WaterRiskSection({ waterData }) {
  const { lang } = useApp();
  const [view, setView] = useState('spilling'); // 'spilling' | 'rivers' | 'reservoirs'
  const [search, setSearch] = useState('');

  const stations = waterData?.stations || [];
  const reservoirs = waterData?.reservoirs || [];
  const spilling = waterData?.spillingReservoirs || [];

  const q = search.trim().toLowerCase();

  const filteredStations = useMemo(() => {
    if (!q) return stations;
    return stations.filter((s) =>
      `${s.station} ${s.river} ${s.statusLabel}`.toLowerCase().includes(q)
    );
  }, [stations, q]);

  const filteredReservoirs = useMemo(() => {
    const base = view === 'spilling' ? spilling : reservoirs;
    if (!q) return base;
    return base.filter((r) => `${r.name} ${r.district} ${r.river || ''}`.toLowerCase().includes(q));
  }, [view, spilling, reservoirs, q]);

  return (
    <section className="space-y-4">
      {/* Header & Attribution */}
      <div className="rounded-3xl bg-surface border border-border p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
              <Waves className="w-5 h-5 text-primary" />
              <span>
                {lang === 'si'
                  ? 'සජීවී ගංගා සහ ජලාශ (වාරිමාර්ග දෙපාර්තමේන්තුව)'
                  : 'Live Rivers & Reservoirs (Irrigation Dept)'}
              </span>
            </h2>
            <p className="text-[11px] text-muted mt-0.5">
              Data: Department of Irrigation, Sri Lanka via{' '}
              <a href="https://waterlevels.lk" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold">
                waterlevels.lk
              </a>
              {waterData?.newestReading && (
                <>
                  {' '}• <Clock className="w-3 h-3 inline" />{' '}
                  {new Date(waterData.newestReading).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' })}
                </>
              )}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'si' ? 'ගඟ, වැව හෝ දිස්ත්‍රික්කය...' : 'Search river, tank, district...'}
              className="w-full bg-surface-elevated border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface-elevated border border-border">
          <button
            onClick={() => setView('spilling')}
            className={`px-2 py-2 rounded-xl text-xs font-bold transition-all ${
              view === 'spilling' ? 'bg-surface text-danger shadow-sm border border-border/60' : 'text-muted'
            }`}
          >
            {lang === 'si' ? 'වාන් දමන' : 'Spilling'} ({spilling.length})
          </button>
          <button
            onClick={() => setView('rivers')}
            className={`px-2 py-2 rounded-xl text-xs font-bold transition-all ${
              view === 'rivers' ? 'bg-surface text-primary shadow-sm border border-border/60' : 'text-muted'
            }`}
          >
            {lang === 'si' ? 'ගංගා' : 'Rivers'} ({stations.length})
          </button>
          <button
            onClick={() => setView('reservoirs')}
            className={`px-2 py-2 rounded-xl text-xs font-bold transition-all ${
              view === 'reservoirs' ? 'bg-surface text-primary shadow-sm border border-border/60' : 'text-muted'
            }`}
          >
            {lang === 'si' ? 'සියලු ජලාශ' : 'All Tanks'} ({reservoirs.length})
          </button>
        </div>
      </div>

      {/* Content */}
      {view === 'rivers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredStations.map((s) => {
            const st = String(s.status || 'normal').toLowerCase();
            const badgeCls = STATUS_BADGE[st] || STATUS_BADGE.normal;
            const TrendIcon = s.trend === 'rising' ? TrendingUp : s.trend === 'falling' ? TrendingDown : Minus;
            return (
              <div key={s.id} className="rounded-2xl bg-surface border border-border p-4 space-y-2.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-text truncate">{s.river}</h4>
                    <p className="text-[11px] text-muted truncate">{s.station}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${badgeCls}`}>
                    {s.statusLabel || st}
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <div className="font-mono text-2xl font-black text-text flex items-center gap-1.5">
                    {s.level != null ? `${s.level} ${s.unit || 'ft'}` : '—'}
                    <TrendIcon className={`w-4 h-4 ${s.trend === 'rising' ? 'text-danger' : s.trend === 'falling' ? 'text-emerald-500' : 'text-muted'}`} />
                  </div>
                  {s.nextHour?.level_ft != null && (
                    <span className="text-[10px] font-mono text-muted">
                      Next hr: <strong>{s.nextHour.level_ft} ft</strong>
                    </span>
                  )}
                </div>

                {s.marks && (
                  <div className="flex items-center justify-between text-[10px] font-mono text-muted bg-surface-elevated rounded-xl px-2.5 py-1.5">
                    <span>Alert: {s.marks.alert ?? '—'}</span>
                    <span>Minor: {s.marks.minor ?? '—'}</span>
                    <span>Major: {s.marks.major ?? '—'}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-muted pt-0.5">
                  <span>
                    {s.observedAt
                      ? new Date(s.observedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
                      : '—'}
                  </span>
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary font-bold inline-flex items-center gap-0.5 hover:underline">
                      Details <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredReservoirs.map((r) => {
            const pct = r.storagePercent != null ? Math.min(100, Math.max(0, Math.round(r.storagePercent))) : null;
            const isSpilling = r.status === 'spilling';
            return (
              <div key={r.id} className="rounded-2xl bg-surface border border-border p-4 space-y-2.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-text truncate">{r.name}</h4>
                    <p className="text-[11px] text-muted truncate">{r.district || 'Sri Lanka'}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
                      isSpilling
                        ? 'bg-danger text-white'
                        : r.status === 'releasing'
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                        : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {r.status || 'holding'}
                  </span>
                </div>

                {pct != null && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted font-semibold inline-flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-primary" /> Storage
                      </span>
                      <span className="font-mono font-extrabold text-text">{r.storagePercent}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isSpilling || pct >= 90 ? 'bg-danger' : pct >= 75 ? 'bg-amber-500' : 'bg-primary'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-muted font-mono">
                  <span>{r.flow?.cusecs != null ? `Outflow: ${r.flow.cusecs} cusecs` : r.readingDay || ''}</span>
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-sans text-primary font-bold inline-flex items-center gap-0.5 hover:underline">
                      Source <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
