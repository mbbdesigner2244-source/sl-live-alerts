import React, { useCallback, useEffect, useState } from 'react';
import {
  Tv,
  Radio,
  Globe,
  Play,
  Square,
  Volume2,
  VolumeX,
  RefreshCw,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useRadio } from '../../context/RadioContext';
import { pickText } from '../../i18n/translations';
import LiveTvPlayer from '../LiveTvPlayer';

function renderSourceBadge(activeStream, lang) {
  if (!activeStream) return null;
  if (activeStream.source === 'youtube-live') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        LIVE · YouTube
      </span>
    );
  }
  if (activeStream.source === 'official-site') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        LIVE · Official Site
      </span>
    );
  }
  if (activeStream.source === 'hls') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-600 text-white text-[10px] font-extrabold shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        LIVE · HLS
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-extrabold shrink-0">
      ▶ {lang === 'si' ? 'නවතම විකාශය' : lang === 'ta' ? 'சமீபத்திய ஒளிபரப்பு' : 'Latest Broadcast'}
    </span>
  );
}

export default function LiveTvRadioHub({ initialTab = 'sl-tv' }) {
  const { lang } = useApp();
  const radio = useRadio();

  const [subTab, setSubTab] = useState(initialTab);
  const [slChannels, setSlChannels] = useState([]);
  const [globalChannels, setGlobalChannels] = useState([]);
  const [tvLoading, setTvLoading] = useState(true);
  const [tvFailed, setTvFailed] = useState(false);
  const [selectedTv, setSelectedTv] = useState(null);

  // Per-channel on-demand resolved state
  const [resolved, setResolved] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [activeStream, setActiveStream] = useState(null);

  const [stations, setStations] = useState([]);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioError, setRadioError] = useState(false);

  const activeChannels = subTab === 'global-tv' ? globalChannels : slChannels;

  const resolveChannel = useCallback(async (ch) => {
    if (!ch?.id) return;
    setResolving(true);
    setResolved(null);
    setActiveStream(null);
    try {
      const res = await fetch(`/api/tv-resolve?id=${encodeURIComponent(ch.id)}&t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('resolve_failed');
      const data = await res.json();
      setResolved(data);
    } catch {
      setResolved({ ok: false, id: ch.id, primary: null, fallbacks: [] });
    } finally {
      setResolving(false);
    }
  }, []);

  const loadLiveTv = useCallback(async () => {
    setTvLoading(true);
    setTvFailed(false);
    try {
      const res = await fetch(`/api/live-tv?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('tv_fetch_failed');
      const data = await res.json();
      const sl = Array.isArray(data.sl) ? data.sl : [];
      const gl = Array.isArray(data.global) ? data.global : [];
      setSlChannels(sl);
      setGlobalChannels(gl);

      const list = subTab === 'global-tv' ? gl : sl;
      if (list.length > 0 && !selectedTv) {
        const first = list[0];
        setSelectedTv(first);
        resolveChannel(first);
      }
    } catch {
      setTvFailed(true);
    } finally {
      setTvLoading(false);
    }
  }, [subTab, selectedTv, resolveChannel]);

  useEffect(() => {
    loadLiveTv();
  }, []);

  const loadRadio = useCallback(async () => {
    setRadioLoading(true);
    setRadioError(false);
    try {
      const res = await fetch(`/api/live-radio?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('radio_fetch_failed');
      const data = await res.json();
      setStations(Array.isArray(data.stations) ? data.stations : []);
    } catch {
      setRadioError(true);
    } finally {
      setRadioLoading(false);
    }
  }, []);

  useEffect(() => {
    if (subTab === 'radio' && stations.length === 0) {
      loadRadio();
    }
  }, [subTab, stations.length, loadRadio]);

  const handleSelectTv = (ch) => {
    if (radio.isPlaying) radio.stop();
    setSelectedTv(ch);
    resolveChannel(ch);
  };

  const handleTabChange = (nextTab) => {
    setSubTab(nextTab);
    if (nextTab === 'sl-tv' || nextTab === 'global-tv') {
      const list = nextTab === 'global-tv' ? globalChannels : slChannels;
      if (list.length > 0) {
        const first = list[0];
        setSelectedTv(first);
        resolveChannel(first);
      }
    }
  };

  return (
    <div className="w-full space-y-4 pb-8">
      {/* SOLID OPAQUE STICKY SUB-TAB BAR */}
      <div className="sticky top-[var(--sticky-top,0px)] z-30 bg-white dark:bg-[#060b14] border-b border-border/80 -mx-3 px-3 sm:-mx-4 sm:px-4 py-2.5">
        <div className="grid grid-cols-3 gap-1.5 bg-surface-elevated p-1 rounded-2xl border border-border">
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

      {/* ON-DEMAND AUTO-SWITCHING LIVE TV VIEW */}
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
                  : 'Unable to load Live TV channels right now — please retry.'}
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
                <LiveTvPlayer
                  channel={selectedTv}
                  resolved={resolved}
                  resolving={resolving}
                  onActiveStreamChange={setActiveStream}
                />

                <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface">
                  <div className="flex items-center gap-2 min-w-0">
                    {resolving ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-elevated text-muted text-[10px] font-bold shrink-0">
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        {lang === 'si' ? 'සම්බන්ධ වෙමින්...' : 'Connecting...'}
                      </span>
                    ) : (
                      renderSourceBadge(activeStream, lang)
                    )}
                    <span className="text-sm font-extrabold text-text truncate">
                      {selectedTv ? pickText(selectedTv.name, lang) : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectedTv && resolveChannel(selectedTv)}
                      aria-label="Refresh Stream"
                      className="p-1.5 rounded-xl bg-surface-elevated border border-border text-primary active:scale-95"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${resolving ? 'animate-spin' : ''}`} />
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
                        className={`w-9 h-9 rounded-xl ${ch.color} text-white flex items-center justify-center shrink-0 font-black text-[10px]`}
                      >
                        TV
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{pickText(ch.name, lang)}</div>
                        <div className="text-[10px] font-bold text-muted truncate mt-0.5">
                          {ch.hasHlsHint
                            ? 'YouTube · HLS'
                            : ch.hasTwitchHint
                            ? 'YouTube · Site'
                            : ch.tag}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-muted text-center px-2">
                {lang === 'si'
                  ? 'YouTube Live ඇත්නම් එයද, නැතහොත් නිල වෙබ් අඩවිය / HLS වෙත ස්වයංක්‍රීයව මාරු වී විනාඩි 5කට වරක් යාවත්කාලීන වේ.'
                  : 'Auto-switches YouTube Live → Official Site / HLS → Latest broadcast, cached 5 min.'}
              </p>
            </>
          )}
        </div>
      )}

      {/* HEADPHONE-FREE LIVE RADIO VIEW */}
      {subTab === 'radio' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                {lang === 'si' ? 'හෙඩ්සෙට් අවශ්‍ය නැත' : lang === 'ta' ? 'ஹெட்செட் தேவையில்லை' : 'No Headphones Needed'}
              </div>
              <div className="text-sm font-extrabold truncate mt-0.5">
                {radio.station
                  ? radio.station.name
                  : lang === 'si'
                  ? 'ගුවන්විදුලි නාලිකාවක් තෝරන්න'
                  : 'Select a Sri Lankan radio station'}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={radio.toggleMute}
                aria-label="Mute"
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-95"
              >
                {radio.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={loadRadio}
                aria-label="Refresh Radio"
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${radioLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {radioLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton-shimmer h-16 rounded-2xl bg-surface-elevated" />
              ))}
            </div>
          ) : radioError ? (
            <div className="rounded-3xl bg-surface border border-border p-6 text-center space-y-3">
              <p className="text-sm font-bold text-text">
                {lang === 'si'
                  ? 'ගුවන්විදුලි නාලිකා ලැයිස්තුව දැනට ලබාගත නොහැක.'
                  : 'Unable to load radio stations right now.'}
              </p>
              <button
                type="button"
                onClick={loadRadio}
                className="px-4 py-2 rounded-xl bg-primary text-primary-fg text-xs font-extrabold"
              >
                {lang === 'si' ? 'නැවත උත්සාහ කරන්න' : 'Retry'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stations.map((st) => {
                const isCurrent = radio.station?.id === st.id && (radio.isPlaying || radio.isLoading);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => radio.playStation(st)}
                    className={`w-full text-left rounded-2xl p-3 border active:scale-[0.98] flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-500/12 border-emerald-500 text-text'
                        : 'bg-surface border-border text-text hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-border flex items-center justify-center overflow-hidden shrink-0">
                        {st.favicon ? (
                          <img
                            src={st.favicon}
                            alt=""
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <Radio className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{st.name}</div>
                        <div className="text-[10px] font-bold text-muted truncate">
                          {isCurrent
                            ? lang === 'si'
                              ? '● සජීවීව වාදනය වේ'
                              : '● Playing Live'
                            : st.bitrate
                            ? `${st.bitrate} kbps • HTTPS`
                            : 'Live Stream'}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isCurrent ? 'bg-emerald-600 text-white' : 'bg-surface-elevated text-primary'
                      }`}
                    >
                      {isCurrent && radio.isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isCurrent ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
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
