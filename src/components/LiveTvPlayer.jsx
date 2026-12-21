import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2, Tv, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';

/**
 * Hybrid In-App Live TV Player:
 * - streamType === 'hls': native <video> + hls.js (auto fallback to backupEmbedUrl if error)
 * - streamType === 'youtube': verified active videoId iframe (playsinline=1)
 * Zero broken black boxes, zero "EXT LIVE" lazy placeholders!
 */
export default function LiveTvPlayer({ channel }) {
  const { lang } = useApp();
  const videoRef = useRef(null);
  const [useBackupYt, setUseBackupYt] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setUseBackupYt(false);
    setFailed(false);
    setLoading(true);
  }, [channel?.id, channel?.streamUrl, channel?.videoId]);

  // Attach hls.js for HLS streams
  useEffect(() => {
    if (!channel || !channel.isLive) return;
    if (channel.streamType !== 'hls' || useBackupYt) return;

    const video = videoRef.current;
    if (!video || !channel.streamUrl) return;

    let hls = null;
    const onPlaying = () => setLoading(false);
    const onErr = () => {
      if (channel.backupEmbedUrl) {
        setUseBackupYt(true);
      } else {
        setLoading(false);
        setFailed(true);
      }
    };

    video.addEventListener('playing', onPlaying);
    video.addEventListener('canplay', onPlaying);

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = channel.streamUrl;
      video.play().catch(() => {});
      video.addEventListener('error', onErr);
    } else if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 10,
      });
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
        setLoading(false);
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data?.fatal) {
          hls?.destroy();
          onErr();
        }
      });
    } else {
      onErr();
    }

    return () => {
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('canplay', onPlaying);
      video.removeEventListener('error', onErr);
      if (hls) hls.destroy();
    };
  }, [channel, useBackupYt]);

  if (!channel) {
    return (
      <div className="relative w-full aspect-video bg-slate-900 flex flex-col items-center justify-center gap-2 text-white p-6 text-center">
        <Tv className="w-8 h-8 text-muted" />
        <p className="text-xs font-bold text-white/80">
          {lang === 'si' ? 'නාලිකාවක් තෝරන්න' : 'Select a channel'}
        </p>
      </div>
    );
  }

  const name = pickText(channel.name, lang);
  let embedSrc = '';
  if (useBackupYt) {
    embedSrc = channel.backupEmbedUrl || '';
  } else if (channel.streamType === 'youtube') {
    embedSrc = channel.embedUrl || '';
  } else if (channel.streamType === 'iframe') {
    if (channel.iframeKind === 'twitch' && channel.twitchChannel) {
      const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'sl-live-alerts.pages.dev';
      embedSrc = `https://player.twitch.tv/?channel=${encodeURIComponent(channel.twitchChannel)}&parent=${encodeURIComponent(host)}&autoplay=true`;
    } else {
      embedSrc = channel.embedUrl || '';
    }
  }

  if (!channel.isLive || failed) {
    const extUrl = channel.siteUrl || channel.officialSite || channel.youtubeUrl;
    return (
      <div className="relative w-full aspect-video bg-slate-900 flex flex-col items-center justify-center gap-3 text-white p-6 text-center">
        <Tv className="w-9 h-9 text-slate-400" />
        <div>
          <p className="text-sm font-extrabold">{name}</p>
          <p className="text-xs text-slate-300 mt-1">
            {lang === 'si'
              ? 'දැනට සජීවී විකාශයක් නොමැත (Offline)'
              : lang === 'ta'
              ? 'தற்போது நேரலை இல்லை'
              : 'Currently not broadcasting live'}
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
            <span>
              {channel.siteUrl || channel.officialSite
                ? (lang === 'si' ? 'නිල වෙබ් අඩවිය බලන්න' : 'Visit Official Site')
                : (lang === 'si' ? 'YouTube නාලිකාව බලන්න' : 'Visit YouTube Channel')}
            </span>
          </a>
        )}
      </div>
    );
  }

  if (embedSrc) {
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
