import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SRI_LANKA_WATER_BODIES } from './data/sriLankaWaterBodies';
import { loadAlertsFeed, loadWaterLevels } from './services/alertsService';
import { fetchLiveWeather } from './services/weatherService';
import { fetchBatchDischarge } from './services/floodService';
import { getNearestWaterBodies, computeFloodImpact } from './utils/geo';

import Header from './components/Header';
import EmergencyTicker from './components/EmergencyTicker';
import NavigationTabs from './components/NavigationTabs';
import LocationBar from './components/LocationBar';
import StatsStrip from './components/StatsStrip';
import AlertsFeed from './components/AlertsFeed';
import WaterRiskSection from './components/WaterRiskSection';
import WeatherDashboard from './components/WeatherDashboard';
import LiveMapSection from './components/LiveMapSection';
import EmergencyPage from './components/EmergencyPage';
import FloatingSOSButton from './components/FloatingSOSButton';
import StatusPosterModal from './components/StatusPosterModal';
import InstallModal from './components/InstallModal';
import Footer from './components/Footer';

function DashboardShell() {
  const { activeTab, setActiveTab, coords } = useApp();

  const [alerts, setAlerts] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [waterMap, setWaterMap] = useState({});
  const [gloFasMap, setGloFasMap] = useState({});
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load alerts & water levels JSON feeds
  const loadFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [alertRes, waterRes] = await Promise.all([loadAlertsFeed(), loadWaterLevels()]);
      setAlerts(alertRes.alerts || []);
      setWaterMap(waterRes.waterBodies || {});
      setLastUpdated(alertRes.updatedAt || waterRes.updatedAt || new Date().toISOString());
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeeds();
    const interval = setInterval(loadFeeds, 5 * 60 * 1000); // auto check every 5 min
    return () => clearInterval(interval);
  }, [loadFeeds]);

  // Fetch live Open-Meteo Weather when coordinates change
  const loadWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(false);
    try {
      const data = await fetchLiveWeather(coords.lat, coords.lng);
      setWeather(data);
    } catch {
      setWeatherError(true);
    } finally {
      setWeatherLoading(false);
    }
  }, [coords.lat, coords.lng]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  // Merge static metadata (47 bodies) + water_levels.json + live GloFAS discharge
  const enrichedWaterBodies = useMemo(() => {
    return SRI_LANKA_WATER_BODIES.map((wb) => {
      const jsonRow = waterMap[wb.id] || {};
      const liveFlow = gloFasMap[wb.id];
      const dischargeM3s =
        liveFlow?.live && liveFlow.currentM3s != null
          ? liveFlow.currentM3s
          : jsonRow.dischargeM3s ?? wb.normalFlowM3s;

      return {
        ...wb,
        levelPct: jsonRow.levelPct ?? 55,
        spillStatus: jsonRow.spillStatus ?? 'closed',
        gatesOpenCount: jsonRow.gatesOpenCount ?? 0,
        trend: liveFlow?.live ? liveFlow.trend : jsonRow.trend ?? 'steady',
        dischargeM3s,
        liveGloFas: Boolean(liveFlow?.live),
      };
    });
  }, [waterMap, gloFasMap]);

  // Top 3 nearest via Haversine distance
  const nearestThree = useMemo(
    () => getNearestWaterBodies(coords.lat, coords.lng, enrichedWaterBodies, 3),
    [coords.lat, coords.lng, enrichedWaterBodies]
  );

  // Fetch live Open-Meteo Flood API (GloFAS) for the nearest 3 bodies
  const nearestIdsKey = nearestThree.map((w) => w.id).join(',');
  useEffect(() => {
    if (!nearestThree.length) return;
    let cancelled = false;
    fetchBatchDischarge(nearestThree).then((results) => {
      if (!cancelled) {
        setGloFasMap((prev) => ({ ...prev, ...results }));
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearestIdsKey]);

  const highestNearRisk = useMemo(() => {
    let rank = 0; // 0 normal, 1 watch, 2 critical
    for (const wb of nearestThree) {
      const imp = computeFloodImpact({
        levelPct: wb.levelPct,
        spillStatus: wb.spillStatus,
        dischargeM3s: wb.dischargeM3s,
        normalFlowM3s: wb.normalFlowM3s,
        distanceKm: wb.distanceKm,
      });
      if (imp === 'critical') rank = 2;
      else if (imp === 'watch' && rank < 2) rank = 1;
    }
    return rank === 2 ? 'critical' : rank === 1 ? 'watch' : 'normal';
  }, [nearestThree]);

  const highWaterCount = useMemo(
    () => enrichedWaterBodies.filter((w) => w.spillStatus === 'open' || w.levelPct >= 85).length,
    [enrichedWaterBodies]
  );

  const handleRefreshAll = async () => {
    await Promise.all([loadFeeds(), loadWeather()]);
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col">
      <Header onRefresh={handleRefreshAll} isRefreshing={isRefreshing || weatherLoading} />
      <EmergencyTicker
        alerts={alerts}
        onSelect={() => {
          setActiveTab('feed');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <NavigationTabs counts={{ alerts: alerts.length, highWater: highWaterCount }} />
      <LocationBar lastUpdated={lastUpdated} />
      <StatsStrip
        alerts={alerts}
        waterList={enrichedWaterBodies}
        weather={weather}
        highestNearRisk={highestNearRisk}
      />

      <main className="flex-1 w-full max-w-7xl min-w-0 mx-auto px-3 sm:px-6 pt-5 space-y-6">
        {activeTab === 'feed' && <AlertsFeed alerts={alerts} />}
        {activeTab === 'water' && (
          <WaterRiskSection nearestThree={nearestThree} allWaterBodies={enrichedWaterBodies} />
        )}
        {activeTab === 'weather' && (
          <WeatherDashboard
            weather={weather}
            loading={weatherLoading}
            error={weatherError}
            onRetry={loadWeather}
          />
        )}
        {activeTab === 'map' && (
          <LiveMapSection
            waterList={enrichedWaterBodies}
            alerts={alerts}
            nearestThree={nearestThree}
          />
        )}
        {activeTab === 'emergency' && <EmergencyPage />}
      </main>

      <Footer lastUpdated={lastUpdated} />
      <FloatingSOSButton />
      <StatusPosterModal />
      <InstallModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardShell />
    </AppProvider>
  );
}
