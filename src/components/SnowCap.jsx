import React from 'react';
import { FESTIVE_MODE } from './ChristmasSnowfall';

/**
 * Pure SVG 3D snow cap for buttons/tabs/pills (zero CSS filter: drop-shadow cost).
 * Depth shadow is baked directly as a subtle icy-blue SVG path underneath.
 */
export const ButtonSnowCap = React.memo(function ButtonSnowCap({ round = false }) {
  if (!FESTIVE_MODE) return null;

  if (round) {
    return (
      <svg
        viewBox="0 0 80 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="no-print snow-cap-btn-circle"
      >
        <path
          d="M6 13.5 C12 4, 26 3, 40 5 C54 3, 68 5, 74 13.5 C75 16.5, 70 17.5, 66 14.5 C62 12.5, 56 15.5, 50 12.5 C44 10.5, 36 14.5, 30 12.5 C24 10.5, 17 16.5, 12 13.5 C8 16.5, 5 15.5, 6 13.5 Z"
          fill="rgba(14,116,144,0.22)"
        />
        <path
          d="M6 12 C12 2, 26 1, 40 3 C54 1, 68 3, 74 12 C75 15, 70 16, 66 13 C62 11, 56 14, 50 11 C44 9, 36 13, 30 11 C24 9, 17 15, 12 12 C8 15, 5 14, 6 12 Z"
          fill="#f0f9ff"
          stroke="rgba(56,189,248,0.42)"
          strokeWidth="0.6"
        />
        <ellipse cx="28" cy="5.5" rx="9" ry="2" fill="#ffffff" />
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
      <path
        d="M2 12.5 C6 4.5, 18 3.5, 28 6.5 C36 2.5, 52 2.5, 62 6.5 C72 3.5, 86 3.5, 95 6.5 C104 3.5, 115 5.5, 118 12.5 C119 16.5, 113 18, 110 14.5 C106 11.5, 99 14.5, 92 12.5 C84 10.5, 77 16.5, 71 13.5 C64 10.5, 55 13.5, 46 12.5 C38 11.5, 31 16.5, 25 13.5 C18 10.5, 10 16.5, 6 13.5 C3 16.5, 1 15.5, 2 12.5 Z"
        fill="rgba(14,116,144,0.22)"
      />
      <path
        d="M2 11 C6 3, 18 2, 28 5 C36 1, 52 1, 62 5 C72 2, 86 2, 95 5 C104 2, 115 4, 118 11 C119 15, 113 17, 110 13 C106 10, 99 13, 92 11 C84 9, 77 15, 71 12 C64 9, 55 12, 46 11 C38 10, 31 15, 25 12 C18 9, 10 15, 6 12 C3 15, 1 14, 2 11 Z"
        fill="#f0f9ff"
        stroke="rgba(56,189,248,0.4)"
        strokeWidth="0.6"
      />
      <ellipse cx="26" cy="5.8" rx="8" ry="1.8" fill="#ffffff" />
      <ellipse cx="78" cy="5.4" rx="10" ry="1.8" fill="#ffffff" />
    </svg>
  );
});

const DRIFT_PATHS = {
  'left-heavy':
    'M2 13 C8 1, 24 0, 38 4 C50 1, 66 3, 76 7 C92 5, 118 6, 134 8 C154 6, 178 4, 198 7 C216 5, 232 7, 238 13 C239 16, 231 17, 224 14 C214 11, 200 14, 186 12 C170 10, 152 15, 136 12 C118 9, 98 15, 82 12 C64 10, 48 16, 36 13 C24 10, 12 16, 6 14 C3 16, 1 15, 2 13 Z',
  'right-heavy':
    'M2 13 C10 6, 28 5, 46 8 C66 5, 92 7, 116 8 C134 4, 154 2, 172 5 C188 1, 208 0, 224 4 C232 6, 237 9, 238 13 C239 16, 232 17, 226 14 C216 11, 204 16, 192 12 C178 9, 162 15, 148 12 C132 10, 116 14, 98 12 C80 10, 62 15, 46 12 C32 10, 16 15, 8 13 C4 16, 1 15, 2 13 Z',
  'center-mound':
    'M2 13 C10 6, 30 6, 52 8 C72 5, 92 1, 118 1 C144 1, 168 5, 188 8 C208 6, 228 7, 238 13 C239 16, 232 17, 225 14 C214 11, 198 14, 182 12 C164 10, 146 15, 128 12 C112 9, 96 15, 78 12 C60 10, 42 15, 26 12 C14 10, 8 15, 4 13 Z',
};

/**
 * Pure SVG organic snow drift for cards (zero CSS filter: drop-shadow cost).
 */
export const CardSnowDrift = React.memo(function CardSnowDrift({ variant = 'left-heavy' }) {
  if (!FESTIVE_MODE) return null;
  const path = DRIFT_PATHS[variant] || DRIFT_PATHS['left-heavy'];

  return (
    <svg
      viewBox="0 0 240 20"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="no-print snow-cap-card-svg"
    >
      <path d={path} fill="rgba(14,116,144,0.2)" transform="translate(0, 1.8)" />
      <path
        d={path}
        fill="#f0f9ff"
        stroke="rgba(56,189,248,0.38)"
        strokeWidth="0.65"
      />
      <circle className="frost-sparkle" cx="18" cy="7" r="1.4" fill="#ffffff" />
      <circle
        className="frost-sparkle"
        cx="218"
        cy="8"
        r="1.3"
        fill="#e0f2fe"
        style={{ animationDelay: '1.1s' }}
      />
    </svg>
  );
});

/**
 * Soft rolling bottom snowdrift ground mound with 3 subtle pine tree silhouettes.
 */
export const FooterSnowGround = React.memo(function FooterSnowGround() {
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
        <path
          d="M0 44 C180 18, 360 54, 580 34 C790 14, 980 48, 1200 28 L1200 72 L0 72 Z"
          fill="rgba(224,242,254,0.42)"
        />
        <g fill="rgba(4,120,87,0.42)">
          <polygon points="88,42 74,56 102,56" />
          <polygon points="88,33 77,46 99,46" />
          <polygon points="88,24 80,36 96,36" />
          <polygon points="1086,40 1071,55 1101,55" />
          <polygon points="1086,30 1074,44 1098,44" />
          <polygon points="1086,21 1077,34 1095,34" />
          <polygon points="1116,44 1105,56 1127,56" />
          <polygon points="1116,36 1108,47 1124,47" />
        </g>
        <path
          d="M0 52 C140 34, 300 62, 500 44 C710 26, 920 60, 1200 42 L1200 72 L0 72 Z"
          fill="rgba(240,249,255,0.9)"
        />
      </svg>
    </div>
  );
});
