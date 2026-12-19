import React from 'react';
import { PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function FloatingSOSButton() {
  const { activeTab, setActiveTab } = useApp();
  if (activeTab === 'emergency') return null;

  return (
    <button
      onClick={() => {
        setActiveTab('emergency');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      aria-label="Open Emergency SOS & Dialer"
      className="fixed bottom-20 right-4 sm:right-6 z-40 group flex items-center gap-2 pl-3.5 pr-4 py-3 rounded-full bg-danger text-white font-black text-sm shadow-danger hover:scale-105 active:scale-95 transition-transform"
    >
      <span className="absolute inset-0 rounded-full bg-danger animate-ping-soft opacity-50 -z-10" />
      <PhoneCall className="w-5 h-5" />
      <span className="tracking-wider">SOS</span>
    </button>
  );
}
