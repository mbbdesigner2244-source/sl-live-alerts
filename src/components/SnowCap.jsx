import React from 'react';
import { FESTIVE_MODE } from './ChristmasSnowfall';

/**
 * Organic lumpy 3D snow cap sitting along the top edge of buttons / pills / tabs.
 * Parent element should have className="snow-cap-btn".
 */
export function ButtonSnowCap({ round = false }) {
  if (!FESTIVE_MODE) return null;

  if (round) {
    return (
      <svg
        viewBox="0 0 80 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="no-print snow-cap-btn-circle"
      >
        <defs>
          <linearGradient id="slSnowBtnRound" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="72%" stopColor="#f0f9ff" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
        </defs>
        <path
          d="M6 12 C12 2, 26 1, 40 3 C54 1, 68 3, 74 12 C75 15, 70 16, 66 13 C62 11, 56 14, 50 11 C44 9, 36 13, 30 11 C24 9, 17 15, 12 12 C8 15, 5 14, 6 12 Z"
          fill="url(#slSnowBtnRound)"
          stroke="rgba(56,189,248,0.45)"
          strokeWidth="0.7"
        />
        <ellipse cx="28" cy="5.5" rx="9" ry="2" fill="#ffffff" opacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="no-print snow-cap-btn-svg"
    >
      <defs>
        <linearGradient id="slSnowBtnGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#ccebfb" />
        </linearGradient>
      </defs>
      <path
        d="M2 11 C6 3, 18 2, 28 5 C36 1, 52 1, 62 5 C72 2, 86 2, 95 5 C104 2, 115 4, 118 11 C119 15, 113 17, 110 13 C106 10, 99 13, 92 11 C84 9, 77 15, 71 12 C64 9, 55 12, 46 11 C38 10, 31 15, 25 12 C18 9, 10 15, 6 12 C3 15, 1 14, 2 11 Z"
        fill="url(#slSnowBtnGrad)"
        stroke="rgba(56,189,248,0.42)"
        strokeWidth="0.65"
      />
      <ellipse cx="26" cy="6" rx="8" ry="1.8" fill="#ffffff" opacity="0.92" />
      <ellipse cx="78" cy="5.5" rx="10" ry="1.8" fill="#ffffff" opacity="0.9" />
    </svg>
  );
}

const DRIFT_PATHS = {
  'left-heavy':
    'M2 13 C8 1, 24 0, 38 4 C50 1, 66 3, 76 7 C92 5, 118 6, 134 8 C154 6, 178 4, 198 7 C216 5, 232 7, 238 13 C239 16, 231 17, 224 14 C214 11, 200 14, 186 12 C170 10, 152 15, 136 12 C118 9, 98 15, 82 12 C64 10, 48 16, 36 13 C24 10, 12 16, 6 14 C3 16, 1 15, 2 13 Z',
  'right-heavy':
    'M2 13 C10 6, 28 5, 46 8 C66 5, 92 7, 116 8 C134 4, 154 2, 172 5 C188 1, 208 0, 224 4 C232 6, 237 9, 238 13 C239 16, 232 17, 226 14 C216 11, 204 16, 192 12 C178 9, 162 15, 148 12 C132 10, 116 14, 98 12 C80 10, 62 15, 46 12 C32 10, 16 15, 8 13 C4 16, 1 15, 2 13 Z',
  'center-mound':
    'M2 13 C10 6, 30 6, 52 8 C72 5, 92 1, 118 1 C144 1, 168 5, 188 8 C208 6, 228 7, 238 13 C239 16, 232 17, 225 14 C214 11, 198 14, 182 12 C164 10, 146 15, 128 12 C112 9, 96 15, 78 12 C60 10, 42 15, 26 12 C14 10, 8 15, 4 13 Z',
};

/**
 * Natural organic snow drift sitting on top of major dashboard/news/cricket cards.
 * Supports 3 varied silhouettes so cards look naturally snow-covered.
 */
export function CardSnowDrift({ variant = 'left-heavy' }) {
  if (!FESTIVE_MODE) return null;
  const path = DRIFT_PATHS[variant] || DRIFT_PATHS['left-heavy'];
  const gradId = `slSnowCardGrad-${variant}`;

  return (
    <svg
      viewBox="0 0 240 20"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="no-print snow-cap-card-svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill={`url(#${gradId})`}
        stroke="rgba(56,189,248,0.4)"
        strokeWidth="0.7"
      />
      {/* Subtle frost sparkle crystals on corners */}
      <circle className="frost-sparkle" cx="18" cy="7" r="1.4" fill="#ffffff" />
      <circle
        className="frost-sparkle"
        cx="218"
        cy="8"
        r="1.3"
        fill="#e0f2fe"
        style={{ animationDelay: '1.1s' }}
      />
      <circle
        className="frost-sparkle"
        cx="122"
        cy="4"
        r="1.2"
        fill="#ffffff"
        style={{ animationDelay: '2.0s' }}
      />
    </svg>
  );
}

/**
 * Soft rolling bottom snowdrift ground mound with 3 subtle pine tree silhouettes.
 */
export function FooterSnowGround() {
  if (!FESTIVE_MODE) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print footer-snowdrift w-full overflow-hidden -mb-24 pt-6 relative"
    >
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="w-full h-14 sm:h-16 block"
      >
        <defs>
          <linearGradient id="slGroundSnow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#e0f2fe" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Distant rolling snow hill */}
        <path
          d="M0 44 C180 18, 360 54, 580 34 C790 14, 980 48, 1200 28 L1200 72 L0 72 Z"
          fill="rgba(224,242,254,0.45)"
        />

        {/* Subtle minimalist pine tree silhouettes */}
        <g fill="rgba(4,120,87,0.42)">
          {/* Left pine */}
          <polygon points="88,42 74,56 102,56" />
          <polygon points="88,33 77,46 99,46" />
          <polygon points="88,24 80,36 96,36" />
          {/* Right pair */}
          <polygon points="1086,40 1071,55 1101,55" />
          <polygon points="1086,30 1074,44 1098,44" />
          <polygon points="1086,21 1077,34 1095,34" />

          <polygon points="1116,44 1105,56 1127,56" />
          <polygon points="1116,36 1108,47 1124,47" />
        </g>

        {/* Foreground soft snowdrift mound */}
        <path
          d="M0 52 C140 34, 300 62, 500 44 C710 26, 920 60, 1200 42 L1200 72 L0 72 Z"
          fill="url(#slGroundSnow)"
        />
      </svg>
    </div>
  );
}
