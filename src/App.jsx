import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readSwrCache, getAdaptiveIntervals } from './utils/swrCache';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import {
  loadRealWaterLevels,
  buildRealAlertsFromWater,
  loadLotteryFeed,
  loadLiveFeed,
  loadLiveCricket,
} from './services/alertsService';
import { fetchLiveWeather, fetchLiveAqi } from './services/weatherService';
import { evaluateAndNotifyAlerts } from './services/notificationService';
import {
  notifyBreakingNews,
  notifyCricketAlerts,
  notifyWaterWarning,
  initOneSignalIfConfigured,
} from './utils/liveNotifier';
import { haversineKm } from './utils/geo';

import Header from './components/Header';
import LocationBar from './components/LocationBar';
import LocationPromptBanner from './components/LocationPromptBanner';
import HighRiskBanner from './components/HighRiskBanner';
import StatsStrip from './components/StatsStrip';
import CricketScoreBar from './components/CricketScoreBar';
import CommunityPulse from './components/CommunityPulse';
import AlertsFeed from './components/AlertsFeed';
import ArticleReaderModal from './components/ArticleReaderModal';
import CommentsModal from './components/CommentsModal';
import AiAssistant from './components/AiAssistant';
import NotificationPromptModal from './components/NotificationPromptModal';
import ChristmasSnowfall from './components/ChristmasSnowfall';
import InstallGuideModal from './components/InstallGuideModal';
import LocationPickerModal from './components/LocationPickerModal';
import Footer from './components/Footer';
import { usePwaInstall } from './hooks/usePwaInstall';

const NewsSection = lazy(() => import('./components/NewsSection'));
const WaterWeatherSection = lazy(() => import('./components/WaterWeatherSection'));
const ServicesHubSection = lazy(() => import('./components/ServicesHubSection'));
const EmergencyPage = lazy(() => import('./components/EmergencyPage'));
const StatusPosterModal = lazy(() => import('./components/StatusPosterModal'));

function TabSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-24 rounded-3xl bg-surface border border-border" />
      <div className="h-40 rounded-3xl bg-surface border border-border" />
      <div className="h-28 rounded-3xl bg-surface border border-border" />
    </div>
  );
}

