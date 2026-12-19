import React, { useMemo, useState } from 'react';
import {
  Waves,
  Navigation,
  Gauge,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  Radio,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getDistrictById } from '../data/sriLankaDistricts';
import { computeFloodImpact } from '../utils/geo';
import EngagementBar from './EngagementBar';

function RiskPill({ impact, t }) {
  if (impact === 'critical') {
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-danger/15 text-danger border border-danger/40">
        {t.water.riskCritical}
      </span>
    );
  }
  if (impact === 'watch') {
    return (
      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-warning/15 text-warning border border-warning/40">
        {t.water.riskWatch}
      </span>
    );
  }
  return (
    <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-success/15 text-success border border-success/40">
      {t.water.riskNormal}
    </span>
  );
}

function WaterBodyCard({ wb, t, lang, isNearestHighlight = false }) {
  const name = pickText(wb.name, lang);
  const district = getDistrictById(wb.district);
  const districtName = pickText(district.name, lang);
  const level = Math.min(100, Math.max(0, Math.round(wb.levelPct ?? 50)));

  const impact = computeFloodImpact({
    levelPct: level,
    spillStatus: wb.spillStatus,
    dischargeM3s: wb.dischargeM3s,
    normalFlowM3s: wb.normalFlowM3s,
    distanceKm: wb.distanceKm ?? 50,
  });

  const barColor =
    level >= 88 ? 'bg-danger' : level >= 75 ? 'bg-warning' : 'bg-primary';

  const gateBadge =
    wb.spillStatus === 'open'
      ? { label: t.water.gatesOpen, cls: 'bg-danger text-white' }
      : wb.spillStatus === 'partial'
      ? { label: t.water.gatesPartial, cls: 'bg-warning text-black' }
      : { label: t.water.gatesClosed, cls: 'bg-success/15 text-success border border-success/35' };

  const TrendIcon =
    wb.trend === 'rising' ? TrendingUp : wb.trend === 'falling' ? TrendingDown : Minus;

  const shareText =
    `🌊 ${name} (${districtName})\n` +
    `📊 ${t.water.waterLevel}: ${level}%\n` +
    `🚧 ${t.water.spillGates}: ${gateBadge.label}${wb.gatesOpenCount ? ` (${wb.gatesOpenCount})` : ''}\n` +
    `💧 ${t.water.riverDischarge}: ${wb.dischargeM3s ?? '—'} m³/s\n` +
    `${impact === 'critical' ? t.water.riskCritical : impact === 'watch' ? t.water.riskWatch : t.water.riskNormal}\n` +
    `📡 SL Live Alerts`;

  return (
    <div
      className={`card-border rounded-2xl bg-surface border p-4 transition-all ${
        isNearestHighlight
          ? impact === 'critical'
            ? 'border-danger/60 shadow-danger'
            : 'border-primary/60 shadow-glow'
          : 'border-border hover:border-primary/40'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="font-extrabold text-sm sm:text-base text-text truncate">{name}</h4>
            {wb.liveGloFas && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-info/15 text-info border border-info/30">
                <Radio className="w-2.5 h-2.5" />
                {t.water.liveApi}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted font-medium mt-0.5">
            {districtName} •{' '}
            {wb.type === 'tank'
              ? t.water.filterTank
              : wb.type === 'reservoir'
              ? t.water.filterReservoir
              : t.water.filterRiver}
            {wb.distanceKm != null && (
              <span className="ml-2 font-mono font-bold text-primary">
                <Navigation className="w-3 h-3 inline mr-0.5" />
                {wb.distanceKm.toFixed(1)} {t.water.distanceAway}
              </span>
            )}
          </p>
        </div>
        <RiskPill impact={impact} t={t} />
      </div>

      {/* Animated Level Gauge */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="font-semibold text-muted flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5" />
            {t.water.waterLevel}
          </span>
          <span className="font-mono font-extrabold text-text flex items-center gap-1">
            {level}%
            <TrendIcon
              className={`w-3.5 h-3.5 ${
                wb.trend === 'rising'
                  ? 'text-danger'
                  : wb.trend === 'falling'
                  ? 'text-success'
                  : 'text-muted'
              }`}
            />
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-surface-elevated overflow-hidden border border-border/60">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${level}%` }}
          />
        </div>
      </div>

      {/* Telemetry pills */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-surface-elevated border border-border/70 px-2.5 py-2">
          <div className="text-[10px] text-muted font-semibold">{t.water.spillGates}</div>
          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${gateBadge.cls}`}>
              {gateBadge.label}
            </span>
            {wb.gatesOpenCount > 0 && (
              <span className="font-mono text-[11px] font-bold text-text">
                ({wb.gatesOpenCount})
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-surface-elevated border border-border/70 px-2.5 py-2">
          <div className="text-[10px] text-muted font-semibold">{t.water.riverDischarge}</div>
          <div className="mt-0.5 font-mono text-sm font-extrabold text-primary">
            {wb.dischargeM3s != null ? `${wb.dischargeM3s} m³/s` : `${wb.normalFlowM3s} m³/s`}
          </div>
        </div>
      </div>

      <EngagementBar
        itemId={`wb-${wb.id}`}
        shareText={shareText}
        posterPayload={{
          type: 'water',
          data: {
            ...wb,
            name,
            districtName,
            levelPct: level,
            impact,
            gateLabel: gateBadge.label,
          },
        }}
      />
    </div>
  );
}

export default function WaterRiskSection({ nearestThree, allWaterBodies }) {
  const { t, lang } = useApp();
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (allWaterBodies || []).filter((wb) => {
      if (typeFilter !== 'all' && wb.type !== typeFilter) return false;
      if (!q) return true;
      const hay = [wb.name?.si, wb.name?.en, wb.name?.ta, wb.district].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [allWaterBodies, typeFilter, search]);

  return (
    <section className="space-y-6">
      {/* Near Me Top 3 Spotlight */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
              <Waves className="w-5 h-5 text-primary" />
              {t.water.nearMeTitle}
            </h2>
            <p className="text-xs text-muted">{t.water.nearMeSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(nearestThree || []).map((wb) => (
            <WaterBodyCard key={wb.id} wb={wb} t={t} lang={lang} isNearestHighlight />
          ))}
        </div>
      </div>

      {/* Full 47+ Directory */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h3 className="text-base font-extrabold text-text">
            {t.water.allBodiesTitle.replace('(45+)', `(${filtered.length})`)}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.water.searchWater}
                className="bg-surface border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
              />
            </div>

            {['all', 'tank', 'reservoir', 'river'].map((key) => {
              const labelMap = {
                all: t.water.filterAll,
                tank: t.water.filterTank,
                reservoir: t.water.filterReservoir,
                river: t.water.filterRiver,
              };
              const active = typeFilter === key;
              return (
                <button
                  key={key}
                  onClick={() => setTypeFilter(key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                    active
                      ? 'bg-primary text-primary-fg border-primary'
                      : 'bg-surface text-muted border-border hover:text-text'
                  }`}
                >
                  {labelMap[key]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((wb) => (
            <WaterBodyCard key={wb.id} wb={wb} t={t} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}
