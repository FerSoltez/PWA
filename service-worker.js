// service-worker.js
const CACHE_NAME = 'pwa-cache-v1'; // CORREGIDO: era 'pwa=cache-v1'
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    '/images/logo.png',
    '/images/icon-192x192.png',
    '/images/icon-512x512.png'
    // Agrega aquí otros archivos que quieras cachear
];

// Evento INSTALL - Se ejecuta cuando se instala el Service Worker
self.addEventListener('install', (event) => {
    console.log('Service Worker: Instalado');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: Cacheando archivos');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('Service Worker: Todos los archivos fueron cacheados');
                return self.skipWaiting(); // Fuerza al SW a activarse inmediatamente
            })
            .catch((error) => {
                console.log('Service Worker: Error al cachear archivos', error);
            })
    );
});

// Evento ACTIVATE - Se ejecuta cuando el Service Worker se activa
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activado');
    
    const cacheWhiteList = [CACHE_NAME];
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (!cacheWhiteList.includes(cacheName)) {
                        console.log('Service Worker: Eliminando cache viejo', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
        .then(() => {
            console.log('Service Worker: Ahora controla todos los clients');
            return self.clients.claim();
        })
    );
});

// Evento FETCH - Intercepta todas las peticiones de red
self.addEventListener('fetch', (event) => {
    console.log('Service Worker: Fetching', event.request.url);
    
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                // Si existe en cache, devuelve la versión cacheada
                if (cachedResponse) {
                    console.log('Service Worker: Sirviendo desde cache', event.request.url);
                    return cachedResponse;
                }
                
                // Si no está en cache, haz la petición a red
                console.log('Service Worker: Descargando desde red', event.request.url);
                return fetch(event.request)
                    .then((response) => {
                        // Verifica que la respuesta sea válida
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clona la respuesta para guardarla en cache
                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                                console.log('Service Worker: Nuevo recurso guardado en cache', event.request.url);
                            });
                        
                        return response;
                    })
                    .catch((error) => {
                        console.log('Service Worker: Error en fetch', error);
                        // Puedes devolver una página offline personalizada aquí
                        return new Response('Modo offline: No hay conexión a internet');
                    });
            })
    );
});

// Evento MESSAGE - Para comunicación con la app principal
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});