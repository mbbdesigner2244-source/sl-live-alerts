import React, { useEffect, useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  ExternalLink,
  Clock,
  MapPin,
  FileText,
  AlignLeft,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';

export default function ArticleReaderModal() {
  const { readerItem, setReaderItem, setPosterPayload, lang, t } = useApp();
  const [shareMode, setShareMode] = useState('short'); // 'short' | 'full'
  const [copied, setCopied] = useState(false);
  const [fullArticle, setFullArticle] = useState({ loading: false, paragraphs: [], image: '' });

  useEffect(() => {
    const link = readerItem?.data?.link;
    if (!link || readerItem?.type !== 'news') {
      setFullArticle({ loading: false, paragraphs: [], image: '' });
      return;
    }
    let cancelled = false;
    setFullArticle({ loading: true, paragraphs: [], image: '' });
    fetch(`/api/article?url=${encodeURIComponent(link)}&lang=${encodeURIComponent(lang)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled) return;
        setFullArticle({
          loading: false,
          paragraphs: Array.isArray(json?.paragraphs) ? json.paragraphs : [],
          image: json?.image || '',
        });
      })
      .catch(() => {
        if (!cancelled) setFullArticle({ loading: false, paragraphs: [], image: '' });
      });
    return () => {
      cancelled = true;
    };
  }, [readerItem?.data?.link, readerItem?.type, lang]);

  if (!readerItem) return null;

  const { type, data } = readerItem;
  const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;

  const title = pickText(data.title, lang);
  const summary = pickText(data.summary, lang);
  const fullBody = pickText(data.fullContent, lang) || pickText(data.body, lang) || summary;
  const timeStr = formatTimeAgo(data.timestamp, lang);
  const dateStr = data.timestamp ? new Date(data.timestamp).toLocaleString(lang === 'si' ? 'si-LK' : 'en-GB') : '';

  const buildShareText = () => {
    if (shareMode === 'short') {
      return `📰 ${title}\n\n${summary}\n\n🔗 ${siteUrl}`;
    }
    return (
      `📰 ${title}\n` +
      (data.source ? `📌 ${data.source}` : '') +
      (dateStr ? ` • ${dateStr}` : '') +
      `\n\n${fullBody}\n\n🔗 ${siteUrl}`
    );
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(buildShareText());
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    const text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: siteUrl });
        return;
      } catch {
        // user cancelled or unsupported -> fallback to WhatsApp
      }
    }
    handleWhatsApp();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto">
      <div className="bg-surface border border-border rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-surface-elevated/60 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/12 text-primary truncate">
              {data.source || 'SL Live Alerts'}
            </span>
            {timeStr && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted shrink-0">
                <Clock className="w-3 h-3" />
                {timeStr}
              </span>
            )}
          </div>
          <button
            onClick={() => setReaderItem(null)}
            aria-label={t.reader.close}
            className="p-1.5 rounded-xl bg-surface border border-border text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Article Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {(fullArticle.image || data.image) && (
            <img
              src={String(fullArticle.image || data.image).replace(/^http:\/\//i, 'https://')}
              alt=""
              className="w-full h-52 sm:h-64 object-cover rounded-2xl bg-surface-elevated"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}

          {data.districtName && (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <MapPin className="w-3.5 h-3.5" />
              <span>{data.districtName}</span>
              {data.catLabel && <span>• {data.catLabel}</span>}
            </div>
          )}

          <h2 className="text-lg sm:text-2xl font-extrabold text-text leading-snug">
            {title}
          </h2>

          {fullArticle.loading ? (
            <div className="space-y-2.5 animate-pulse py-2">
              <div className="h-4 rounded bg-surface-elevated w-full" />
              <div className="h-4 rounded bg-surface-elevated w-11/12" />
              <div className="h-4 rounded bg-surface-elevated w-4/5" />
            </div>
          ) : fullArticle.paragraphs.length > 0 ? (
            <div className="space-y-4 text-sm sm:text-base font-normal text-text/90 leading-7">
              {fullArticle.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          ) : (
            <div className="space-y-3 text-sm sm:text-base font-normal text-text/90 leading-7 whitespace-pre-line">
              {fullBody}
            </div>
          )}

          {data.link && (
            <a
              href={data.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/10 border border-primary/25 text-xs font-bold text-primary hover:bg-primary/15 pt-2"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'si' ? 'මුල් පුවතට යන්න ↗' : t.news.openOriginal}</span>
            </a>
          )}

          {/* Smart Share Box (Short Summary vs Full News) */}
          <div className="rounded-2xl bg-surface-elevated border border-border p-4 space-y-3 mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-text flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-primary" />
                {t.reader.shareTitle}
              </span>

              {type === 'alert' && (
                <button
                  onClick={() => {
                    setReaderItem(null);
                    setPosterPayload({ type: 'alert', data });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-primary/12 text-primary hover:bg-primary/20"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{t.community.savePoster}</span>
                </button>
              )}
            </div>

            {/* 2 Choices: Short Summary vs Full News */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => setShareMode('short')}
                className={`text-left rounded-xl p-2.5 border transition-all ${
                  shareMode === 'short'
                    ? 'bg-surface border-primary ring-1 ring-primary'
                    : 'bg-surface/60 border-border hover:border-primary/40'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                  <AlignLeft className="w-3.5 h-3.5 text-primary" />
                  <span>{t.reader.shortOption}</span>
                </div>
                <p className="text-[10px] text-muted mt-0.5">{t.reader.shortDesc}</p>
              </button>

              <button
                onClick={() => setShareMode('full')}
                className={`text-left rounded-xl p-2.5 border transition-all ${
                  shareMode === 'full'
                    ? 'bg-surface border-primary ring-1 ring-primary'
                    : 'bg-surface/60 border-border hover:border-primary/40'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>{t.reader.fullOption}</span>
                </div>
                <p className="text-[10px] text-muted mt-0.5">{t.reader.fullDesc}</p>
              </button>
            </div>

            {/* Action Buttons: WhatsApp, Native Share, Copy */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleWhatsApp}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#25D366] text-black text-xs font-extrabold hover:opacity-90 transition-opacity"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t.reader.shareWa}</span>
              </button>

              {typeof navigator !== 'undefined' && navigator.share && (
                <button
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-fg text-xs font-extrabold hover:opacity-90 transition-opacity"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{t.reader.nativeShare}</span>
                </button>
              )}

              <button
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface border border-border text-text text-xs font-extrabold hover:border-primary transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.reader.copied : t.reader.copyText}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
