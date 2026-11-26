import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './styles/app.css';

if (import.meta.env.DEV) {
  // Dev-only console hook for timing models directly.
  void Promise.all([import('./lib/ai'), import('./lib/firebase')]).then(([ai, fb]) => {
    (window as unknown as {__concio: unknown}).__concio = {...ai, ...fb};
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
