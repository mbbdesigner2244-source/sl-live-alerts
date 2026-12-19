import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SRI_LANKA_WATER_BODIES } from './data/sriLankaWaterBodies';
import { loadAlertsFeed, loadWaterLevels, loadNewsFeed } from './services/alertsService';
import { fetchLiveWeather } from './services/weatherService';
import { fetchBatchDischarge } from './services/floodService';
import { evaluateAndNotifyAlerts } from './services/notificationService';
import { getNearestWaterBodies, computeFloodImpact } from './utils/geo';

import Header from './components/Header';
import BottomNav from './components/BottomNav';
import LocationBar from './components/LocationBar';
import LocationPromptBanner from './components/LocationPromptBanner';
import HighRiskBanner from './components/HighRiskBanner';
import StatsStrip from './components/StatsStrip';
import AlertsFeed from './components/AlertsFeed';
import NewsSection from './components/NewsSection';
import WaterWeatherSection from './components/WaterWeatherSection';
import LiveMapSection from './components/LiveMapSection';
import EmergencyPage from './components/EmergencyPage';
import StatusPosterModal from './components/StatusPosterModal';
import ArticleReaderModal from './components/ArticleReaderModal';
import InstallModal from './components/InstallModal';
import Footer from './components/Footer';

function DashboardShell() {
  const { activeTab, coords, districtId, lang } = useApp();

  const [alerts, setAlerts] = useState([]);
  const [news, setNews] = useState({ local: [], international: [] });
  const [highRiskBanner, setHighRiskBanner] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [waterMap, setWaterMap] = useState({});
  const [gloFasMap, setGloFasMap] = useState({});
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load alerts, water levels, and news JSON feeds
  const loadFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [alertRes, waterRes, newsRes] = await Promise.all([
        loadAlertsFeed(),
        loadWaterLevels(),
        loadNewsFeed(),
      ]);
      const loadedAlerts = alertRes.alerts || [];
      setAlerts(loadedAlerts);
      setWaterMap(waterRes.waterBodies || {});
      setNews(newsRes || { local: [], international: [] });
      setLastUpdated(alertRes.updatedAt || waterRes.updatedAt || new Date().toISOString());

      const { highRiskBanner: banner } = evaluateAndNotifyAlerts(loadedAlerts, districtId, lang);
      setHighRiskBanner(banner);
    } finally {
      setIsRefreshing(false);
    }
  }, [districtId, lang]);

  useEffect(() => {
    loadFeeds();
    const interval = setInterval(loadFeeds, 5 * 60 * 1000);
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

  // Merge 48 water bodies + water_levels.json + live GloFAS discharge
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

  // Fetch live GloFAS for nearest 3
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
    let rank = 0;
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
      <LocationPromptBanner />
      <HighRiskBanner alert={highRiskBanner} />
      <BottomNav counts={{ alerts: alerts.length, highWater: highWaterCount }} />
      <LocationBar lastUpdated={lastUpdated} />
      <StatsStrip
        alerts={alerts}
        waterList={enrichedWaterBodies}
        weather={weather}
        highestNearRisk={highestNearRisk}
      />

      <main className="flex-1 w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-5 space-y-6">
        {activeTab === 'feed' && <AlertsFeed alerts={alerts} />}
        {activeTab === 'news' && <NewsSection news={news} />}
        {activeTab === 'water' && (
          <WaterWeatherSection
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            onRetryWeather={loadWeather}
            nearestThree={nearestThree}
            allWaterBodies={enrichedWaterBodies}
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
      <ArticleReaderModal />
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
