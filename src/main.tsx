import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/noto-sans/400.css';
import '@fontsource/noto-sans/700.css';
import '@fontsource/noto-sans-devanagari/400.css';
import '@fontsource/noto-sans-devanagari/700.css';
import '@fontsource/noto-sans-gujarati/400.css';
import '@fontsource/noto-sans-gujarati/700.css';
import './styles.css';
import './game/audio';
import App from './App';
import { enterForest, store } from './state/store';

// Smoke-test hook, only with ?debug in the URL.
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __store: store, __enterForest: enterForest });

// Installable app with offline play. Built site only (needs HTTPS or localhost); failure is harmless.
if (import.meta.env.PROD && import.meta.env.MODE !== 'single' && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
