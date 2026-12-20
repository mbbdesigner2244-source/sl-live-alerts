import React from 'react';
import { Bell, ShieldAlert, Waves, ThermometerSun, Droplets } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CardSnowDrift } from './SnowCap';

export default React.memo(function StatsStrip({ alerts, waterCounts, weather, highestNearRisk }) {
  const { t, setActiveTab } = useApp();

  const criticalCount = (alerts || []).filter(
    (a) => a.severity === 'critical' || a.severity === 'high'
  ).length;
  const highWaterCount = waterCounts?.spilling ?? 0;

  const riskBadge =
    highestNearRisk === 'critical'
      ? { label: t.water.riskCritical, color: 'text-danger' }
      : highestNearRisk === 'watch'
      ? { label: t.water.riskWatch, color: 'text-warning' }
      : { label: t.water.riskNormal, color: 'text-success' };

  const cards = [
    {
      label: t.stats.activeAlerts,
      value: alerts?.length ?? 0,
      icon: Bell,
      tone: 'text-primary',
      onClick: () => setActiveTab('feed'),
    },
    {
      label: t.stats.criticalAlerts,
      value: criticalCount,
      icon: ShieldAlert,
      tone: 'text-danger',
      onClick: () => setActiveTab('feed'),
    },
    {
      label: t.stats.overflowing,
      value: highWaterCount,
      icon: Waves,
      tone: 'text-warning',
      onClick: () => setActiveTab('weather'),
    },
    {
      label: t.stats.myWeather,
      value: weather ? `${weather.current.temp}°C` : '—',
      sub: weather
        ? weather.current.isRainingNow
          ? t.weather.rainingNow
          : t.weather.dryNow
        : '',
      icon: weather?.current?.isRainingNow ? Droplets : ThermometerSun,
      tone: weather?.current?.isRainingNow ? 'text-info' : 'text-accent',
      onClick: () => setActiveTab('weather'),
    },
    {
      label: t.stats.waterRisk,
      value: riskBadge.label,
      icon: Waves,
      tone: riskBadge.color,
      compactText: true,
      onClick: () => setActiveTab('weather'),
    },
  ];

  return (
    <section className="w-full min-w-0">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          const variants = ['left-heavy', 'center-mound', 'right-heavy'];
          return (
            <button
              key={idx}
              onClick={c.onClick}
              className={`snow-cap-card card-border text-left rounded-2xl bg-surface border border-border p-3 hover:border-primary/50 hover:bg-surface-elevated transition-all group ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <CardSnowDrift variant={variants[idx % variants.length]} />
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-semibold text-muted truncate">{c.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${c.tone} group-hover:scale-110 transition-transform`} />
              </div>
              <div
                className={`font-extrabold leading-tight truncate ${c.tone} ${
                  c.compactText ? 'text-xs sm:text-sm pt-1' : 'text-xl sm:text-2xl font-mono'
                }`}
              >
                {c.value}
              </div>
              {c.sub && <div className="text-[10px] font-semibold text-muted mt-0.5 truncate">{c.sub}</div>}
            </button>
          );
        })}
      </div>
    </section>
  );
});
