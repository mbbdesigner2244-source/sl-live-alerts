import React, { useEffect, useState } from 'react';
import { Tv, Globe, Radio, ExternalLink, Play, Pause, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useRadio } from '../../context/RadioContext';
import { pickText } from '../../i18n/translations';
import { SL_TV_CHANNELS, GLOBAL_TV_CHANNELS } from '../../data/liveChannels';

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
  const [selectedTv, setSelectedTv] = useState(SL_TV_CHANNELS[0]);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioFailed, setRadioFailed] = useState(false);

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
    if (subTab === 'radio' && stations.length === 0 && !radioLoading) {
      loadRadioStations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab]);

  // Select TV channel -> ALWAYS auto-pause radio so two streams never overlap
  const handleSelectTv = (channel) => {
    pauseRadio();
    setSelectedTv(channel);
  };

  const handleTabChange = (tab) => {
    setSubTab(tab);
    if (tab === 'sl-tv') {
      const first = SL_TV_CHANNELS.find((c) => c.channelId) || SL_TV_CHANNELS[0];
      setSelectedTv(first);
    } else if (tab === 'global-tv') {
      setSelectedTv(GLOBAL_TV_CHANNELS[0]);
    }
  };

  const activeChannels = subTab === 'sl-tv' ? SL_TV_CHANNELS : GLOBAL_TV_CHANNELS;
  const embedSrc = selectedTv?.channelId
    ? `https://www.youtube.com/embed/live_stream?channel=${selectedTv.channelId}&autoplay=1&playsinline=1&rel=0&modestbranding=1`
    : '';

  return (
    <div className="space-y-4">
      {/* 100% Solid Opaque Sub-Tab Bar (Zero backdrop-blur, Zero transition-all) */}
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

      {/* LIVE TV VIEW (In-App 16:9 YouTube Live Embed) */}
      {(subTab === 'sl-tv' || subTab === 'global-tv') && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-sm">
            <div className="relative w-full aspect-video bg-black">
              {embedSrc ? (
                <iframe
                  key={selectedTv.channelId}
                  src={embedSrc}
                  title={pickText(selectedTv.name, lang)}
                  className="absolute inset-0 w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white bg-slate-900">
                  <Tv className="w-10 h-10 text-amber-400" />
                  <p className="text-sm font-bold">
                    {lang === 'si'
                      ? 'මෙම නාලිකාව නිල YouTube Live හරහා සෘජුවම විවෘත කරන්න'
                      : lang === 'ta'
                      ? 'அதிகாரப்பூர்வ YouTube Live இல் திறக்கவும்'
                      : 'Open this channel directly on official YouTube Live'}
                  </p>
                  <a
                    href={selectedTv.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold"
                  >
                    <span>{lang === 'si' ? 'YouTube හි බලන්න ↗' : 'Watch on YouTube ↗'}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
                <span className="text-sm font-extrabold text-text truncate">
                  {pickText(selectedTv.name, lang)}
                </span>
              </div>

              <a
                href={selectedTv.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-surface-elevated border border-border text-[11px] font-bold text-primary shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{lang === 'si' ? 'YouTube හි බලන්න' : 'Open YouTube'}</span>
              </a>
            </div>
          </div>

          {/* Channel Selector Grid */}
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
                      : 'bg-surface border-border text-text hover:border-primary/40'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl ${ch.color} text-white flex items-center justify-center shrink-0 font-black text-xs`}
                  >
                    TV
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">{pickText(ch.name, lang)}</div>
                    <div className="text-[10px] font-bold text-muted flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${ch.channelId ? 'bg-rose-500' : 'bg-amber-500'}`} />
                      <span>{ch.channelId ? ch.tag : 'EXT LIVE'}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LIVE RADIO VIEW (Headphone-Free HTTPS Streams via /api/live-radio) */}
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
