import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, Globe, MapPin, Trophy, Search, Clock, ChevronRight, MessageSquare, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';
import { getItemEngagement, getUserReactions, toggleReaction } from '../services/firebaseService';
import MultiSportsHub from './MultiSportsHub';

function formatSriLankaTime(isoStr, lang, dateLabel = '', nowMs = Date.now()) {
  if (!isoStr) {
    if (dateLabel) return dateLabel;
    return lang === 'si' ? 'අද' : lang === 'ta' ? 'இன்று' : 'Today';
  }
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const diffSec = Math.floor((nowMs - dt.getTime()) / 1000);
  if (diffSec >= 0 && diffSec < 60) {
    return lang === 'si'
      ? `තත්පර ${Math.max(1, diffSec)}කට පෙර`
      : lang === 'ta'
      ? `${Math.max(1, diffSec)} வி. முன்`
      : `${Math.max(1, diffSec)}s ago`;
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin >= 0 && diffMin < 60) {
    return lang === 'si'
      ? `විනාඩි ${diffMin}කට පෙර`
      : lang === 'ta'
      ? `${diffMin} நி. முன்`
      : `${diffMin}m ago`;
  }
  const timeStr = new Intl.DateTimeFormat(lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-LK', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  const now = new Date();
  const isToday = dt.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = dt.toDateString() === yesterday.toDateString();

  if (lang === 'si') {
    if (isToday) return `අද ${timeStr}`;
    if (isYesterday) return `ඊයේ ${timeStr}`;
    return `${dt.getMonth() + 1}/${dt.getDate()} ${timeStr}`;
  }
  if (lang === 'ta') {
    if (isToday) return `இன்று ${timeStr}`;
    if (isYesterday) return `நேற்று ${timeStr}`;
    return `${dt.getMonth() + 1}/${dt.getDate()} ${timeStr}`;
  }
  if (isToday) return `Today ${timeStr}`;
  if (isYesterday) return `Yesterday ${timeStr}`;
  return `${dt.getMonth() + 1}/${dt.getDate()} ${timeStr}`;
}

const NEWS_EMOJIS = ['👍', '🔥', '😮', '😢'];

function NewsReactionRow({ itemId }) {
  const [counts, setCounts] = useState({ '👍': 0, '🔥': 0, '😮': 0, '😢': 0 });
  const [reacted, setReacted] = useState([]);

  useEffect(() => {
    let mounted = true;
    getItemEngagement(`news-${itemId}`).then((res) => {
      if (mounted) {
        setCounts({
          '👍': res.reactions?.['👍'] ?? 2,
          '🔥': res.reactions?.['🔥'] ?? 1,
          '😮': res.reactions?.['😮'] ?? 0,
          '😢': res.reactions?.['😢'] ?? 0,
        });
      }
    });
    setReacted(getUserReactions(`news-${itemId}`));
    return () => {
      mounted = false;
    };
  }, [itemId]);

  const handleReact = async (e, emoji) => {
    e.stopPropagation();
    const res = await toggleReaction(`news-${itemId}`, emoji);
    setCounts((prev) => ({ ...prev, [emoji]: res.reactions[emoji] ?? prev[emoji] }));
    setReacted(res.userReacted);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      {NEWS_EMOJIS.map((emoji) => {
        const active = reacted.includes(emoji);
        return (
          <button
            key={emoji}
            type="button"
            onClick={(e) => handleReact(e, emoji)}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-all active:scale-95 ${
              active
                ? 'bg-primary/15 text-primary border-primary'
                : 'bg-surface-elevated text-muted border-border hover:text-text hover:border-primary/40'
            }`}
          >
            <span>{emoji}</span>
            <span className="font-mono">{counts[emoji] || 0}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function NewsSection({
  news,
  sports,
  initialRegion = 'local',
}) {
  const { t, lang, setReaderItem, setCommentsTarget } = useApp();
  const [region, setRegion] = useState(initialRegion); // 'local' | 'international' | 'sports'
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setRegion(initialRegion);
    setVisibleCount(20);
  }, [initialRegion]);

  // Calm 30-second tick for relative timestamps (zero 1-second re-render storm)
  useEffect(() => {
    const tick = setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(tick);
  }, []);

  const items = useMemo(() => {
    const list =
      region === 'local'
        ? news?.local || []
        : region === 'international'
        ? news?.international || []
        : sports?.articles || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const hay = [
        item.title?.si, item.title?.en, item.title?.ta,
        item.summary?.si, item.summary?.en, item.summary?.ta,
        item.source, item.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [news, region, search]);

  return (
    <section className="space-y-4">
      {/* Header & Local / International Sub-tabs */}
      <div className="rounded-3xl bg-surface border border-border p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-extrabold text-text flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-primary" />
            {t.news.title}
          </h2>

          <div className="relative sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.news.searchPlaceholder}
              className="w-full bg-surface-elevated border border-border rounded-2xl pl-10 pr-3 py-2 text-xs text-text placeholder:text-muted focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Local, International & Sports Sub-Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-surface-elevated border border-border">
          <button
            onClick={() => setRegion('local')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all min-w-0 ${
              region === 'local'
                ? 'bg-surface text-primary shadow-sm border border-border/60'
                : 'text-muted hover:text-text'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{t.news.localTab}</span>
          </button>

          <button
            onClick={() => setRegion('international')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all min-w-0 ${
              region === 'international'
                ? 'bg-surface text-primary shadow-sm border border-border/60'
                : 'text-muted hover:text-text'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{t.news.globalTab}</span>
          </button>

          <button
            onClick={() => setRegion('sports')}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all min-w-0 ${
              region === 'sports'
                ? 'bg-surface text-primary shadow-sm border border-border/60'
                : 'text-muted hover:text-text'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>{t.news.sportsTab}</span>
          </button>
        </div>
      </div>

      {/* Sports Hub vs News Cards (Zero-banner instant auto-inject!) */}
      {region === 'sports' ? (
        <MultiSportsHub sports={sports} />
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-10 text-center text-sm text-muted">
          {t.news.empty}
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Hero Top Story Card (16:9 gradient overlay) when not searching */}
          {!search.trim() && items.length > 0 && (() => {
            const hero = items[0];
            const heroImg = hero.image ? String(hero.image).replace(/^http:\/\//i, 'https://') : '';
            return (
              <button
                type="button"
                onClick={() => setReaderItem({ type: 'news', data: hero })}
                className="w-full text-left relative rounded-3xl overflow-hidden bg-surface border border-border shadow-md group block aspect-[16/9] sm:aspect-[21/9]"
              >
                {heroImg ? (
                  <img
                    src={heroImg}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    loading="eager"
                    decoding="async"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 via-teal-900 to-slate-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 space-y-1.5 text-white">
                  <div className="flex items-center gap-2 text-[10px] sm:text-[11px]">
                    <span className="px-2 py-0.5 rounded-full font-extrabold bg-rose-600/90 text-white">
                      {lang === 'si' ? 'ප්‍රධාන පුවත' : lang === 'ta' ? 'முக்கிய செய்தி' : 'TOP STORY'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-bold bg-white/15 backdrop-blur-sm">
                      {hero.source}
                    </span>
                    <span className="inline-flex items-center gap-1 text-white/85 ml-auto">
                      <Clock className="w-3 h-3" />
                      {formatSriLankaTime(hero.timestamp, lang, hero.dateLabel, nowMs)}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl font-extrabold leading-snug line-clamp-2 drop-shadow-sm">
                    {pickText(hero.title, lang)}
                  </h3>
                </div>
              </button>
            );
          })()}

          {/* Clean Minimal Horizontal News Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
            {(search.trim() ? items : items.slice(1)).slice(0, visibleCount).map((article) => {
              const imgUrl = article.image ? String(article.image).replace(/^http:\/\//i, 'https://') : '';
              return (
              <div
                key={article.id}
                onClick={() => setReaderItem({ type: 'news', data: article })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setReaderItem({ type: 'news', data: article });
                }}
                className="cv-auto cursor-pointer text-left rounded-2xl bg-surface border border-border/80 hover:border-primary/40 transition-all flex gap-3 p-3 items-center group"
              >
                {imgUrl && (
                  <div className="w-24 h-20 sm:w-28 sm:h-22 rounded-xl overflow-hidden bg-surface-elevated shrink-0">
                    <img
                      src={imgUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-primary truncate">{article.source}</span>
                    <span className="inline-flex items-center gap-1 text-muted shrink-0 font-semibold">
                      <Clock className="w-2.5 h-2.5" />
                      {formatSriLankaTime(article.timestamp, lang, article.dateLabel, nowMs)}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-text line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {pickText(article.title, lang)}
                  </h3>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <NewsReactionRow itemId={article.id} />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCommentsTarget({
                          id: `news-${article.id}`,
                          title: pickText(article.title, lang),
                        });
                      }}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[10px] font-bold text-muted hover:text-primary shrink-0"
                    >
                      <MessageSquare className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {items.length > visibleCount && (
            <div className="text-center">
              <button
                onClick={() => setVisibleCount((c) => c + 12)}
                className="px-5 py-2.5 rounded-2xl bg-surface border border-border text-xs font-extrabold text-primary hover:border-primary/50"
              >
                Load More ({items.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
