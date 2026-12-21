import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  MapPin,
  Briefcase,
  Search,
  X,
  Clock,
  ChevronRight,
  Trophy,
  FileText,
  Landmark,
  Coins,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getOptimizedImageUrl, normalizeImageUrl } from '../utils/imageOptimizer';

const SPORTS_EXCLUDE_RE = /\b(icc|ipl|odi|t20|t20i|bbl|lpl|psl|fifa|uefa|epl|nba|atp|wta|f1|cricket|football|rugby|tennis|basketball|olympic|world cup|championship|tournament|scoreboard|wicket|innings|batting|bowling|match)\b|(ක්‍රිකට්|ටෙස්ට්|ශූරතා|ලකුණු සටහන|කඩුලු|පාපන්දු|රග්බි|ටෙනිස්|ක්‍රීඩා|තරගාවලි|கிரிக்கெட்|கால்பந்து|ரக்பி|விளையாட்டு)/i;

const BIZ_BLACKLIST_RE = /(මිය|මරණ|අනතුර|ගිලී|අතුරුදන්|ඝාතන|වෙඩි|අත්අඩංගුව|මත්ද්‍රව්‍ය|පොලිස්|උසාවි|අධිකරණ|රිය අනතුර|බස් අනතුර|ක්‍රිකට්|ක්‍රීඩා|\b(accident|killed|dead|death|drowned|murder|shooting|arrested|police|crime|robbery|suicide|missing|court|suspect|narcotics|cricket|icc|ipl|football|rugby|tennis|match)\b)/i;

const BIZ_WHITELIST_RE = /(ආර්ථික|ව්‍යාපාර|බැංකු|මහ බැංකුව|ඩොලර්|රුපියල්|කොටස්|බදු|විදුලි ගාස්තු|ඉන්ධන|පෙට්‍රල්|ඩීසල්|රන් මිල|රන්|ආයෝජන|අපනයන|ආනයන|සංචාරක|තාක්ෂණ|ඩිජිටල්|වෙළෙඳපොළ|ණය|පොලී|උද්ධමන|අයවැය|\b(economy|economic|business|bank|banking|cbsl|imf|cse|rupee|dollar|usd|lkr|inflation|tax|tariff|export|import|investment|market|stock|gold|fuel|petrol|diesel|gas price|budget|interest rate|tourism|tech|technology|ai|software|startup|telecom|digital|fintech)\b)/i;

function passesLanguageFirewall(titleText = '', targetLang = 'si') {
  const s = String(titleText || '').trim();
  if (!s) return false;
  if (targetLang === 'si') {
    const siCount = (s.match(/[\u0D80-\u0DFF]/g) || []).length;
    return /[\u0D80-\u0DFF]{2,}/.test(s) && siCount >= 4;
  }
  if (targetLang === 'ta') {
    const taCount = (s.match(/[\u0B80-\u0BFF]/g) || []).length;
    return /[\u0B80-\u0BFF]{2,}/.test(s) && taCount >= 4;
  }
  if (targetLang === 'en') {
    return !/[\u0D80-\u0DFF\u0B80-\u0BFF]/.test(s);
  }
  return true;
}

function itemBlob(it) {
  return `${it?.title?.en || ''} ${it?.title?.si || ''} ${it?.summary?.en || ''} ${it?.summary?.si || ''} ${it?.link || ''} ${it?.category || ''}`;
}

/**
 * Low-Data WebP image with automatic fallback: wsrv.nl -> original https -> branded gradient.
 */
function SmartNewsImage({ src, variant = 'thumb', className = '', eager = false }) {
  const original = normalizeImageUrl(src);
  const optimized = getOptimizedImageUrl(original, variant);
  const [stage, setStage] = useState(0); // 0=wsrv, 1=original, 2=failed

  useEffect(() => {
    setStage(0);
  }, [src]);

  if (!original || stage === 2) {
    if (variant === 'hero') {
      return <div className="w-full h-full bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900" />;
    }
    return null;
  }

  const currentSrc = stage === 0 ? optimized : original;
  return (
    <img
      src={currentSrc}
      alt=""
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      className={className}
      onError={() => setStage((s) => (s === 0 ? 1 : 2))}
    />
  );
}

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

function NewsShimmerSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="skeleton-shimmer rounded-3xl bg-surface-elevated aspect-[16/10] sm:aspect-[21/9]" />
      <div className="space-y-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-shimmer rounded-3xl bg-surface-elevated h-28" />
        ))}
      </div>
    </div>
  );
}

