// app.js - VERSIÓN MEJORADA CON REGISTRO DE SERVICE WORKER

// Registrar Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/service-worker.js')
            .then(function(registration) {
                console.log('✅ Service Worker registrado con éxito:', registration.scope);
                
                // Verificar si hay una nueva versión del Service Worker
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('🔄 Nueva versión del Service Worker encontrada');
                    
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('📦 Nueva versión disponible. Recarga para actualizar.');
                            // Aquí podrías mostrar un botón para actualizar
                        }
                    });
                });
            })
            .catch(function(error) {
                console.log('❌ Error al registrar el Service Worker:', error);
            });
        
        // Escuchar cambios en el Service Worker
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            console.log('🎮 Controlador del Service Worker cambiado');
            window.location.reload();
        });
    });
}

// Verificar si la app está en modo standalone (PWA instalada)
if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log('🚀 La app está ejecutándose en modo standalone (PWA instalada)');
    document.body.classList.add('standalone-mode');
}

// Función para verificar el estado del Service Worker
function checkServiceWorkerStatus() {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
        console.log('ℹ️ Service Worker no está controlando la página');
        return false;
    }
    console.log('✅ Service Worker está activo y controlando la página');
    return true;
}

// Función para forzar la actualización del Service Worker
function updateServiceWorker() {
    if (navigator.serviceWorker) {
        navigator.serviceWorker.ready.then(registration => {
            registration.update();
            console.log('🔄 Service Worker actualizado');
        });
    }
}

// Mostrar información de la PWA en consola
console.log('🎯 Mi PWA está funcionando correctamente!');
console.log('📍 Estado del Service Worker:', checkServiceWorkerStatus() ? 'ACTIVO' : 'INACTIVO');

// Ejecutar cuando la página esté completamente cargada
window.addEventListener('DOMContentLoaded', () => {
    console.log('📄 Página completamente cargada');
    // Usar elemento existente en el DOM para mostrar estado del SW
    const statusElement = document.getElementById('sw-status');
    const offlineElement = document.getElementById('offline-message');

    function updateSWStatus() {
        if (!statusElement) return;
        statusElement.textContent = checkServiceWorkerStatus() ? 'SW: ACTIVO' : 'SW: INACTIVO';
        if (checkServiceWorkerStatus()) {
            statusElement.classList.remove('inactive');
        } else {
            statusElement.classList.add('inactive');
        }
    }

    // Mostrar/ocultar mensaje offline
    function updateOnlineStatus() {
        if (!offlineElement) return;
        if (navigator.onLine) {
            offlineElement.classList.remove('show');
        } else {
            offlineElement.classList.add('show');
        }
    }

    // Inicializar estados
    updateSWStatus();
    updateOnlineStatus();

    // Escuchar cambios de conectividad
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Si hay cambios en el SW, actualizar el indicador
    if (navigator.serviceWorker) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            console.log('🎮 Controlador del Service Worker cambiado');
            updateSWStatus();
        });
        navigator.serviceWorker.ready.then(() => updateSWStatus());
    }
});