import React from 'react';
import { Bell, Newspaper, CloudSun, Map, PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BottomNav({ counts = {} }) {
  const { activeTab, setActiveTab, t } = useApp();

  const items = [
    { id: 'feed', label: t.nav.feed, icon: Bell, badge: counts.alerts },
    { id: 'news', label: t.nav.news, icon: Newspaper },
    { id: 'water', label: t.nav.water, icon: CloudSun, badge: counts.highWater },
    { id: 'map', label: t.nav.map, icon: Map },
    { id: 'emergency', label: t.nav.emergency, icon: PhoneCall, isSos: true },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Clean Desktop Pill Navigation (md and up) */}
      <nav className="hidden md:block w-full max-w-6xl min-w-0 mx-auto px-6 pt-4">
        <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-surface border border-border shadow-sm">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? item.isSos
                      ? 'bg-danger text-white shadow-sm'
                      : 'bg-primary text-primary-fg shadow-sm'
                    : item.isSos
                    ? 'text-danger hover:bg-danger/10'
                    : 'text-muted hover:text-text hover:bg-surface-elevated'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                      active ? 'bg-black/20 text-white' : 'bg-surface-elevated text-text'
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

      {/* Fixed Mobile Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 w-full max-w-full glass-panel border-t border-border/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center w-full max-w-md mx-auto px-1 py-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all min-w-0 ${
                  active
                    ? item.isSos
                      ? 'text-danger'
                      : 'text-primary'
                    : item.isSos
                    ? 'text-danger/80'
                    : 'text-muted hover:text-text'
                }`}
              >
                <div
                  className={`relative p-1.5 rounded-xl transition-all ${
                    active
                      ? item.isSos
                        ? 'bg-danger/15'
                        : 'bg-primary/15'
                      : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.badge > 0 && (
                    <span className="absolute -top-0.5 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-fg text-[9px] font-extrabold flex items-center justify-center leading-none">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
