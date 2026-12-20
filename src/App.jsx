import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import {
  loadRealWaterLevels,
  buildRealAlertsFromWater,
  loadLotteryFeed,
  loadLiveFeed,
} from './services/alertsService';
import { fetchLiveWeather, fetchLiveAqi } from './services/weatherService';
import { evaluateAndNotifyAlerts } from './services/notificationService';
import { haversineKm } from './utils/geo';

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

  const [waterData, setWaterData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [news, setNews] = useState({ local: [], international: [] });
  const [sports, setSports] = useState({ liveMatch: null, scoreboards: {}, articles: [] });
  const [lottery, setLottery] = useState({ lastUpdated: '', draws: [] });
  const [newsInitialRegion, setNewsInitialRegion] = useState('local');
  const [highRiskBanner, setHighRiskBanner] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [weather, setWeather] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [realWater, lotteryRes, liveRes] = await Promise.all([
        loadRealWaterLevels(),
        loadLotteryFeed(),
        loadLiveFeed(lang),
      ]);

      setWaterData(realWater);
      const realAlerts = buildRealAlertsFromWater(realWater);
      setAlerts(realAlerts);

      if (liveRes?.news) {
        setNews({
          local: liveRes.news.local || [],
          international: liveRes.news.international || [],
        });
      }

      const liveCricket = liveRes?.sports?.scoreboards?.cricket?.[0];
      setSports({
        liveMatch: liveCricket
          ? {
              active: true,
              series: { si: 'ESPNcricinfo සජීවී ක්‍රිකට්', en: 'ESPNcricinfo Live Cricket', ta: 'ESPNcricinfo நேரலை' },
              teamA: liveCricket.teamA,
              scoreA: liveCricket.scoreA,
              teamB: liveCricket.teamB,
              scoreB: liveCricket.scoreB,
              status: { si: liveCricket.status, en: liveCricket.status, ta: liveCricket.status },
            }
          : null,
        scoreboards: liveRes?.sports?.scoreboards || {},
        articles: liveRes?.sports?.articles || [],
      });

      setLottery(lotteryRes || { lastUpdated: '', draws: [] });
      setLastUpdated(realWater?.newestReading || realWater?.generatedAt || liveRes?.updatedAt || new Date().toISOString());

      const { highRiskBanner: banner } = evaluateAndNotifyAlerts(realAlerts, districtId, lang);
      setHighRiskBanner(banner);
    } finally {
      setIsRefreshing(false);
    }
  }, [districtId, lang]);

  useEffect(() => {
    loadFeeds();
    const interval = setInterval(loadFeeds, 2 * 60 * 1000);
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

  // Nearest 3 real waterlevels.lk river stations for map & risk badge
  const nearestThree = useMemo(() => {
    const stations = waterData?.stations || [];
    return [...stations]
      .filter((s) => s.latitude && s.longitude)
      .map((s) => ({
        ...s,
        lat: s.latitude,
        lng: s.longitude,
        name: { si: `${s.river} (${s.station})`, en: `${s.river} (${s.station})`, ta: `${s.river} (${s.station})` },
        levelPct: s.marks?.major ? Math.min(100, Math.round((s.level / s.marks.major) * 100)) : 50,
        spillStatus: ['alert', 'minor', 'major'].includes(s.status) ? 'open' : s.status === 'watch' ? 'partial' : 'closed',
        distanceKm: haversineKm(coords.lat, coords.lng, s.latitude, s.longitude),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [waterData, coords.lat, coords.lng]);

  const mapWaterList = useMemo(() => {
    return (waterData?.stations || [])
      .filter((s) => s.latitude && s.longitude)
      .map((s) => ({
        ...s,
        lat: s.latitude,
        lng: s.longitude,
        name: { si: `${s.river} (${s.station})`, en: `${s.river} (${s.station})`, ta: `${s.river} (${s.station})` },
        levelPct: s.marks?.major ? Math.min(100, Math.round((s.level / s.marks.major) * 100)) : 45,
        spillStatus: ['alert', 'minor', 'major'].includes(s.status) ? 'open' : s.status === 'watch' ? 'partial' : 'closed',
        normalFlowM3s: s.marks?.alert || 10,
      }));
  }, [waterData]);

  const highestNearRisk = useMemo(() => {
    if (nearestThree.some((s) => ['alert', 'minor', 'major'].includes(s.status))) return 'critical';
    if (nearestThree.some((s) => s.status === 'watch')) return 'watch';
    return 'normal';
  }, [nearestThree]);

  const spillingCount = waterData?.counts?.spilling ?? 0;

  const aiContextSummary = useMemo(() => {
    const spillingNames = (waterData?.spillingReservoirs || [])
      .slice(0, 8)
      .map((r) => `${r.name} (${r.district}, ${r.storagePercent}%)`)
      .join(', ');
    const wxText = weather
      ? `Temp: ${weather.current.temp}°C, Rain: ${weather.current.isRainingNow ? 'Yes' : 'No'}, Humidity: ${weather.current.humidity}%, AQI: ${aqi?.aqi ?? 'N/A'}`
      : 'N/A';
    return (
      `Location: ${localityName || activeDistrict.name.en}\n` +
      `Weather: ${wxText}\n` +
      `Spilling Reservoirs (${spillingCount}): ${spillingNames || 'None'}\n` +
      `Active River Flood Alerts: ${waterData?.counts?.alertStations ?? 0}`
    );
  }, [waterData, spillingCount, weather, aqi, localityName, activeDistrict]);

  const handleRefreshAll = async () => {
    await Promise.all([loadFeeds(), loadWeather()]);
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col">
      <Header
        onRefresh={handleRefreshAll}
        isRefreshing={isRefreshing || weatherLoading}
        counts={{ alerts: alerts.length, highWater: spillingCount }}
      />
      <LocationPromptBanner />
      <HighRiskBanner alert={highRiskBanner} />
      <LocationBar lastUpdated={lastUpdated} />
      <StatsStrip
        alerts={alerts}
        waterCounts={waterData?.counts}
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
            {alerts.length === 0 ? (
              <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/30 p-5 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                    {lang === 'si'
                      ? '✅ දැනට ප්‍රධාන ගංවතුර අවදානමක් නැත'
                      : lang === 'ta'
                      ? '✅ தற்போது பெரிய வெள்ள அபாயம் இல்லை'
                      : '✅ No major flood warnings right now'}
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    Data: Department of Irrigation, Sri Lanka via waterlevels.lk
                  </p>
                </div>
              </div>
            ) : (
              <AlertsFeed alerts={alerts} />
            )}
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
            waterData={waterData}
            nearestThree={nearestThree}
            allWaterBodies={mapWaterList}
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
