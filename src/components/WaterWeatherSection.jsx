import React, { useState } from 'react';
import { CloudSun, Waves } from 'lucide-react';
import { useApp } from '../context/AppContext';
import WeatherDashboard from './WeatherDashboard';
import WaterRiskSection from './WaterRiskSection';

export default function WaterWeatherSection({
  weather,
  weatherLoading,
  weatherError,
  onRetryWeather,
  nearestThree,
  allWaterBodies,
}) {
  const { t } = useApp();
  const [subTab, setSubTab] = useState('weather'); // 'weather' | 'water'

  return (
    <section className="space-y-4">
      {/* Clean Apple-style Segmented Switch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-surface border border-border max-w-md shadow-sm">
        <button
          onClick={() => setSubTab('weather')}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === 'weather'
              ? 'bg-primary text-primary-fg shadow-sm'
              : 'text-muted hover:text-text'
          }`}
        >
          <CloudSun className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.waterWeather.weatherTab}</span>
        </button>

        <button
          onClick={() => setSubTab('water')}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            subTab === 'water'
              ? 'bg-primary text-primary-fg shadow-sm'
              : 'text-muted hover:text-text'
          }`}
        >
          <Waves className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.waterWeather.waterTab}</span>
        </button>
      </div>

      {subTab === 'weather' ? (
        <WeatherDashboard
          weather={weather}
          loading={weatherLoading}
          error={weatherError}
          onRetry={onRetryWeather}
        />
      ) : (
        <WaterRiskSection nearestThree={nearestThree} allWaterBodies={allWaterBodies} />
      )}
    </section>
  );
}
