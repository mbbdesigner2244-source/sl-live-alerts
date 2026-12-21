import React from 'react';
import { Radio, Play, Pause, X, Loader2 } from 'lucide-react';
import { useRadio } from '../context/RadioContext';
import { useApp } from '../context/AppContext';

/**
 * Compact 100% Solid Opaque Floating Radio Mini-Player.
 * Positioned at bottom-20 so it NEVER covers Floating SOS or AI buttons!
 */
export default function RadioMiniPlayer() {
  const { currentStation, isPlaying, isBuffering, togglePlay, stopRadio } = useRadio();
  const { lang } = useApp();

  if (!currentStation) return null;

  return (
    <div className="no-print fixed bottom-20 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40 rounded-2xl bg-white dark:bg-[#060b14] border border-border shadow-xl px-3 py-2 flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-rose-600/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
        {isPlaying ? (
          <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
            <span className="eq-bar w-1 bg-rose-500 rounded-full" style={{ animationDelay: '0s' }} />
            <span className="eq-bar w-1 bg-rose-500 rounded-full" style={{ animationDelay: '0.18s' }} />
            <span className="eq-bar w-1 bg-rose-500 rounded-full" style={{ animationDelay: '0.36s' }} />
          </div>
        ) : (
          <Radio className="w-4 h-4" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-xs font-extrabold text-text truncate">{currentStation.name}</div>
        <div className="text-[10px] font-bold text-rose-500 uppercase tracking-wide">
          {isBuffering
            ? lang === 'si'
              ? 'සම්බන්ධ වෙමින්...'
              : 'Connecting...'
            : isPlaying
            ? lang === 'si'
              ? '● සජීවී ගුවන්විදුලි'
              : '● LIVE RADIO'
            : lang === 'si'
            ? 'නතර කර ඇත'
            : 'Paused'}
        </div>
      </div>

      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause radio' : 'Play radio'}
        className="w-9 h-9 rounded-xl bg-primary text-primary-fg flex items-center justify-center shrink-0 active:scale-95"
      >
        {isBuffering ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4 ml-0.5" />
        )}
      </button>

      <button
        type="button"
        onClick={stopRadio}
        aria-label="Close mini player"
        className="w-8 h-8 rounded-xl bg-surface-elevated text-muted hover:text-text flex items-center justify-center shrink-0 active:scale-95"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
