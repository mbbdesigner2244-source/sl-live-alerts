import React, { useEffect, useMemo, useState } from 'react';
import {
  Globe,
  MapPin,
  Briefcase,
  Search,
  Clock,
  ChevronRight,
  MessageSquare,
  Trophy,
  FileText,
  Landmark,
  Coins,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getItemEngagement, getUserReactions, toggleReaction } from '../services/firebaseService';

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
    <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
      {NEWS_EMOJIS.map((emoji) => {
        const active = reacted.includes(emoji);
        return (
          <button
            key={emoji}
            type="button"
            onClick={(e) => handleReact(e, emoji)}
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all active:scale-95 ${
              active
                ? 'bg-primary/15 text-primary border-primary'
                : 'bg-surface-elevated text-muted border-border/70 hover:text-text'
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

function NewsShimmerSkeleton() {
  return (
    <div className="space-y-3.5" aria-hidden="true">
      <div className="skeleton-shimmer rounded-3xl bg-surface-elevated border border-border/60 aspect-[16/9] sm:aspect-[21/9]" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="skeleton-shimmer rounded-2xl bg-surface-elevated border border-border/60 h-24"
          />
        ))}
      </div>
    </div>
  );
}

export default function NewsSection({ news, initialRegion = 'local', isLoading = false }) {
  const { t, lang, setReaderItem, setCommentsTarget, setActiveTab } = useApp();
  const [region, setRegion] = useState(
    initialRegion === 'sports' ? 'local' : initialRegion
  ); // 'local' | 'international' | 'business'
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (initialRegion === 'local' || initialRegion === 'international') {
      setRegion(initialRegion);
    }
    setVisibleCount(20);
  }, [initialRegion]);

  // Calm 30-second tick for relative timestamps
  useEffect(() => {
    const tick = setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(tick);
  }, []);

  const items = useMemo(() => {
    let list = [];
    if (region === 'local') {
      list = news?.local || [];
    } else if (region === 'international') {
      list = news?.international || [];
    } else {
      // Business & Tech filter across local + international stories
      const merged = [...(news?.local || []), ...(news?.international || [])];
      const bizRe =
        /(rupee|dollar|bank|economy|market|stock|fuel|petrol|diesel|gold|gas|tax|budget|export|import|tech|ai|google|apple|crypto|business|ආර්ථික|බැංකු|ඉන්ධන|රන්|ගෑස්|මිල|වෙළෙඳ|තාක්ෂණ|வங்கி|பொருளாதாரம்|எரிபொருள்)/i;
      const filtered = merged.filter((it) => {
        const txt = `${it.title?.en || ''} ${it.title?.si || ''} ${it.summary?.en || ''} ${it.category || ''}`;
        return bizRe.test(txt);
      });
      list = filtered.length > 0 ? filtered : merged;
    }

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const hay = [
        item.title?.si,
        item.title?.en,
        item.title?.ta,
        item.summary?.si,
        item.summary?.en,
        item.summary?.ta,
        item.source,
        item.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [news, region, search]);

  const readLabel = lang === 'si' ? 'කියවන්න →' : lang === 'ta' ? 'படிக்க →' : 'Read →';

  const quickDiscoverItems = [
    {
      label: lang === 'si' ? 'සජීවී ක්‍රිකට්' : lang === 'ta' ? 'நேரலை கிரிக்கெட்' : 'Live Cricket',
      icon: Trophy,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
      action: () => setActiveTab('sports'),
    },
    {
      label: lang === 'si' ? 'Free CV Maker' : lang === 'ta' ? 'Free CV Maker' : 'Free CV Maker',
      icon: FileText,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/25',
      action: () => setActiveTab('services'),
    },
    {
      label: lang === 'si' ? 'රාජ්‍ය අයදුම්පත්' : lang === 'ta' ? 'அரசு படிவங்கள்' : 'Gov Forms',
      icon: Landmark,
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
      action: () => setActiveTab('services'),
    },
    {
      label: lang === 'si' ? 'අද මිල ගණන්' : lang === 'ta' ? 'இன்றைய விலை' : 'Live Rates',
      icon: Coins,
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
      action: () => setActiveTab('services'),
    },
  ];

  const hero = !search.trim() && items.length > 0 ? items[0] : null;
  const listItems = (hero ? items.slice(1) : items).slice(0, visibleCount);

  return (
    <section className="space-y-3.5">
      {/* Slim Frameless Search + Clean Category Pills */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.news.searchPlaceholder}
            className="w-full bg-surface border border-border/80 rounded-2xl pl-10 pr-3 py-2 text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none focus:border-primary/60 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setRegion('local')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all active:scale-95 border ${
              region === 'local'
                ? 'bg-primary text-primary-fg border-primary shadow-sm'
                : 'bg-surface text-muted border-border hover:text-text'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{t.news.localTab}</span>
          </button>

          <button
            onClick={() => setRegion('international')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all active:scale-95 border ${
              region === 'international'
                ? 'bg-primary text-primary-fg border-primary shadow-sm'
                : 'bg-surface text-muted border-border hover:text-text'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{t.news.globalTab}</span>
          </button>

          <button
            onClick={() => setRegion('business')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all active:scale-95 border ${
              region === 'business'
                ? 'bg-primary text-primary-fg border-primary shadow-sm'
                : 'bg-surface text-muted border-border hover:text-text'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'si'
                ? 'ව්‍යාපාර & තාක්ෂණ'
                : lang === 'ta'
                ? 'வணிகம் & தொழில்நுட்பம்'
                : 'Business & Tech'}
            </span>
          </button>
        </div>
      </div>

      {/* Shimmer Skeleton while loading initial empty feed */}
      {items.length === 0 && isLoading ? (
        <NewsShimmerSkeleton />
      ) : items.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-border p-10 text-center text-sm text-muted">
          {t.news.empty}
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* High-Impact Clickable Hero Top Story Card */}
          {hero && (() => {
            const heroImg = hero.image ? String(hero.image).replace(/^http:\/\//i, 'https://') : '';
            return (
              <button
                type="button"
                onClick={() => setReaderItem({ type: 'news', data: hero })}
                className="anim-card-enter w-full text-left relative rounded-3xl overflow-hidden bg-surface border border-border shadow-md group block aspect-[16/9] sm:aspect-[21/9] active:scale-[0.985] transition-transform"
              >
                {heroImg ? (
                  <img
                    src={heroImg}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    loading="eager"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900" />
                )}
                {/* Strong bottom dark gradient for 100% readable Sinhala headline */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(2,6,23,0.96) 0%, rgba(2,6,23,0.72) 48%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 space-y-1.5 text-white">
                  <div className="flex items-center gap-2 text-[10px] sm:text-[11px]">
                    <span className="px-2 py-0.5 rounded-full font-extrabold bg-rose-600 text-white">
                      {lang === 'si' ? 'ප්‍රධාන පුවත' : lang === 'ta' ? 'முக்கிய செய்தி' : 'TOP STORY'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-bold bg-white/15">
                      {hero.source}
                    </span>
                    <span className="inline-flex items-center gap-1 text-white/90 ml-auto">
                      <Clock className="w-3 h-3" />
                      {formatSriLankaTime(hero.timestamp, lang, hero.dateLabel, nowMs)}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl font-extrabold leading-snug line-clamp-2">
                    {pickText(hero.title, lang)}
                  </h3>
                  <div className="flex justify-end">
                    <span className="text-[11px] font-bold text-amber-300 inline-flex items-center gap-0.5">
                      {readLabel}
                    </span>
                  </div>
                </div>
              </button>
            );
          })()}

          {/* First 3 News Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
            {listItems.slice(0, 3).map((article, idx) => {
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
                  style={{ animationDelay: `${Math.min(idx + 1, 6) * 45}ms` }}
                  className="anim-card-enter cursor-pointer text-left rounded-2xl bg-surface border border-border/80 hover:border-primary/45 active:scale-[0.985] transition-all flex gap-3 p-3 items-center group"
                >
                  {imgUrl && (
                    <div className="w-24 h-20 sm:w-28 sm:h-22 rounded-xl overflow-hidden bg-surface-elevated shrink-0">
                      <img
                        src={imgUrl}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.parentElement.style.display = 'none';
                        }}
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
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCommentsTarget({
                              id: `news-${article.id}`,
                              title: pickText(article.title, lang),
                            });
                          }}
                          className="p-1 rounded-lg text-muted hover:text-primary"
                          aria-label={t.community.comments}
                        >
                          <MessageSquare className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] font-extrabold text-primary whitespace-nowrap">
                          {readLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subtle Quick Discovery Strip after first 3 news cards */}
          {listItems.length >= 3 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {quickDiscoverItems.map((q) => {
                const Icon = q.icon;
                return (
                  <button
                    key={q.label}
                    type="button"
                    onClick={q.action}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-[11px] font-extrabold whitespace-nowrap active:scale-95 transition-transform shrink-0 ${q.tone}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{q.label}</span>
                    <ChevronRight className="w-3 h-3 opacity-70" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Remaining Clean Minimal News Cards */}
          {listItems.length > 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
              {listItems.slice(3).map((article, idx) => {
                const imgUrl = article.image ? String(article.image).replace(/^http:\/\//i, 'https://') : '';
                const animate = idx < 2;
                return (
                  <div
                    key={article.id}
                    onClick={() => setReaderItem({ type: 'news', data: article })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setReaderItem({ type: 'news', data: article });
                    }}
                    style={animate ? { animationDelay: `${(idx + 4) * 45}ms` } : undefined}
                    className={`cv-auto ${
                      animate ? 'anim-card-enter' : ''
                    } cursor-pointer text-left rounded-2xl bg-surface border border-border/80 hover:border-primary/45 active:scale-[0.985] transition-all flex gap-3 p-3 items-center group`}
                  >
                    {imgUrl && (
                      <div className="w-24 h-20 sm:w-28 sm:h-22 rounded-xl overflow-hidden bg-surface-elevated shrink-0">
                        <img
                          src={imgUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.parentElement.style.display = 'none';
                          }}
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
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCommentsTarget({
                                id: `news-${article.id}`,
                                title: pickText(article.title, lang),
                              });
                            }}
                            className="p-1 rounded-lg text-muted hover:text-primary"
                            aria-label={t.community.comments}
                          >
                            <MessageSquare className="w-3 h-3" />
                          </button>
                          <span className="text-[10px] font-extrabold text-primary whitespace-nowrap">
                            {readLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {items.length > visibleCount && (
            <div className="text-center pt-1">
              <button
                onClick={() => setVisibleCount((c) => c + 12)}
                className="px-5 py-2.5 rounded-2xl bg-surface border border-border text-xs font-extrabold text-primary hover:border-primary/50 active:scale-95 transition-all"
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
