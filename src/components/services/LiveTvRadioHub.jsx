import React, { useEffect, useState } from 'react';
import { Tv, Globe, Radio, ExternalLink, Play, Pause, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useRadio } from '../../context/RadioContext';
import { pickText } from '../../i18n/translations';
import LiveTvPlayer from '../LiveTvPlayer';

export default function LiveTvRadioHub() {
  const { lang } = useApp();
  const {
    stations,
    setStations,
    currentStation,
    isPlaying,
    isBuffering,
    errorMsg,
    playStation,
    pauseRadio,
    togglePlay,
  } = useRadio();

  const [subTab, setSubTab] = useState('sl-tv'); // 'sl-tv' | 'global-tv' | 'radio'
  const [tvData, setTvData] = useState({ sl: [], global: [], counts: {} });
  const [tvLoading, setTvLoading] = useState(true);
  const [tvFailed, setTvFailed] = useState(false);
  const [selectedTv, setSelectedTv] = useState(null);

  const [radioLoading, setRadioLoading] = useState(false);
  const [radioFailed, setRadioFailed] = useState(false);

  const loadLiveTv = () => {
    setTvLoading(true);
    setTvFailed(false);
    fetch(`/api/live-tv?t=${Date.now()}`, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const json = await r.json();
        setTvData({
          sl: Array.isArray(json.sl) ? json.sl : [],
          global: Array.isArray(json.global) ? json.global : [],
          counts: json.counts || {},
        });
        const activeList = subTab === 'global-tv' ? json.global || [] : json.sl || [];
        const firstLive = activeList.find((c) => c.isLive) || activeList[0] || null;
        setSelectedTv((prev) => prev || firstLive);
      })
      .catch(() => setTvFailed(true))
      .finally(() => setTvLoading(false));
  };

  const loadRadioStations = () => {
    setRadioLoading(true);
    setRadioFailed(false);
    fetch(`/api/live-radio?t=${Date.now()}`, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = await r.json();
        if (!Array.isArray(data?.stations) || data.stations.length === 0) {
          throw new Error('No stations');
        }
        setStations(data.stations);
      })
      .catch(() => setRadioFailed(true))
      .finally(() => setRadioLoading(false));
  };

  useEffect(() => {
    loadLiveTv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (subTab === 'radio' && stations.length === 0 && !radioLoading) {
      loadRadioStations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab]);

  const handleSelectTv = (channel) => {
    if (channel?.isLive) pauseRadio();
    setSelectedTv(channel);
  };

  const handleTabChange = (tab) => {
    setSubTab(tab);
    if (tab === 'sl-tv') {
      const first = tvData.sl.find((c) => c.isLive) || tvData.sl[0] || null;
      if (first) handleSelectTv(first);
    } else if (tab === 'global-tv') {
      const first = tvData.global.find((c) => c.isLive) || tvData.global[0] || null;
      if (first) handleSelectTv(first);
    }
  };

  const activeChannels = subTab === 'sl-tv' ? tvData.sl : tvData.global;

  return (
    <div className="space-y-4">
      {/* 100% Solid Opaque Sticky Sub-Tab Bar */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface-elevated border border-border">
          <button
            type="button"
            onClick={() => handleTabChange('sl-tv')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs font-bold whitespace-nowrap active:scale-95 ${
              subTab === 'sl-tv' ? 'bg-primary text-primary-fg' : 'text-muted hover:text-text'
            }`}
          >
            <Tv className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'si' ? 'ශ්‍රී ලංකා TV' : lang === 'ta' ? 'இலங்கை TV' : 'SL Live TV'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('global-tv')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs font-bold whitespace-nowrap active:scale-95 ${
              subTab === 'global-tv' ? 'bg-primary text-primary-fg' : 'text-muted hover:text-text'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'si' ? 'විදෙස් TV' : lang === 'ta' ? 'உலக TV' : 'Global TV'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('radio')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs font-bold whitespace-nowrap active:scale-95 ${
              subTab === 'radio' ? 'bg-primary text-primary-fg' : 'text-muted hover:text-text'
            }`}
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'si' ? 'ගුවන්විදුලි' : lang === 'ta' ? 'வானொலி' : 'Live Radio'}</span>
          </button>
        </div>
      </div>

      {/* HYBRID LIVE TV VIEW */}
      {(subTab === 'sl-tv' || subTab === 'global-tv') && (
        <div className="space-y-4">
          {tvLoading && activeChannels.length === 0 ? (
            <div className="space-y-3">
              <div className="skeleton-shimmer w-full aspect-video rounded-3xl bg-surface-elevated" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="skeleton-shimmer h-14 rounded-2xl bg-surface-elevated" />
                ))}
              </div>
            </div>
          ) : tvFailed && activeChannels.length === 0 ? (
            <div className="rounded-3xl bg-surface border border-border p-6 text-center space-y-3">
              <p className="text-sm font-bold text-text">
                {lang === 'si'
                  ? 'සජීවී TV ලැයිස්තුව දැනට ලබාගත නොහැක — නැවත උත්සාහ කරන්න.'
                  : 'Unable to load Live TV streams right now — please retry.'}
              </p>
              <button
                type="button"
                onClick={loadLiveTv}
                className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold"
              >
                {lang === 'si' ? 'නැවත උත්සාහ කරන්න' : 'Retry'}
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-sm">
                <LiveTvPlayer channel={selectedTv} />

                <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface">
                  <div className="flex items-center gap-2 min-w-0">
                    {selectedTv?.isLive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        LIVE · {selectedTv.streamType === 'hls' ? 'HLS' : selectedTv.streamType === 'iframe' ? 'SITE' : 'HD'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-elevated text-muted text-[10px] font-bold shrink-0">
                        ● {lang === 'si' ? 'දැන් විකාශය නොවේ' : 'Offline'}
                      </span>
                    )}
                    <span className="text-sm font-extrabold text-text truncate">
                      {selectedTv ? pickText(selectedTv.name, lang) : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={loadLiveTv}
                      aria-label="Refresh Live TV"
                      className="p-1.5 rounded-xl bg-surface-elevated border border-border text-primary active:scale-95"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${tvLoading ? 'animate-spin' : ''}`} />
                    </button>
                    {selectedTv?.youtubeUrl && (
                      <a
                        href={selectedTv.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-surface-elevated border border-border text-[11px] font-bold text-primary"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>YouTube</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Verified Channel Selector Grid (Live first, Offline clearly labeled) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {activeChannels.map((ch) => {
                  const active = selectedTv?.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectTv(ch)}
                      className={`text-left rounded-2xl p-3 border active:scale-95 flex items-center gap-2.5 min-w-0 ${
                        active
                          ? 'bg-primary/12 border-primary text-text'
                          : ch.isLive
                          ? 'bg-surface border-border text-text hover:border-primary/40'
                          : 'bg-surface/60 border-border/60 text-muted opacity-75'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl ${
                          ch.isLive ? ch.color : 'bg-slate-600'
                        } text-white flex items-center justify-center shrink-0 font-black text-[10px] overflow-hidden`}
                      >
                        {ch.logo ? (
                          <img
                            src={ch.logo}
                            alt=""
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          'TV'
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{pickText(ch.name, lang)}</div>
                        <div className="text-[10px] font-bold flex items-center gap-1 mt-0.5">
                          {ch.isLive ? (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                              <span className="text-rose-600 dark:text-rose-400">
                                LIVE · {ch.streamType === 'hls' ? 'HLS' : ch.streamType === 'iframe' ? 'SITE' : 'YT'}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                              <span className="text-muted truncate">
                                {lang === 'si' ? 'දැන් විකාශය නොවේ' : 'Offline'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* LIVE RADIO VIEW */}
      {subTab === 'radio' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-text">
                {lang === 'si'
                  ? '📻 ශ්‍රී ලංකා සජීවී ගුවන්විදුලි (Headphone නැතුව)'
                  : lang === 'ta'
                  ? '📻 இலங்கை நேரலை வானொலி'
                  : '📻 Sri Lanka Live Radio (No Headphones Needed)'}
              </h3>
              <p className="text-[11px] text-muted">
                {lang === 'si'
                  ? 'වෙනත් Tab එකකට ගියත් ගුවන්විදුලිය දිගටම Play වේ · Lock-screen controls'
                  : 'Plays in background across tabs with lock-screen controls'}
              </p>
            </div>
            <button
              type="button"
              onClick={loadRadioStations}
              className="p-2 rounded-xl bg-surface-elevated border border-border text-primary shrink-0 active:scale-95"
              aria-label="Refresh stations"
            >
              <RefreshCw className={`w-4 h-4 ${radioLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {errorMsg === 'offline' && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              {lang === 'si'
                ? 'මෙම නාලිකාව මේ මොහොතේ අක්‍රියයි — වෙනත් නාලිකාවක් තෝරන්න.'
                : lang === 'ta'
                ? 'இந்த வானொலி தற்போது செயலிழந்துள்ளது — வேறு ஒன்றைத் தேர்ந்தெடுக்கவும்.'
                : 'This station is currently offline — please select another station.'}
            </div>
          )}

          {radioLoading && stations.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton-shimmer h-16 rounded-2xl bg-surface-elevated" />
              ))}
            </div>
          ) : radioFailed && stations.length === 0 ? (
            <div className="rounded-2xl bg-surface border border-border p-6 text-center space-y-3">
              <p className="text-xs sm:text-sm font-bold text-text">
                {lang === 'si'
                  ? 'සජීවී ගුවන්විදුලි ලැයිස්තුව දැනට ලබාගත නොහැක — නැවත උත්සාහ කරන්න.'
                  : 'Unable to load live radio list right now — please retry.'}
              </p>
              <button
                type="button"
                onClick={loadRadioStations}
                className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold"
              >
                {lang === 'si' ? 'නැවත උත්සාහ කරන්න' : 'Retry'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stations.map((st) => {
                const isCurrent = currentStation?.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => (isCurrent ? togglePlay() : playStation(st))}
                    className={`text-left rounded-2xl p-3 border flex items-center gap-3 active:scale-[0.98] ${
                      isCurrent
                        ? 'bg-rose-500/10 border-rose-500/40'
                        : 'bg-surface border-border hover:border-primary/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-border/60 flex items-center justify-center shrink-0 overflow-hidden">
                      {st.favicon ? (
                        <img
                          src={st.favicon}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <Radio className="w-4 h-4 text-rose-500" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-text truncate">
                        {st.name}
                      </div>
                      <div className="text-[10px] text-muted font-semibold truncate">
                        {st.bitrate ? `${st.bitrate} kbps` : 'HTTPS LIVE'}
                        {st.language ? ` · ${st.language}` : ''}
                      </div>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isCurrent && isPlaying
                          ? 'bg-rose-600 text-white'
                          : 'bg-primary/12 text-primary'
                      }`}
                    >
                      {isCurrent && isBuffering ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isCurrent && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
