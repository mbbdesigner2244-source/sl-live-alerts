import React from 'react';
import { Bell, Waves, CloudRain, Map, PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function NavigationTabs({ counts = {} }) {
  const { activeTab, setActiveTab, t } = useApp();

  const items = [
    { id: 'feed', label: t.nav.feed, icon: Bell, badge: counts.alerts },
    { id: 'water', label: t.nav.water, icon: Waves, badge: counts.highWater, badgeDanger: true },
    { id: 'weather', label: t.nav.weather, icon: CloudRain },
    { id: 'map', label: t.nav.map, icon: Map },
    { id: 'emergency', label: t.nav.emergency, icon: PhoneCall, isSos: true },
  ];

  return (
    <nav className="max-w-7xl mx-auto px-3 sm:px-6 pt-3">
      <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap no-scrollbar pb-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-all shrink-0 ${
                active
                  ? item.isSos
                    ? 'bg-danger text-white border-danger shadow-danger'
                    : 'bg-primary text-primary-fg border-primary shadow-glow'
                  : item.isSos
                  ? 'bg-danger/10 text-danger border-danger/30 hover:bg-danger/20'
                  : 'bg-surface border-border text-muted hover:text-text hover:border-primary/40'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                    active
                      ? 'bg-black/25 text-white'
                      : item.badgeDanger
                      ? 'bg-danger text-white'
                      : 'bg-surface-elevated text-text'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
