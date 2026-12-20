import React, { useState } from 'react';
import { CloudSun, Waves, Map as MapIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import WeatherDashboard from './WeatherDashboard';
import WaterRiskSection from './WaterRiskSection';
import LiveMapSection from './LiveMapSection';

export default function WaterWeatherSection({
  weather,
  aqi,
  weatherLoading,
  weatherError,
  onRetryWeather,
  waterData,
  nearestThree,
  allWaterBodies,
  alerts,
}) {
  const { lang } = useApp();
  const [subTab, setSubTab] = useState('weather'); // 'weather' | 'water' | 'map'

  const labels = {
    weather: lang === 'si' ? 'කාලගුණ' : lang === 'ta' ? 'வானிலை' : 'Weather',
    water: lang === 'si' ? 'ජල මට්ටම' : lang === 'ta' ? 'நீர்நிலை' : 'Water',
    map: lang === 'si' ? 'සිතියම' : lang === 'ta' ? 'வரைபடம்' : 'Map',
  };

  return (
    <section className="space-y-4">
      {/* 100% Solid Opaque Sticky Sub-Tab Bar (Zero Truncation, Zero Reflow) */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface-elevated border border-border max-w-xl">
          <button
            onClick={() => setSubTab('weather')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-95 ${
              subTab === 'weather'
                ? 'bg-primary text-primary-fg'
                : 'text-muted hover:text-text'
            }`}
          >
            <CloudSun className="w-4 h-4 shrink-0" />
            <span>{labels.weather}</span>
          </button>

          <button
            onClick={() => setSubTab('water')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-95 ${
              subTab === 'water'
                ? 'bg-primary text-primary-fg'
                : 'text-muted hover:text-text'
            }`}
          >
            <Waves className="w-4 h-4 shrink-0" />
            <span>{labels.water}</span>
          </button>

          <button
            onClick={() => setSubTab('map')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-95 ${
              subTab === 'map'
                ? 'bg-primary text-primary-fg'
                : 'text-muted hover:text-text'
            }`}
          >
            <MapIcon className="w-4 h-4 shrink-0" />
            <span>{labels.map}</span>
          </button>
        </div>
      </div>

      {subTab === 'weather' ? (
        <WeatherDashboard
          weather={weather}
          aqi={aqi}
          loading={weatherLoading}
          error={weatherError}
          onRetry={onRetryWeather}
        />
      ) : subTab === 'water' ? (
        <WaterRiskSection waterData={waterData} />
      ) : (
        <LiveMapSection waterList={allWaterBodies} alerts={alerts} nearestThree={nearestThree} />
      )}
    </section>
  );
}
