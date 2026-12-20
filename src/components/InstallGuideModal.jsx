import React from 'react';
import { X, Share, PlusSquare, MoreVertical, Smartphone, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function InstallGuideModal({ open, onClose, mode = 'generic' }) {
  const { lang } = useApp();

  if (!open) return null;

  const isIos = mode === 'ios';
  const isInApp = mode === 'inapp';

  const title = isIos
    ? lang === 'en'
      ? 'Install on iPhone / iPad'
      : lang === 'ta'
      ? 'iPhone / iPad இல் நிறுவவும்'
      : 'iPhone / iPad හි App එක Install කරන්න'
    : isInApp
    ? lang === 'en'
      ? 'Open in Chrome to Install'
      : lang === 'ta'
      ? 'Chrome இல் திறந்து நிறுவவும்'
      : 'Chrome වෙතින් විවෘත කර Install කරන්න'
    : lang === 'en'
    ? 'Install SL Live Alerts App'
    : lang === 'ta'
    ? 'SL Live Alerts App ஐ நிறுவவும்'
    : 'SL Live Alerts App එක Install කරන්න';

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-surface border border-border shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-text leading-tight">
                {title}
              </h3>
              <p className="text-[11px] text-muted mt-0.5">
                {lang === 'en'
                  ? 'Fast access • Works like a native app'
                  : lang === 'ta'
                  ? 'வேகமான அணுகல் • App போல பயன்படுத்தலாம்'
                  : 'වේගවත් ප්‍රවේශය • App එකක් මෙන් භාවිතා කරන්න'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl bg-surface-elevated border border-border text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIos ? (
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-elevated border border-border">
              <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                <Share className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-text">
                  {lang === 'en'
                    ? '1. Tap the Share button below'
                    : lang === 'ta'
                    ? '1. கீழே உள்ள Share பொத்தானை அழுத்தவும்'
                    : '1. පහළ ඇති Share (⬆️) බොත්තම ඔබන්න'}
                </div>
                <p className="text-[11px] text-muted">
                  {lang === 'en'
                    ? 'Located in Safari bottom toolbar.'
                    : lang === 'ta'
                    ? 'Safari கீழ் பகுதியில் உள்ளது.'
                    : 'Safari browser එකේ පහළ තීරුවේ පිහිටා ඇත.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-elevated border border-border">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <PlusSquare className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-text">
                  {lang === 'en'
                    ? '2. Choose "Add to Home Screen"'
                    : lang === 'ta'
                    ? '2. "Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்'
                    : '2. "Add to Home Screen (➕)" තෝරන්න'}
                </div>
                <p className="text-[11px] text-muted">
                  {lang === 'en'
                    ? 'Then tap "Add" in the top-right corner.'
                    : lang === 'ta'
                    ? 'பின்னர் மேல் வலதுபுறத்தில் "Add" அழுத்தவும்.'
                    : 'ඉන්පසු ඉහළ දකුණේ "Add" ඔබන්න.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs sm:text-sm">
            {isInApp && (
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <ExternalLink className="w-4 h-4 text-amber-500 shrink-0" />
                <div className="text-[11px] sm:text-xs font-semibold text-text">
                  {lang === 'en'
                    ? 'You appear to be inside Facebook/WhatsApp browser. Tap ⋮ and choose "Open in Chrome" first.'
                    : lang === 'ta'
                    ? 'Facebook/WhatsApp உலாவியில் உள்ளீர்கள். முதலில் ⋮ அழுத்தி "Open in Chrome" தேர்வு செய்யவும்.'
                    : 'ඔබ සිටින්නේ Facebook/WhatsApp browser එක තුළයි. පළමුව ⋮ ඔබා "Open in Chrome" තෝරන්න.'}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-elevated border border-border">
              <div className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <MoreVertical className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-text">
                  {lang === 'en'
                    ? 'Open Chrome ⋮ Menu → "Install App" / "Add to Home screen"'
                    : lang === 'ta'
                    ? 'Chrome ⋮ Menu → "Install App" / "Add to Home screen" தேர்வு செய்யவும்'
                    : 'Chrome වෙතින් විවෘත කර ඉහළ දකුණු කෙළවරේ ⋮ Menu → "Install App" / "Add to Home screen" තෝරන්න'}
                </div>
                <p className="text-[11px] text-muted mt-0.5">
                  {lang === 'en'
                    ? 'On PC (Chrome/Edge), you can also click the install icon in the address bar.'
                    : lang === 'ta'
                    ? 'PC இல் முகவரிப் பட்டியில் உள்ள Install ஐகானையும் கிளிக் செய்யலாம்.'
                    : 'PC (Chrome/Edge) වලදී Address Bar එකේ දකුණු පස ඇති Install icon එක ක්ලික් කරන්න.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-primary text-primary-fg text-xs sm:text-sm font-extrabold hover:opacity-90 transition-opacity"
        >
          {lang === 'en' ? 'Got it' : lang === 'ta' ? 'புரிந்தது' : 'හරි, තේරුණා'}
        </button>
      </div>
    </div>
  );
}
