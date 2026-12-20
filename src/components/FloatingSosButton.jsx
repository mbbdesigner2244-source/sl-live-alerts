import React from 'react';
import { PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * High-contrast Floating SOS Pill at bottom-left (never collides with AI button at bottom-right).
 * Always reachable in 1 tap from any screen.
 */
export default function FloatingSosButton() {
  const { activeTab, setActiveTab, lang } = useApp();

  if (activeTab === 'emergency') return null;

  return (
    <button
      type="button"
      onClick={() => {
        setActiveTab('emergency');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      aria-label={
        lang === 'si'
          ? 'හදිසි ඇමතුම් (SOS)'
          : lang === 'ta'
          ? 'அவசர அழைப்புகள் (SOS)'
          : 'Emergency SOS'
      }
      className="no-print anim-float-pop fixed bottom-5 left-4 z-50 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-600 text-white font-extrabold text-sm shadow-lg ring-2 ring-white/30 hover:bg-rose-700 active:scale-95 transition-all"
    >
      <PhoneCall className="w-4 h-4 shrink-0" />
      <span>SOS</span>
    </button>
  );
}
