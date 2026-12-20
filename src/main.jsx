import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './styles/christmas-snowcaps.css';
import { initScrollCompactEngine } from './utils/scrollCompactEngine';

initScrollCompactEngine();

// Register Safe Network-First Service Worker for PWA installability without stale API/UI caching.
// (/api/* requests are 100% Network-Only inside public/sw.js.)
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname)
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        reg.update?.().catch(() => {});
      })
      .catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
