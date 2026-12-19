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
  nearestThree,
  allWaterBodies,
  alerts,
}) {
  const { t } = useApp();
  const [subTab, setSubTab] = useState('weather'); // 'weather' | 'water' | 'map'

  return (
    <section className="space-y-4">
      {/* Clean 3-Sub-Tab Segmented Control */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface border border-border max-w-xl shadow-sm">
        <button
          onClick={() => setSubTab('weather')}
          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all min-w-0 ${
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
          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all min-w-0 ${
            subTab === 'water'
              ? 'bg-primary text-primary-fg shadow-sm'
              : 'text-muted hover:text-text'
          }`}
        >
          <Waves className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.waterWeather.waterTab}</span>
        </button>

        <button
          onClick={() => setSubTab('map')}
          className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition-all min-w-0 ${
            subTab === 'map'
              ? 'bg-primary text-primary-fg shadow-sm'
              : 'text-muted hover:text-text'
          }`}
        >
          <MapIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.waterWeather.mapTab}</span>
        </button>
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
        <WaterRiskSection nearestThree={nearestThree} allWaterBodies={allWaterBodies} />
      ) : (
        <LiveMapSection waterList={allWaterBodies} alerts={alerts} nearestThree={nearestThree} />
      )}
    </section>
  );
}
