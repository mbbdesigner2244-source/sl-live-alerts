import React from 'react';
import {
  Waves,
  CloudRain,
  ShieldAlert,
  Zap,
  Droplets,
  CarFront,
  CheckCircle2,
  MapPin,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getDistrictById } from '../data/sriLankaDistricts';
import { formatTimeAgo } from '../utils/geo';
import EngagementBar from './EngagementBar';

const CATEGORY_META = {
  flood: { icon: Waves, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
  weather: { icon: CloudRain, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20' },
  security: { icon: ShieldAlert, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20' },
  power: { icon: Zap, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  water_cut: { icon: Droplets, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
  road: { icon: CarFront, color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-500/10 border-slate-500/20' },
};

// Red reserved strictly for critical/high small badges
const SEVERITY_META = {
  critical: 'bg-danger text-white',
  high: 'bg-danger/15 text-danger border border-danger/35',
  moderate: 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border border-amber-500/25',
  info: 'bg-primary/10 text-primary border border-primary/25',
};

export default function AlertCard({ alert, index = 0 }) {
  const { lang, t, setReaderItem } = useApp();
  const cat = CATEGORY_META[alert.category] || CATEGORY_META.weather;
  const sevBadge = SEVERITY_META[alert.severity] || SEVERITY_META.info;
  const CatIcon = cat.icon;
  const district = getDistrictById(alert.district);

  const title = pickText(alert.title, lang);
  const summary = pickText(alert.summary, lang);
  const districtName = pickText(district.name, lang);
  const sevLabel = t.severity[alert.severity] || alert.severity;
  const catLabel = t.categories[alert.category] || alert.category;

  const shareText = `[${sevLabel}] ${title}\n\n${summary}\n📍 ${districtName} | ${catLabel}\n📡 SL Live Alerts`;

  const openReader = () =>
    setReaderItem({
      type: 'alert',
      data: { ...alert, districtName, catLabel, sevLabel },
    });

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.2) }}
      className="rounded-3xl bg-surface border border-border p-4 sm:p-5 shadow-sm hover:border-primary/40 transition-all"
    >
      {/* Clean top badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cat.bg} ${cat.color}`}>
            <CatIcon className="w-3.5 h-3.5" />
            {catLabel.replace(/^[^\w\u0D80-\u0DFF\u0B80-\u0BFF]+\s*/, '')}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${sevBadge}`}>
            {sevLabel}
          </span>
          {alert.verified && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted font-medium">
          <Clock className="w-3 h-3" />
          {formatTimeAgo(alert.timestamp, lang)}
        </span>
      </div>

      {/* Clickable Title & Summary -> Full Article Reader */}
      <button onClick={openReader} className="w-full text-left group space-y-2">
        <h3 className="text-base sm:text-lg font-extrabold text-text leading-snug group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-3">
          {summary}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted">
            <span className="inline-flex items-center gap-1 text-text/80 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              {districtName}
            </span>
            {alert.source && <span>• {alert.source}</span>}
          </div>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-primary">
            {t.feed.readMore}
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>

      {/* Community reactions, votes, comments, poster, share */}
      <EngagementBar
        itemId={alert.id}
        shareText={shareText}
        posterPayload={{ type: 'alert', data: { ...alert, districtName, catLabel, sevLabel } }}
        onSmartShare={openReader}
      />
    </motion.article>
  );
}
