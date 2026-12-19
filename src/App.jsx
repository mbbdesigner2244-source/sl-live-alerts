import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SRI_LANKA_WATER_BODIES } from './data/sriLankaWaterBodies';
import {
  loadAlertsFeed,
  loadWaterLevels,
  loadNewsFeed,
  loadSportsFeed,
  loadLotteryFeed,
  loadLiveFeed,
} from './services/alertsService';
import { fetchLiveWeather, fetchLiveAqi } from './services/weatherService';
import { fetchBatchDischarge } from './services/floodService';
import { evaluateAndNotifyAlerts } from './services/notificationService';
import { getNearestWaterBodies, computeFloodImpact } from './utils/geo';

import Header from './components/Header';
import LocationBar from './components/LocationBar';
import LocationPromptBanner from './components/LocationPromptBanner';
import HighRiskBanner from './components/HighRiskBanner';
import StatsStrip from './components/StatsStrip';
import CricketScoreBar from './components/CricketScoreBar';
import CommunityPulse from './components/CommunityPulse';
import AlertsFeed from './components/AlertsFeed';
import NewsSection from './components/NewsSection';
import WaterWeatherSection from './components/WaterWeatherSection';
import ServicesHubSection from './components/ServicesHubSection';
import EmergencyPage from './components/EmergencyPage';
import StatusPosterModal from './components/StatusPosterModal';
import ArticleReaderModal from './components/ArticleReaderModal';
import CommentsModal from './components/CommentsModal';
import AiAssistant from './components/AiAssistant';
import InstallModal from './components/InstallModal';
import Footer from './components/Footer';

function DashboardShell() {
  const { activeTab, setActiveTab, coords, localityName, activeDistrict, districtId, lang } = useApp();

  const [alerts, setAlerts] = useState([]);
  const [news, setNews] = useState({ local: [], international: [] });
  const [sports, setSports] = useState({ liveMatch: null, scoreboards: {}, articles: [] });
  const [lottery, setLottery] = useState({ lastUpdated: '', draws: [] });
  const [newsInitialRegion, setNewsInitialRegion] = useState('local');
  const [highRiskBanner, setHighRiskBanner] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [waterMap, setWaterMap] = useState({});
  const [gloFasMap, setGloFasMap] = useState({});
  const [weather, setWeather] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [alertRes, waterRes, newsRes, sportsRes, lotteryRes, liveRes] = await Promise.all([
        loadAlertsFeed(),
        loadWaterLevels(),
        loadNewsFeed(),
        loadSportsFeed(),
        loadLotteryFeed(),
        loadLiveFeed(lang),
      ]);
      const loadedAlerts = alertRes.alerts || [];
      setAlerts(loadedAlerts);
      setWaterMap(waterRes.waterBodies || {});

      // Merge real-time Netlify Function news (30-50+ items) ahead of static trilingual fallback
      if (liveRes?.news) {
        setNews({
          local: [...(newsRes?.local || []), ...(liveRes.news.local || [])],
          international: [...(newsRes?.international || []), ...(liveRes.news.international || [])],
        });
      } else {
        setNews(newsRes || { local: [], international: [] });
      }

      setSports({
        liveMatch: sportsRes?.liveMatch || null,
        scoreboards: liveRes?.sports?.scoreboards || {},
        articles: [...(sportsRes?.articles || []), ...(liveRes?.sports?.articles || [])],
      });

      setLottery(lotteryRes || { lastUpdated: '', draws: [] });
      setLastUpdated(liveRes?.updatedAt || alertRes.updatedAt || waterRes.updatedAt || new Date().toISOString());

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

  const loadWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(false);
    try {
      const [wxData, aqiData] = await Promise.all([
        fetchLiveWeather(coords.lat, coords.lng),
        fetchLiveAqi(coords.lat, coords.lng),
      ]);
      setWeather(wxData);
      setAqi(aqiData);
    } catch {
      setWeatherError(true);
    } finally {
      setWeatherLoading(false);
    }
  }, [coords.lat, coords.lng]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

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

  const nearestThree = useMemo(
    () => getNearestWaterBodies(coords.lat, coords.lng, enrichedWaterBodies, 3),
    [coords.lat, coords.lng, enrichedWaterBodies]
  );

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

  const aiContextSummary = useMemo(() => {
    const topAlerts = alerts.slice(0, 5).map((a) => `- [${a.severity}] ${a.title?.en}`).join('\n');
    const wxText = weather ? `Temp: ${weather.current.temp}°C, Rain: ${weather.current.isRainingNow ? 'Yes' : 'No'}, AQI: ${aqi?.aqi ?? 'N/A'}` : 'N/A';
    return `Location: ${localityName || activeDistrict.name.en}\nWeather: ${wxText}\nTop Alerts:\n${topAlerts}`;
  }, [alerts, weather, aqi, localityName, activeDistrict]);

  const handleRefreshAll = async () => {
    await Promise.all([loadFeeds(), loadWeather()]);
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col">
      <Header
        onRefresh={handleRefreshAll}
        isRefreshing={isRefreshing || weatherLoading}
        counts={{ alerts: alerts.length, highWater: highWaterCount }}
      />
      <LocationPromptBanner />
      <HighRiskBanner alert={highRiskBanner} />
      <LocationBar lastUpdated={lastUpdated} />
      <StatsStrip
        alerts={alerts}
        waterList={enrichedWaterBodies}
        weather={weather}
        highestNearRisk={highestNearRisk}
      />

      <main className="flex-1 w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-5 space-y-5">
        {activeTab === 'feed' && (
          <>
            <CricketScoreBar
              liveMatch={sports?.liveMatch}
              onOpenSports={() => {
                setNewsInitialRegion('sports');
                setActiveTab('news');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <CommunityPulse />
            <AlertsFeed alerts={alerts} />
          </>
        )}
        {activeTab === 'news' && (
          <NewsSection news={news} sports={sports} initialRegion={newsInitialRegion} />
        )}
        {activeTab === 'weather' && (
          <WaterWeatherSection
            weather={weather}
            aqi={aqi}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            onRetryWeather={loadWeather}
            nearestThree={nearestThree}
            allWaterBodies={enrichedWaterBodies}
            alerts={alerts}
          />
        )}
        {activeTab === 'services' && <ServicesHubSection lottery={lottery} sports={sports} />}
        {activeTab === 'emergency' && <EmergencyPage />}
      </main>

      <Footer lastUpdated={lastUpdated} />
      <CommentsModal />
      <AiAssistant contextSummary={aiContextSummary} />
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
