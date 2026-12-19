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
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { getDistrictById } from '../data/sriLankaDistricts';
import { formatTimeAgo } from '../utils/geo';
import EngagementBar from './EngagementBar';

const CATEGORY_META = {
  flood: { icon: Waves, color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/35' },
  weather: { icon: CloudRain, color: 'text-indigo-400', bg: 'bg-indigo-500/15 border-indigo-500/35' },
  security: { icon: ShieldAlert, color: 'text-rose-400', bg: 'bg-rose-500/15 border-rose-500/35' },
  power: { icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/35' },
  water_cut: { icon: Droplets, color: 'text-cyan-400', bg: 'bg-cyan-500/15 border-cyan-500/35' },
  road: { icon: CarFront, color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/35' },
};

const SEVERITY_META = {
  critical: { stripe: 'border-l-danger', badge: 'bg-danger text-white' },
  high: { stripe: 'border-l-accent', badge: 'bg-accent/20 text-accent border border-accent/40' },
  moderate: { stripe: 'border-l-warning', badge: 'bg-warning/20 text-warning border border-warning/40' },
  info: { stripe: 'border-l-info', badge: 'bg-info/15 text-info border border-info/35' },
};

export default function AlertCard({ alert, index = 0 }) {
  const { lang, t } = useApp();
  const cat = CATEGORY_META[alert.category] || CATEGORY_META.weather;
  const sev = SEVERITY_META[alert.severity] || SEVERITY_META.info;
  const CatIcon = cat.icon;
  const district = getDistrictById(alert.district);

  const title = pickText(alert.title, lang);
  const summary = pickText(alert.summary, lang);
  const districtName = pickText(district.name, lang);
  const sevLabel = t.severity[alert.severity] || alert.severity;
  const catLabel = t.categories[alert.category] || alert.category;

  const shareText = `🚨 [${sevLabel}] ${title}\n\n${summary}\n📍 ${districtName} | ${catLabel}\n📡 SL Live Alerts`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
      className={`card-border rounded-2xl bg-surface border border-border border-l-4 ${sev.stripe} p-4 shadow-sm hover:border-primary/40 transition-colors`}
    >
      {/* Top badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${cat.bg} ${cat.color}`}>
            <CatIcon className="w-3 h-3" />
            {catLabel}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${sev.badge}`}>
            {sevLabel}
          </span>
          {alert.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success border border-success/35">
              <CheckCircle2 className="w-3 h-3" />
              {t.feed.verified}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted font-medium">
          <Clock className="w-3 h-3" />
          {formatTimeAgo(alert.timestamp, lang)}
        </span>
      </div>

      {/* Title & Summary */}
      <h3 className="text-sm sm:text-base font-extrabold text-text leading-snug mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-muted leading-relaxed mb-2.5">
        {summary}
      </p>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-muted">
        <span className="inline-flex items-center gap-1 text-text/90">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          {districtName}
        </span>
        {alert.source && (
          <span>
            {t.feed.source}: <span className="text-text/80">{alert.source}</span>
          </span>
        )}
      </div>

      {/* Community reactions, votes, comments, poster, WhatsApp */}
      <EngagementBar
        itemId={alert.id}
        shareText={shareText}
        posterPayload={{ type: 'alert', data: { ...alert, districtName, catLabel, sevLabel } }}
      />
    </motion.article>
  );
}
