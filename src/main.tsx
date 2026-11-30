import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './styles/app.css';

if (import.meta.env.DEV) {
  // Dev-only console hook for timing models and verifying figures in the browser.
  void Promise.all([
    import('./lib/ai'),
    import('./lib/auth'),
    import('./lib/firebase'),
    import('./data/catalog'),
    import('./lib/threeLive'),
    import('./lib/gltfBounds'),
    import('./lib/webmcp'),
  ]).then(([ai, authMod, fb, cat, tl, gb, wmcp]) => {
    (window as unknown as {__concio: unknown}).__concio = {...ai, ...authMod, ...fb, ...cat, ...tl, ...gb, ...wmcp};
  });
}

// Production only: the service worker caches the built app so Concio relaunches
// offline, where study runs on Gemini Nano. In dev it would serve stale modules.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // No service worker (private mode, blocked storage): the app still works online.
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
