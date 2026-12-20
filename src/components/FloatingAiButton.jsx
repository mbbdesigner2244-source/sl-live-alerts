import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Floating AI Assistant Pill at bottom-right (balanced with SOS pill at bottom-left).
 * Opens the SL Live AI Assistant Chat Drawer smoothly.
 */
export default function FloatingAiButton() {
  const { aiState, openAiWithPrompt, lang } = useApp();

  if (aiState.open) return null;

  return (
    <button
      type="button"
      onClick={() => openAiWithPrompt('')}
      aria-label="Open SL Live AI Assistant"
      title="SL Live AI Assistant"
      className="no-print anim-float-pop ai-pulse-halo fixed bottom-5 right-4 z-50 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 via-cyan-600 to-indigo-600 text-white font-extrabold text-sm shadow-lg ring-2 ring-white/25 hover:scale-105 active:scale-95 transition-transform"
    >
      <Sparkles className="w-4 h-4 shrink-0" />
      <span>{lang === 'si' ? 'AI සහාය' : lang === 'ta' ? 'AI உதவி' : 'AI'}</span>
    </button>
  );
}
