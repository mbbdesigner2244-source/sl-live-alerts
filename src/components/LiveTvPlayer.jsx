import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2, Tv, ExternalLink, PlayCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

/**
 * Real LIVE-ONLY Auto-Switching TV Player
 * - Plays ONLY true live streams (`hls`, `youtube-live`, `official-site`).
 * - NEVER auto-plays recorded clips!
 * - If no live stream is active, shows an honest status panel with optional links:
 *   "නිල වෙබ් අඩවිය ↗" and "නවතම පුවත් වීඩියෝව බලන්න".
 */
export default function LiveTvPlayer({ channel, resolved, resolving, onActiveStreamChange }) {
  const { lang } = useApp();
  const videoRef = useRef(null);
  const [streamIdx, setStreamIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exhausted, setExhausted] = useState(false);

  const streams = useMemo(() => {
    if (!resolved) return [];
    const list = [];
    if (resolved.primary) list.push(resolved.primary);
    if (Array.isArray(resolved.fallbacks)) {
      for (const f of resolved.fallbacks) {
        if (f) list.push(f);
      }
    }
    return list;
  }, [resolved]);

  const activeStream = streams[streamIdx] || null;

  useEffect(() => {
    setStreamIdx(0);
    setExhausted(false);
    setLoading(true);
  }, [channel?.id, resolved?.resolvedAt]);

  useEffect(() => {
    onActiveStreamChange?.(exhausted ? null : activeStream);
  }, [activeStream, exhausted, onActiveStreamChange]);

  const advanceToFallback = () => {
    setStreamIdx((prev) => {
      if (prev + 1 < streams.length) {
        setLoading(true);
        return prev + 1;
      }
      setExhausted(true);
      setLoading(false);
      return prev;
    });
  };

  useEffect(() => {
    if (!activeStream || activeStream.type !== 'hls') return;
    const video = videoRef.current;
    if (!video || !activeStream.url) {
      advanceToFallback();
      return;
    }

    let hls = null;
    let settled = false;

    const onPlaying = () => {
      settled = true;
      setLoading(false);
    };
    const onFail = () => {
      if (!settled) {
        settled = true;
        advanceToFallback();
      }
    };

    const failTimer = setTimeout(() => {
      if (!settled) onFail();
    }, 10000);

    video.addEventListener('playing', onPlaying);
    video.addEventListener('canplay', onPlaying);

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = activeStream.url;
      video.play().catch(() => {});
      video.addEventListener('error', onFail);
    } else if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 10,
      });
      hls.loadSource(activeStream.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        settled = true;
        video.play().catch(() => {});
        setLoading(false);
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data?.fatal) {
          hls?.destroy();
          onFail();
        }
      });
    } else {
      onFail();
    }

    return () => {
      clearTimeout(failTimer);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('canplay', onPlaying);
      video.removeEventListener('error', onFail);
      if (hls) hls.destroy();
    };
  }, [activeStream?.url, activeStream?.type, streamIdx]);

  const name = channel ? pickText(channel.name, lang) : '';

  if (!channel) {
    return (
      <div className="relative w-full aspect-video bg-slate-900 flex flex-col items-center justify-center gap-2 text-white p-6 text-center">
        <Tv className="w-8 h-8 text-slate-400" />
        <p className="text-xs font-bold text-white/80">
          {lang === 'si' ? 'නාලිකාවක් තෝරන්න' : 'Select a channel'}
        </p>
      </div>
    );
  }

  if (resolving) {
    return (
      <div className="relative w-full aspect-video bg-slate-950 flex flex-col items-center justify-center gap-2.5 text-white p-6 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-extrabold">{name}</p>
        <p className="text-[11px] text-slate-300">
          {lang === 'si'
            ? 'සැබෑ සජීවී විකාශය පරීක්ෂා කරමින්...'
            : lang === 'ta'
            ? 'நேரலை ஒளிபரப்பைச் சரிபார்க்கிறது...'
            : 'Checking true live stream...'}
        </p>
      </div>
    );
  }

  if (!activeStream || exhausted) {
    const officialUrl = resolved?.officialLiveUrl || channel.officialLiveUrl || channel.youtubeUrl;
    const latestUrl = resolved?.latestVideo?.url || '';
    return (
      <div className="relative w-full aspect-video bg-slate-900 flex flex-col items-center justify-center gap-3 text-white p-5 text-center">
        <Tv className="w-9 h-9 text-slate-400" />
        <div className="max-w-sm">
          <p className="text-sm font-extrabold">{name}</p>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {lang === 'si'
              ? 'මෙම නාලිකාව මේ මොහොතේ සජීවී විකාශයේ නොමැත'
              : lang === 'ta'
              ? 'இந்த சேனல் தற்போது நேரலையில் இல்லை'
              : 'This channel is not broadcasting live right now'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {officialUrl && (
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'si' ? 'නිල වෙබ් අඩවිය ↗' : lang === 'ta' ? 'அதிகாரப்பூர்வ தளம் ↗' : 'Official Website ↗'}</span>
            </a>
          )}
          {latestUrl && (
            <a
              href={latestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>{lang === 'si' ? 'නවතම පුවත් වීඩියෝව බලන්න' : lang === 'ta' ? 'சமீபத்திய வீடியோ' : 'Watch Latest News Video'}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  if (activeStream.type === 'youtube' || activeStream.type === 'iframe') {
    let embedSrc = activeStream.url || '';
    if (activeStream.iframeKind === 'twitch' && activeStream.twitchChannel) {
      const host =
        typeof window !== 'undefined' && window.location.hostname
          ? window.location.hostname
          : 'sl-live-alerts.pages.dev';
      embedSrc = `https://player.twitch.tv/?channel=${encodeURIComponent(activeStream.twitchChannel)}&parent=${encodeURIComponent(host)}&autoplay=true`;
    }

    return (
      <div className="relative w-full aspect-video bg-black">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950 text-white z-10 pointer-events-none">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <span className="text-xs font-bold">{name} · LIVE</span>
          </div>
        )}
        <iframe
          key={embedSrc}
          src={embedSrc}
          title={name}
          onLoad={() => setLoading(false)}
          onError={advanceToFallback}
          className="absolute inset-0 w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video bg-black">
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 text-white z-10 pointer-events-none">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
          <span className="text-xs font-bold">{name} · HLS LIVE</span>
        </div>
      )}
      <video
        ref={videoRef}
        controls
        autoPlay
        playsInline
        className="w-full h-full object-contain bg-black"
      />
    </div>
  );
}
