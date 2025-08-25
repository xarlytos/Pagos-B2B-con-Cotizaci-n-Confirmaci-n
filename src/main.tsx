import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import './index.css';

// Registrar Service Worker solo en producción o si está habilitado explícitamente
const enableServiceWorker = import.meta.env.PROD || localStorage.getItem('enable-sw') === 'true';

if (enableServiceWorker && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✅ Service Worker registrado:', registration.scope);
      })
      .catch((error) => {
        console.warn('❌ Error registrando Service Worker:', error);
      });
  });
} else {
  console.log('🔧 Service Worker deshabilitado en desarrollo. Para habilitarlo: localStorage.setItem("enable-sw", "true")');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
