import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2, Tv, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

/**
 * Smart Auto-Switching In-App Live TV Player
 * Receives resolved `{ primary, fallbacks }` from `/api/tv-resolve?id=...`
 * - Plays primary stream via hls.js (with iOS native HLS fallback) or YouTube/Twitch iframe.
 * - On any fatal playback/HLS error, silently auto-switches to the next stream in `fallbacks[]`.
 * - Reports the currently active stream via `onActiveStreamChange(stream)` for accurate source badge display.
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

  // Reset index when channel changes
  useEffect(() => {
    setStreamIdx(0);
    setExhausted(false);
    setLoading(true);
  }, [channel?.id, resolved?.resolvedAt]);

  // Notify parent of active stream for source badge
  useEffect(() => {
    onActiveStreamChange?.(activeStream);
  }, [activeStream, onActiveStreamChange]);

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

  // Attach hls.js for HLS streams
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
            ? 'සජීවී විකාශය සොයමින් (YouTube → නිල වෙබ් අඩවිය → HLS)...'
            : lang === 'ta'
            ? 'நேரலை இணைப்பைத் தேடுகிறது...'
            : 'Finding live stream (YouTube → Official Site → HLS)...'}
        </p>
      </div>
    );
  }

  if (!activeStream || exhausted) {
    const extUrl = channel.officialLiveUrl || channel.youtubeUrl;
    return (
      <div className="relative w-full aspect-video bg-slate-900 flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
        <Tv className="w-9 h-9 text-slate-400" />
        <div>
          <p className="text-sm font-extrabold">{name}</p>
          <p className="text-xs text-slate-300 mt-1">
            {lang === 'si'
              ? 'දැනට සජීවී විකාශයක් හමු නොවීය — පහත බොත්තමෙන් නිල නාලිකාව බලන්න.'
              : 'Live stream unavailable right now — open official channel below.'}
          </p>
        </div>
        {extUrl && (
          <a
            href={extUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === 'si' ? 'නිල නාලිකාව විවෘත කරන්න' : 'Open Official Channel'}</span>
          </a>
        )}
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
            <span className="text-xs font-bold">{name}</span>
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
          <span className="text-xs font-bold">{name} · HLS</span>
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