export default function NewsSection({ news, initialRegion = 'local', isLoading = false }) {
  const { t, lang, setReaderItem, setActiveTab } = useApp();
  const [region, setRegion] = useState(initialRegion === 'sports' ? 'local' : initialRegion);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [searchOpenOverlay, setSearchOpenOverlay] = useState(false);
  const sentinelRef = useRef(null);
  const catRowRef = useRef(null);
  const overlayInputRef = useRef(null);

  // Zero-lag IntersectionObserver: toggles DOM attribute directly (ZERO scroll listener, ZERO re-render!)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const catRow = catRowRef.current;
    if (!sentinel || !catRow || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      ([entry]) => {
        catRow.dataset.searchHidden = entry.isIntersecting ? 'false' : 'true';
      },
      { threshold: 0, rootMargin: '-140px 0px 0px 0px' }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  const openSearchOverlay = () => {
    setSearchOpenOverlay(true);
    setTimeout(() => overlayInputRef.current?.focus(), 60);
  };

  const closeSearchOverlay = () => {
    setSearchOpenOverlay(false);
  };

  useEffect(() => {
    if (initialRegion === 'local' || initialRegion === 'international') {
      setRegion(initialRegion);
    }
    setVisibleCount(20);
  }, [initialRegion]);

  useEffect(() => {
    const tick = setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(tick);
  }, []);

  const items = useMemo(() => {
    let list = [];
    if (region === 'local') {
      list = (news?.local || []).filter((it) => !SPORTS_EXCLUDE_RE.test(itemBlob(it)));
    } else if (region === 'international') {
      list = (news?.international || []).filter((it) => !SPORTS_EXCLUDE_RE.test(itemBlob(it)));
    } else {
      const apiBiz = news?.business || [];
      const localBiz = (news?.local || []).filter((it) => {
        const b = itemBlob(it);
        return !BIZ_BLACKLIST_RE.test(b) && BIZ_WHITELIST_RE.test(b);
      });
      const globalBiz = (news?.international || []).filter((it) => {
        const b = itemBlob(it);
        return !BIZ_BLACKLIST_RE.test(b) && BIZ_WHITELIST_RE.test(b);
      });
      const seen = new Set();
      list = [...apiBiz, ...localBiz, ...globalBiz].filter((it) => {
        const b = itemBlob(it);
        if (BIZ_BLACKLIST_RE.test(b) || !BIZ_WHITELIST_RE.test(b)) return false;
        const key = String(it.id || it.title?.en || it.title?.si || '');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const langSafe = list.filter((it) => passesLanguageFirewall(pickText(it.title, lang), lang));
    const q = search.trim().toLowerCase();
    if (!q) return langSafe;
    return langSafe.filter((item) => itemBlob(item).toLowerCase().includes(q));
  }, [news, region, search, lang]);

  // Hero Story Image Guarantee: pick newest story with a valid image among first 5 items
  const { hero, listItems } = useMemo(() => {
    if (search.trim() || items.length === 0) return { hero: null, listItems: items.slice(0, visibleCount) };
    const topFiveIdx = items.slice(0, 5).findIndex((it) => Boolean(normalizeImageUrl(it.image)));
    const heroIdx = topFiveIdx >= 0 ? topFiveIdx : 0;
    const chosen = items[heroIdx];
    const rest = items.filter((_, i) => i !== heroIdx).slice(0, visibleCount);
    return { hero: chosen, listItems: rest };
  }, [items, search, visibleCount]);

  const readLabel = lang === 'si' ? 'කියවන්න →' : lang === 'ta' ? 'படிக்க →' : 'Read →';

  const quickDiscoverItems = [
    {
      label: lang === 'si' ? 'සජීවී ක්‍රිකට්' : lang === 'ta' ? 'நேரலை கிரிக்கெட்' : 'Live Cricket',
      icon: Trophy,
      tone: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/12',
      action: () => setActiveTab('sports'),
    },
    {
      label: 'Free CV Maker',
      icon: FileText,
      tone: 'text-sky-700 dark:text-sky-300 bg-sky-500/12',
      action: () => setActiveTab('services'),
    },
    {
      label: lang === 'si' ? 'රාජ්‍ය අයදුම්පත්' : lang === 'ta' ? 'அரசு படிவங்கள்' : 'Gov Forms',
      icon: Landmark,
      tone: 'text-amber-700 dark:text-amber-300 bg-amber-500/12',
      action: () => setActiveTab('services'),
    },
    {
      label: lang === 'si' ? 'අද මිල ගණන්' : lang === 'ta' ? 'இன்றைய விலை' : 'Live Rates',
      icon: Coins,
      tone: 'text-rose-700 dark:text-rose-300 bg-rose-500/12',
      action: () => setActiveTab('services'),
    },
  ];

  return (
    <section className="space-y-4">
      {/* Natural-Scroll Search Bar (slides 1:1 with finger under solid sticky header, ZERO reflow!) */}
      <div className="relative">
        <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.news.searchPlaceholder}
          className="w-full min-h-[42px] bg-surface border border-border rounded-2xl pl-11 pr-10 py-2 text-sm sm:text-base text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        {search.trim() && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface-elevated text-muted hover:text-text flex items-center justify-center active:scale-95"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {/* 1px invisible sentinel watched by IntersectionObserver */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full pointer-events-none -my-3" />

      {/* 100% Solid Opaque Sticky Category Bar + GPU Side Search Icon */}
      <div
        className="sticky-gpu-bar sticky z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2 bg-white dark:bg-[#060b14] border-b border-border"
        style={{ top: 'var(--sl-header-h, 148px)' }}
      >
        <div
          ref={catRowRef}
          data-search-hidden="false"
          className="news-cat-row relative flex flex-nowrap items-center justify-between gap-1.5 min-w-0"
        >
          <div className="news-cat-pills flex flex-nowrap items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setRegion('local')}
              className={`min-h-[36px] px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 ${
                region === 'local'
                  ? 'bg-primary text-primary-fg'
                  : 'bg-surface-elevated text-muted hover:text-text border border-border/70'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{t.news.localTab}</span>
            </button>

            <button
              onClick={() => setRegion('international')}
              className={`min-h-[36px] px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 ${
                region === 'international'
                  ? 'bg-primary text-primary-fg'
                  : 'bg-surface-elevated text-muted hover:text-text border border-border/70'
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{t.news.globalTab}</span>
            </button>

            <button
              onClick={() => setRegion('business')}
              className={`min-h-[36px] px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 ${
                region === 'business'
                  ? 'bg-primary text-primary-fg'
                  : 'bg-surface-elevated text-muted hover:text-text border border-border/70'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'si' ? 'ව්‍යාපාර' : lang === 'ta' ? 'வணிகம்' : 'Business'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openSearchOverlay}
            aria-label={t.news.searchPlaceholder}
            className="news-compact-search-btn ml-auto shrink-0 w-8 h-8 rounded-full bg-surface-elevated border border-border text-primary flex items-center justify-center active:scale-95"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Clean Solid Floating Search Overlay when compact icon is tapped */}
          {searchOpenOverlay && (
            <div className="absolute inset-0 z-10 flex items-center gap-1.5 bg-white dark:bg-[#060b14]">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  ref={overlayInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.news.searchPlaceholder}
                  className="w-full h-9 bg-surface-elevated border border-border rounded-full pl-9 pr-3 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <button
                type="button"
                onClick={closeSearchOverlay}
                aria-label="Close search"
                className="shrink-0 w-9 h-9 rounded-full bg-surface-elevated border border-border text-muted hover:text-text flex items-center justify-center active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Switch Cross-Fade Panel */}
      <div key={region} className="anim-tab-panel space-y-4">
        {items.length === 0 && isLoading ? (
          <NewsShimmerSkeleton />
        ) : items.length === 0 ? (
          <div className="rounded-3xl bg-surface p-10 text-center text-base text-muted shadow-sm">
            {region === 'business'
              ? lang === 'si'
                ? 'දැනට නව ව්‍යාපාර/ආර්ථික පුවත් ලැබෙමින් පවතී...'
                : 'Loading latest verified business & economy stories...'
              : t.news.empty}
          </div>
        ) : (
          <div className="space-y-4">
            {/* High-Impact Hero Story Card (Eager WebP + Zoom Settle Animation) */}
            {hero && (
              <button
                type="button"
                onClick={() => setReaderItem({ type: 'news', data: hero })}
                className="anim-hero-settle w-full text-left relative rounded-3xl overflow-hidden bg-surface shadow-md group block aspect-[16/10] sm:aspect-[21/9] active:scale-[0.985] transition-transform"
              >
                <SmartNewsImage
                  src={hero.image}
                  variant="hero"
                  eager
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(2,6,23,0.96) 0%, rgba(2,6,23,0.72) 50%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 space-y-2 text-white">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full font-extrabold bg-rose-600 text-white">
                      {lang === 'si' ? 'ප්‍රධාන පුවත' : lang === 'ta' ? 'முக்கிய செய்தி' : 'TOP STORY'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full font-semibold bg-white/15">
                      {hero.source}
                    </span>
                    <span className="inline-flex items-center gap-1 text-white/90 ml-auto font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {formatSriLankaTime(hero.timestamp, lang, hero.dateLabel, nowMs)}
                    </span>
                  </div>
                  <h3 className="text-[22px] sm:text-2xl font-extrabold leading-snug line-clamp-2">
                    {pickText(hero.title, lang)}
                  </h3>
                  <div className="flex justify-end pt-0.5">
                    <span className="text-xs sm:text-sm font-bold text-amber-300">{readLabel}</span>
                  </div>
                </div>
              </button>
            )}

            {/* First 3 News Cards (Cascade Stagger) */}
            <div className="space-y-3.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
              {listItems.slice(0, 3).map((article, idx) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setReaderItem({ type: 'news', data: article })}
                  style={{ animationDelay: `${Math.min(idx + 1, 8) * 45}ms` }}
                  className="anim-card-enter w-full text-left rounded-3xl bg-surface shadow-sm hover:shadow-md active:scale-[0.985] transition-all flex gap-3.5 p-4 items-center group"
                >
                  {normalizeImageUrl(article.image) && (
                    <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden bg-surface-elevated shrink-0">
                      <SmartNewsImage
                        src={article.image}
                        variant="thumb"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-primary truncate">{article.source}</span>
                      <span className="inline-flex items-center gap-1 text-muted shrink-0 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {formatSriLankaTime(article.timestamp, lang, article.dateLabel, nowMs)}
                      </span>
                    </div>
                    <h3 className="text-[17px] sm:text-lg font-semibold text-text line-clamp-2 leading-relaxed group-hover:text-primary transition-colors">
                      {pickText(article.title, lang)}
                    </h3>
                    <div className="flex justify-end">
                      <span className="text-xs font-bold text-primary whitespace-nowrap">{readLabel}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Quick Discovery Strip after first 3 news cards */}
            {listItems.length >= 3 && (
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
                {quickDiscoverItems.map((q) => {
                  const Icon = q.icon;
                  return (
                    <button
                      key={q.label}
                      type="button"
                      onClick={q.action}
                      className={`min-h-[44px] inline-flex items-center gap-2 px-4 rounded-2xl text-sm font-bold whitespace-nowrap active:scale-95 transition-transform shrink-0 ${q.tone}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{q.label}</span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Remaining News Cards */}
            {listItems.length > 3 && (
              <div className="space-y-3.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
                {listItems.slice(3).map((article, idx) => {
                  const stagger = idx < 5;
                  return (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => setReaderItem({ type: 'news', data: article })}
                      style={stagger ? { animationDelay: `${(idx + 4) * 45}ms` } : undefined}
                      className={`cv-auto ${
                        stagger ? 'anim-card-enter' : ''
                      } w-full text-left rounded-3xl bg-surface shadow-sm hover:shadow-md active:scale-[0.985] transition-all flex gap-3.5 p-4 items-center group`}
                    >
                      {normalizeImageUrl(article.image) && (
                        <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden bg-surface-elevated shrink-0">
                          <SmartNewsImage
                            src={article.image}
                            variant="thumb"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-primary truncate">{article.source}</span>
                          <span className="inline-flex items-center gap-1 text-muted shrink-0 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            {formatSriLankaTime(article.timestamp, lang, article.dateLabel, nowMs)}
                          </span>
                        </div>
                        <h3 className="text-[17px] sm:text-lg font-semibold text-text line-clamp-2 leading-relaxed group-hover:text-primary transition-colors">
                          {pickText(article.title, lang)}
                        </h3>
                        <div className="flex justify-end">
                          <span className="text-xs font-bold text-primary whitespace-nowrap">{readLabel}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {items.length > visibleCount && (
              <div className="text-center pt-2">
                <button
                  onClick={() => setVisibleCount((c) => c + 12)}
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-surface shadow-sm text-sm font-bold text-primary hover:bg-surface-elevated active:scale-95 transition-all"
                >
                  Load More ({items.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
