import React from 'react';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudLightning,
  Droplets,
  Wind,
  Thermometer,
  Umbrella,
  Loader2,
  AlertCircle,
  Wind as AqiIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { describeWeatherCode } from '../services/weatherService';

function WeatherIcon({ icon, className = 'w-6 h-6' }) {
  switch (icon) {
    case 'sun':
      return <Sun className={`${className} text-amber-400`} />;
    case 'cloud-sun':
      return <CloudSun className={`${className} text-sky-300`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-cyan-400`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-400`} />;
    case 'heavy-rain':
      return <CloudRainWind className={`${className} text-indigo-400`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-yellow-400`} />;
    default:
      return <Cloud className={`${className} text-slate-400`} />;
  }
}

export default function WeatherDashboard({ weather, aqi, loading, error, onRetry }) {
  const { t, lang, activeDistrict } = useApp();

  if (loading && !weather) {
    return (
      <div className="rounded-2xl bg-surface border border-border p-12 flex flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-semibold">{t.weather.loading}</p>
      </div>
    );
  }

  if (error && !weather) {
    return (
      <div className="rounded-2xl bg-surface border border-danger/40 p-8 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-danger mx-auto" />
        <p className="text-sm text-text font-semibold">{t.weather.error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-bold"
        >
          {t.refresh}
        </button>
      </div>
    );
  }

  if (!weather) return null;

  const { current, hourly, daily } = weather;
  const districtName = pickText(activeDistrict.name, lang);

  return (
    <section className="space-y-4">
      {/* Hero Current Conditions */}
      <div className="card-border rounded-3xl bg-surface border border-border p-5 sm:p-6 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20 blur-3xl"
          style={{
            background: current.isRainingNow ? '#38bdf8' : '#f59e0b',
          }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">
                {t.weather.title}
              </span>
              <span className="text-[11px] text-muted">• {t.weather.poweredBy}</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-surface-elevated border border-border">
                <WeatherIcon icon={current.meta.icon} className="w-12 h-12" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black font-mono text-text">
                    {current.temp}°C
                  </span>
                  <span className="text-sm font-bold text-muted">{districtName}</span>
                </div>
                <p className="text-sm font-semibold text-text/90">
                  {pickText(current.meta.label, lang)}
                </p>
              </div>
            </div>

            {/* Live Rain Status Badge */}
            <div className="pt-1">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold border ${
                  current.isHeavyRain
                    ? 'bg-danger/15 text-danger border-danger/40'
                    : current.isRainingNow
                    ? 'bg-info/15 text-info border-info/40'
                    : 'bg-success/15 text-success border-success/40'
                }`}
              >
                <Umbrella className="w-4 h-4" />
                {current.isHeavyRain
                  ? t.weather.heavyRain
                  : current.isRainingNow
                  ? t.weather.rainingNow
                  : t.weather.dryNow}
                {current.precipitation > 0 && ` • ${current.precipitation} mm`}
              </span>
            </div>
          </div>

          {/* 4 Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              { icon: Thermometer, label: t.weather.feelsLike, value: `${current.feelsLike}°C`, color: 'text-accent' },
              { icon: Droplets, label: t.weather.humidity, value: `${current.humidity}%`, color: 'text-info' },
              { icon: Wind, label: t.weather.wind, value: `${current.windSpeed} km/h`, color: 'text-primary' },
              { icon: CloudRain, label: t.weather.rainAmount, value: `${current.precipitation} mm`, color: 'text-indigo-400' },
            ].map((m, idx) => {
              const Icon = m.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-surface-elevated border border-border px-4 py-3 min-w-[125px]"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted mb-1">
                    <Icon className={`w-3.5 h-3.5 ${m.color}`} />
                    {m.label}
                  </div>
                  <div className="font-mono text-lg font-extrabold text-text">{m.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Air Quality Index (AQI) Card */}
      {aqi && (
        <div className="card-border rounded-2xl bg-surface border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`px-3 py-2 rounded-2xl font-mono text-xl font-black border shrink-0 ${
                aqi.level === 'good'
                  ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : aqi.level === 'moderate'
                  ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/30'
                  : 'bg-danger/12 text-danger border-danger/30'
              }`}
            >
              AQI {aqi.aqi}
            </div>
            <div>
              <div className="text-xs font-extrabold text-text flex items-center gap-1.5">
                <AqiIcon className="w-3.5 h-3.5 text-primary" />
                <span>{t.waterWeather.aqiTitle}</span>
              </div>
              <p className="text-xs text-muted mt-0.5">
                {aqi.level === 'good'
                  ? t.waterWeather.aqiGood
                  : aqi.level === 'moderate'
                  ? t.waterWeather.aqiModerate
                  : aqi.level === 'sensitive'
                  ? t.waterWeather.aqiSensitive
                  : t.waterWeather.aqiUnhealthy}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono text-muted shrink-0">
            <span>PM2.5: <strong className="text-text">{aqi.pm25}</strong></span>
            <span>PM10: <strong className="text-text">{aqi.pm10}</strong></span>
          </div>
        </div>
      )}

      {/* 24-Hour Rain Probability Chart */}
      <div className="card-border w-full max-w-full min-w-0 rounded-2xl bg-surface border border-border p-4 sm:p-5 overflow-hidden">
        <h3 className="text-sm font-extrabold text-text mb-4 flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-primary" />
          {t.weather.hourlyTitle}
        </h3>

        <div className="w-full max-w-full overflow-x-auto no-scrollbar pb-2">
          <div className="flex items-end gap-2 min-w-[760px] h-44 px-1">
            {hourly.map((h, i) => {
              const barH = Math.max(6, h.rainProb);
              const barColor =
                h.rainProb >= 70
                  ? 'bg-danger'
                  : h.rainProb >= 40
                  ? 'bg-info'
                  : 'bg-primary/40';
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-mono font-bold text-text/90">
                    {h.rainProb}%
                  </span>
                  <div className="w-full h-24 rounded-lg bg-surface-elevated flex items-end overflow-hidden border border-border/50">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${barColor}`}
                      style={{ height: `${barH}%` }}
                      title={`${h.hourLabel} • ${h.rainProb}% • ${h.rainMm} mm`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-muted">{h.hourLabel.slice(0, 2)}h</span>
                  <span className="text-[10px] font-bold text-text/80">{h.temp}°</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div className="card-border rounded-2xl bg-surface border border-border p-4 sm:p-5">
        <h3 className="text-sm font-extrabold text-text mb-3">{t.weather.dailyTitle}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {daily.map((d, i) => {
            const meta = describeWeatherCode(d.code);
            const dateObj = new Date(d.date);
            const dayName = dateObj.toLocaleDateString(
              lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-GB',
              { weekday: 'short' }
            );
            return (
              <div
                key={d.date}
                className={`rounded-2xl border p-3 text-center flex flex-col items-center gap-1.5 ${
                  i === 0
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-surface-elevated border-border/70'
                }`}
              >
                <span className="text-xs font-extrabold text-text">{dayName}</span>
                <span className="text-[10px] text-muted font-mono">{d.date.slice(5)}</span>
                <WeatherIcon icon={meta.icon} className="w-7 h-7 my-1" />
                <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold">
                  <span className="text-text">{d.maxTemp}°</span>
                  <span className="text-muted">{d.minTemp}°</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-info">
                  <Droplets className="w-3 h-3" />
                  {d.rainProb}%
                </span>
                {d.rainSum > 0 && (
                  <span className="text-[9px] font-mono text-muted">{d.rainSum} mm</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
