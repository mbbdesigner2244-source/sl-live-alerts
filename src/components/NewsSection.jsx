import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, Globe, MapPin, Trophy, Search, Clock, ChevronRight, MessageSquare, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { formatTimeAgo } from '../utils/geo';
import { getItemEngagement, getUserReactions, toggleReaction } from '../services/firebaseService';
import MultiSportsHub from './MultiSportsHub';

function formatSriLankaTime(isoStr, lang, dateLabel = '') {
  if (!isoStr) {
    if (dateLabel) return dateLabel;
    return lang === 'si' ? 'අද' : lang === 'ta' ? 'இன்று' : 'Today';
  }
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const diffMin = Math.floor((Date.now() - dt.getTime()) / 60000);
  if (diffMin >= 0 && diffMin < 60) {
    return formatTimeAgo(isoStr, lang);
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
  pendingNews = { local: [], international: [] },
  onApplyPending,
}) {
  const { t, lang, setReaderItem, setCommentsTarget } = useApp();
  const [region, setRegion] = useState(initialRegion); // 'local' | 'international' | 'sports'
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    setRegion(initialRegion);
    setVisibleCount(20);
  }, [initialRegion]);

  const pendingCount =
    region === 'local'
      ? pendingNews?.local?.length || 0
      : region === 'international'
      ? pendingNews?.international?.length || 0
      : 0;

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

      {/* Non-Disruptive Helakuru Esana Style New Stories Pill */}
      {pendingCount > 0 && region !== 'sports' && (
        <div className="sticky top-2 z-20 flex justify-center">
          <button
            type="button"
            onClick={() => {
              onApplyPending?.(region);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-fg text-xs font-extrabold shadow-lg hover:opacity-95 active:scale-95 transition-all"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>
              {lang === 'si'
                ? `අලුත් පුවත් ${pendingCount}ක් ඇත — බලන්න`
                : lang === 'ta'
                ? `${pendingCount} புதிய செய்திகள் — பார்க்க`
                : `${pendingCount} new stories — View now`}
            </span>
          </button>
        </div>
      )}

      {/* Sports Hub vs News Cards */}
      {region === 'sports' ? (
        <MultiSportsHub sports={sports} />
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-10 text-center text-sm text-muted">
          {t.news.empty}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {items.slice(0, visibleCount).map((article) => {
              const imgUrl = article.image ? String(article.image).replace(/^http:\/\//i, 'https://') : '';
              const summaryText = pickText(article.summary, lang);
              return (
              <div
                key={article.id}
                onClick={() => setReaderItem({ type: 'news', data: article })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setReaderItem({ type: 'news', data: article });
                }}
                className="cursor-pointer text-left rounded-3xl bg-surface border border-border shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between h-full overflow-hidden group"
              >
                <div>
                  {imgUrl && (
                    <img
                      src={imgUrl}
                      alt=""
                      className="h-44 w-full object-cover rounded-t-xl bg-surface-elevated"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full font-bold bg-primary/10 text-primary border border-primary/20 truncate">
                        {article.source}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted shrink-0 font-semibold">
                        <Clock className="w-3 h-3" />
                        {formatSriLankaTime(article.timestamp, lang, article.dateLabel)}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-text line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                      {pickText(article.title, lang)}
                    </h3>

                    {summaryText && (
                      <p className="text-sm font-normal text-muted line-clamp-3 leading-relaxed mt-2">
                        {summaryText}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pb-4 pt-3 border-t border-border/60">
                  <div className="flex items-center gap-2 flex-wrap">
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
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-surface-elevated border border-border text-muted hover:text-primary"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>{t.community.comments}</span>
                    </button>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-primary ml-auto">
                    {t.news.readFull}
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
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
