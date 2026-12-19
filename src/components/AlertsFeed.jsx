import React, { useMemo, useState } from 'react';
import { Search, Filter, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import AlertCard from './AlertCard';

const CATEGORY_KEYS = ['all', 'flood', 'weather', 'security', 'power', 'water_cut', 'road'];

export default function AlertsFeed({ alerts }) {
  const { t, lang, districtId, activeDistrict } = useApp();
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [onlyMyDistrict, setOnlyMyDistrict] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (alerts || []).filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (onlyMyDistrict && a.district !== districtId) return false;
      if (!q) return true;
      const hay = [
        a.title?.si, a.title?.en, a.title?.ta,
        a.summary?.si, a.summary?.en, a.summary?.ta,
        a.district, a.source,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [alerts, category, search, onlyMyDistrict, districtId]);

  return (
    <section className="space-y-4">
      {/* Filters */}
      <div className="card-border rounded-2xl bg-surface border border-border p-3 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.feed.searchPlaceholder}
              className="w-full bg-surface-elevated border border-border rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none focus:border-primary"
            />
          </div>

          <button
            onClick={() => setOnlyMyDistrict((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all shrink-0 ${
              onlyMyDistrict
                ? 'bg-primary text-primary-fg border-primary'
                : 'bg-surface-elevated text-text border-border hover:border-primary/50'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {onlyMyDistrict
                ? `${pickText(activeDistrict.name, lang)}`
                : t.feed.filterDistrict}
            </span>
          </button>
        </div>

        {/* 6 Category Pills */}
        <div className="w-full max-w-full min-w-0 flex flex-wrap items-center gap-1.5 pb-0.5">
          <Filter className="w-3.5 h-3.5 text-muted shrink-0 mr-1" />
          {CATEGORY_KEYS.map((key) => {
            const active = category === key;
            return (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all shrink-0 ${
                  active
                    ? 'bg-primary text-primary-fg border-primary'
                    : 'bg-surface-elevated text-muted border-border hover:text-text hover:border-primary/40'
                }`}
              >
                {t.categories[key]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-border p-8 text-center text-sm text-muted">
          {t.feed.noAlerts}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((alert, idx) => (
            <AlertCard key={alert.id} alert={alert} index={idx} />
          ))}
        </div>
      )}
    </section>
  );
}