function DashboardShell() {
  const { activeTab, setActiveTab, coords, localityName, activeDistrict, districtId, lang } = useApp();
  const pwa = usePwaInstall();

  const [waterData, setWaterData] = useState(() => readSwrCache('water'));
  const [alerts, setAlerts] = useState(() => {
    const cachedWater = readSwrCache('water');
    return cachedWater ? buildRealAlertsFromWater(cachedWater) : [];
  });
  const [news, setNews] = useState(() => {
    const cached = readSwrCache(`live_feed_${lang}`);
    return cached?.news
      ? { local: cached.news.local || [], international: cached.news.international || [] }
      : { local: [], international: [] };
  });
  const [pendingNews, setPendingNews] = useState({ local: [], international: [] });
  const [sports, setSports] = useState(() => {
    const cachedFeed = readSwrCache(`live_feed_${lang}`);
    const cachedCricket = readSwrCache('cricket');
    const cricketMatches = cachedCricket?.matches || cachedFeed?.sports?.scoreboards?.cricket || [];
    const top = cricketMatches[0];
    return {
      liveMatch: top
        ? {
            active: true,
            series: { si: top.format || 'සජීවී ක්‍රිකට්', en: top.format || 'Live Cricket', ta: top.format || 'நேரலை கிரிக்கெட்' },
            teamA: top.teamA,
            scoreA: top.scoreA,
            teamB: top.teamB,
            scoreB: top.scoreB,
            status: { si: top.status || '', en: top.status || '', ta: top.status || '' },
          }
        : null,
      scoreboards: { ...(cachedFeed?.sports?.scoreboards || {}), ...(cricketMatches.length ? { cricket: cricketMatches } : {}) },
      articles: cachedFeed?.sports?.articles || [],
    };
  });
  const lastCricketSigRef = useRef('');
  const lastNewsSigRef = useRef('');
  const [lottery, setLottery] = useState({ lastUpdated: '', draws: [] });
  const [newsInitialRegion, setNewsInitialRegion] = useState('local');
  const [highRiskBanner, setHighRiskBanner] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [weather, setWeather] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const applyCricketMatches = useCallback((matches) => {
    if (!Array.isArray(matches) || matches.length === 0) return;
    const top = matches[0];
    // No-Op State Guard: skip React re-render if score signature is unchanged
    const sig = `${matches.length}|${top.teamA}:${top.scoreA}|${top.teamB}:${top.scoreB}|${top.status}|${top.bottomText?.en || ''}`;
    if (sig === lastCricketSigRef.current) return;
    lastCricketSigRef.current = sig;

    setSports((prev) => ({
      ...prev,
      liveMatch: {
        active: true,
        series: {
          si: top.format || 'සජීවී ක්‍රිකට්',
          en: top.format || 'Live Cricket',
          ta: top.format || 'நேரலை கிரிக்கெட்',
        },
        teamA: top.teamA,
        scoreA: top.scoreA,
        teamB: top.teamB,
        scoreB: top.scoreB,
        status: { si: top.status || '', en: top.status || '', ta: top.status || '' },
      },
      scoreboards: { ...prev.scoreboards, cricket: matches },
    }));
  }, []);

  const refreshLiveCricket = useCallback(async () => {
    if (document.visibilityState !== 'visible') return;
    const data = await loadLiveCricket();
    if (data?.matches?.length) applyCricketMatches(data.matches);
  }, [applyCricketMatches]);

  const normalizeNewsKey = (it) =>
    String(it?.title?.en || it?.title?.si || it?.id || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '')
      .slice(0, 48);

  const refreshLiveNews = useCallback(async () => {
    if (document.hidden || !navigator.onLine) return;
    const liveRes = await loadLiveFeed(lang);
    if (!liveRes) return;
    const newsSig = `${liveRes.updatedAt || ''}|${liveRes.news?.local?.length || 0}|${liveRes.news?.local?.[0]?.id || ''}|${liveRes.news?.international?.[0]?.id || ''}`;
    if (newsSig === lastNewsSigRef.current) return;
    lastNewsSigRef.current = newsSig;

    if (liveRes?.news) {
      // Zero-banner instant auto-inject: prepend genuinely new stories without blinking or erasing older items
      setNews((current) => {
        const localSeen = new Set(current.local.map(normalizeNewsKey));
        const globalSeen = new Set(current.international.map(normalizeNewsKey));
        const newLocal = (liveRes.news.local || []).filter((it) => !localSeen.has(normalizeNewsKey(it)));
        const newGlobal = (liveRes.news.international || []).filter((it) => !globalSeen.has(normalizeNewsKey(it)));
        if (current.local.length === 0 && current.international.length === 0) {
          return {
            local: liveRes.news.local || [],
            international: liveRes.news.international || [],
          };
        }
        if (newLocal.length === 0 && newGlobal.length === 0) return current;
        return {
          local: [...newLocal, ...current.local].slice(0, 60),
          international: [...newGlobal, ...current.international].slice(0, 35),
        };
      });
    }
    if (liveRes?.sports) {
      setSports((prev) => ({
        ...prev,
        scoreboards: { ...prev.scoreboards, ...(liveRes.sports.scoreboards || {}) },
        articles: liveRes.sports.articles?.length ? liveRes.sports.articles : prev.articles,
      }));
    }
  }, [lang]);

  const applyPendingNews = useCallback((region) => {
    setPendingNews((prev) => {
      const incoming = region === 'international' ? prev.international : prev.local;
      if (incoming.length > 0) {
        setNews((cur) => ({
          ...cur,
          [region]: [...incoming, ...(cur[region] || [])],
        }));
      }
      return { ...prev, [region]: [] };
    });
  }, []);

  const loadFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [realWater, lotteryRes, liveRes, cricketRes] = await Promise.all([
        loadRealWaterLevels(),
        loadLotteryFeed(),
        loadLiveFeed(lang),
        loadLiveCricket(),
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

      if (liveRes?.sports) {
        setSports((prev) => ({
          ...prev,
          scoreboards: liveRes.sports.scoreboards || prev.scoreboards,
          articles: liveRes.sports.articles || prev.articles,
        }));
      }

      if (cricketRes?.matches?.length) {
        applyCricketMatches(cricketRes.matches);
      } else if (liveRes?.sports?.scoreboards?.cricket?.length) {
        applyCricketMatches(liveRes.sports.scoreboards.cricket);
      }

      setLottery(lotteryRes || { lastUpdated: '', draws: [] });
      setLastUpdated(realWater?.newestReading || realWater?.generatedAt || liveRes?.updatedAt || new Date().toISOString());

      if (liveRes?.news?.local?.length) {
        notifyBreakingNews(liveRes.news.local, lang);
      }
      if (cricketRes?.matches?.length) {
        notifyCricketAlerts(cricketRes.matches, lang);
      }
      if (realWater) {
        notifyWaterWarning(realWater, lang);
      }

      const { highRiskBanner: banner } = evaluateAndNotifyAlerts(realAlerts, districtId, lang);
      setHighRiskBanner(banner);
    } finally {
      setIsRefreshing(false);
    }
  }, [districtId, lang, applyCricketMatches]);

  useEffect(() => {
    initOneSignalIfConfigured();
    loadFeeds();

    let cancelled = false;
    let waterTimeout = null;
    let newsTimeout = null;
    let cricketTimeout = null;

    const scheduleWater = () => {
      if (cancelled) return;
      const { waterMs } = getAdaptiveIntervals();
      waterTimeout = setTimeout(async () => {
        if (!cancelled && !document.hidden && navigator.onLine) {
          await loadFeeds();
        }
        scheduleWater();
      }, waterMs);
    };

    const scheduleNews = () => {
      if (cancelled) return;
      const { newsMs } = getAdaptiveIntervals();
      newsTimeout = setTimeout(async () => {
        if (!cancelled && !document.hidden && navigator.onLine) {
          await refreshLiveNews();
        }
        scheduleNews();
      }, newsMs);
    };

    const scheduleCricket = () => {
      if (cancelled) return;
      const { cricketMs } = getAdaptiveIntervals();
      cricketTimeout = setTimeout(async () => {
        if (!cancelled && !document.hidden && navigator.onLine) {
          await refreshLiveCricket();
        }
        scheduleCricket();
      }, cricketMs);
    };

    scheduleWater();
    scheduleNews();
    scheduleCricket();

    return () => {
      cancelled = true;
      if (waterTimeout) clearTimeout(waterTimeout);
      if (newsTimeout) clearTimeout(newsTimeout);
      if (cricketTimeout) clearTimeout(cricketTimeout);
    };
  }, [loadFeeds, refreshLiveNews, refreshLiveCricket]);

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
    const wxTimer = setInterval(() => {
      if (document.visibilityState === 'visible') loadWeather();
    }, 2 * 60 * 1000);
    return () => clearInterval(wxTimer);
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

  const criticalAlertCount = useMemo(
    () => (alerts || []).filter((a) => a.severity === 'critical' || a.severity === 'high').length,
    [alerts]
  );

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col">
      <ChristmasSnowfall />
      <Header
        onRefresh={handleRefreshAll}
        isRefreshing={isRefreshing || weatherLoading}
        counts={{ alerts: alerts.length, highWater: spillingCount }}
        isInstalled={pwa.isInstalled}
        onInstallClick={pwa.promptInstall}
        onOpenLocation={() => setLocationModalOpen(true)}
      />
      <LocationPromptBanner />
      <HighRiskBanner alert={highRiskBanner} />

      <main className="flex-1 w-full max-w-6xl min-w-0 mx-auto px-3.5 sm:px-6 pt-3.5 pb-28 space-y-4">
        {/* TAB 1 (Default Home): Ultra-clean Global News Feed with optional 1-line Live Ticker */}
        {activeTab === 'news' && (sports?.liveMatch?.active || criticalAlertCount > 0) && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {sports?.liveMatch?.active && (
              <button
                type="button"
                onClick={() => {
                  setNewsInitialRegion('sports');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-[11px] font-bold text-text hover:border-primary/50 shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono">
                  {sports.liveMatch.teamA} {sports.liveMatch.scoreA} vs {sports.liveMatch.teamB} {sports.liveMatch.scoreB}
                </span>
              </button>
            )}
            {criticalAlertCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('feed')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-danger/10 border border-danger/25 text-[11px] font-extrabold text-danger shrink-0"
              >
                <span>
                  {lang === 'si'
                    ? `⚠️ අධි අවදානම් දැනුම්දීම් ${criticalAlertCount}`
                    : lang === 'ta'
                    ? `⚠️ முக்கிய எச்சரிக்கைகள் ${criticalAlertCount}`
                    : `⚠️ ${criticalAlertCount} High-Risk Alerts`}
                </span>
              </button>
            )}
          </div>
        )}

        {/* TAB 2 (Alerts): Full Location Card, 5 Stat Cards, Community Pulse & All Alerts */}
        {activeTab === 'feed' && (
          <div className="space-y-4">
            <LocationBar lastUpdated={lastUpdated} />
            <StatsStrip
              alerts={alerts}
              waterCounts={waterData?.counts}
              weather={weather}
              highestNearRisk={highestNearRisk}
            />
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
          </div>
        )}
        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'news' && (
            <NewsSection
              news={news}
              sports={sports}
              initialRegion={newsInitialRegion}
            />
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
        </Suspense>
      </main>

      <Footer
        lastUpdated={lastUpdated}
        isInstalled={pwa.isInstalled}
        onInstallClick={pwa.promptInstall}
      />
      <InstallGuideModal
        open={pwa.showGuideModal}
        onClose={() => pwa.setShowGuideModal(false)}
        mode={pwa.guideMode}
      />
      <LocationPickerModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
      />
      <CommentsModal />
      <AiAssistant contextSummary={aiContextSummary} />
      <ArticleReaderModal />
      <NotificationPromptModal />
      <Suspense fallback={null}>
        <StatusPosterModal />
      </Suspense>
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
