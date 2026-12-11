import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/pixel.css';

if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Unregister any stale PWA service workers from V1/V2 so Dev always loads fresh V3 Turn-Based code
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.getRegistrations().then((regs) => {
      const promises = regs.map((r) => r.unregister());
      const cachePromise =
        'caches' in window
          ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
          : Promise.resolve();
      Promise.all([...promises, cachePromise]).then(() => {
        if (hadController && !sessionStorage.getItem('questbit_sw_cleared')) {
          sessionStorage.setItem('questbit_sw_cleared', '1');
          window.location.reload();
        }
      });
    });
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    });
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
