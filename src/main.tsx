import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './styles/app.css';

if (import.meta.env.DEV) {
  // Dev-only console hook for timing models and verifying figures in the browser.
  void Promise.all([
    import('./lib/ai'),
    import('./lib/firebase'),
    import('./data/catalog'),
    import('./lib/threeLive'),
    import('./lib/gltfBounds'),
    import('./lib/webmcp'),
  ]).then(([ai, fb, cat, tl, gb, wmcp]) => {
    (window as unknown as {__concio: unknown}).__concio = {...ai, ...fb, ...cat, ...tl, ...gb, ...wmcp};
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
