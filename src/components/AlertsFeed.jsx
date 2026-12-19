import React, { useMemo, useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import AlertCard from './AlertCard';

const CATEGORY_KEYS = ['all', 'power', 'water_cut', 'road', 'flood', 'weather', 'security'];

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
      {/* Spacious Search & Clean Category Pills */}
      <div className="rounded-3xl bg-surface border border-border p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.feed.searchPlaceholder}
              className="w-full bg-surface-elevated border border-border rounded-2xl pl-10 pr-3 py-2.5 text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <button
            onClick={() => setOnlyMyDistrict((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all shrink-0 ${
              onlyMyDistrict
                ? 'bg-primary text-primary-fg border-primary'
                : 'bg-surface-elevated text-text border-border hover:border-primary/40'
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

        {/* Clean Category Pills */}
        <div className="w-full max-w-full min-w-0 flex flex-wrap items-center gap-1.5">
          {CATEGORY_KEYS.map((key) => {
            const active = category === key;
            return (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
                  active
                    ? 'bg-primary text-primary-fg border-primary shadow-sm'
                    : 'bg-surface-elevated text-muted border-transparent hover:text-text hover:border-border'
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
        <div className="rounded-3xl bg-surface border border-border p-10 text-center text-sm text-muted">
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
