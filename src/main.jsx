import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { FontsProvider } from './features/fonts/FontsContext';
import './styles/global.scss';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const appBase = new URL(import.meta.env.BASE_URL, window.location.href);
  const serviceWorkerUrl = new URL('sw.js', appBase);

  navigator.serviceWorker
    .register(serviceWorkerUrl, { scope: appBase.pathname })
    .catch((error) => {
      console.error('Не удалось зарегистрировать service worker:', error);
    });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FontsProvider>
      <App />
    </FontsProvider>
  </StrictMode>,
);
