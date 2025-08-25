// Service Worker minimalista para evitar bugs de recarga
console.log('Service Worker: Iniciando versión estable');

const CACHE_NAME = 'payment-app-stable-v1';

// Instalar Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Instalando...');
  // Activar inmediatamente sin esperar
  self.skipWaiting();
});

// Activar Service Worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activando...');
  
  event.waitUntil(
    // Limpiar caches antiguos si existen
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.includes('payment-app') && cacheName !== CACHE_NAME) {
            console.log('Service Worker: Limpiando cache antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activado correctamente');
      return self.clients.claim();
    })
  );
});

// Interceptar peticiones de forma muy simple
self.addEventListener('fetch', (event) => {
  // Solo manejar peticiones GET de nuestra aplicación
  if (event.request.method !== 'GET' || 
      !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Para desarrollo, simplemente pasar todo a la red
  event.respondWith(
    fetch(event.request).catch((error) => {
      console.log('Service Worker: Error de red para:', event.request.url);
      // Si es una navegación, intentar devolver index.html desde cache
      if (event.request.mode === 'navigate') {
        return caches.match('/index.html').then((response) => {
          return response || fetch('/index.html');
        });
      }
      return Promise.reject(error);
    })
  );
});

// Manejar mensajes de forma simple
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Logging de errores sin interferir
self.addEventListener('error', (event) => {
  console.warn('Service Worker error:', event.error);
});

console.log('Service Worker: Listo para usar');