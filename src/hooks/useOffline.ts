import { useState, useEffect, useCallback } from 'react';
import { offlineManager } from '../lib/offline';

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingActions, setPendingActions] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Inicializar offline manager
    offlineManager.init();

    // Listener para cambios de conectividad
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineActions();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Sincronizar acciones pendientes al cargar
    updatePendingActions();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const updatePendingActions = useCallback(async () => {
    try {
      const actions = await offlineManager.getOfflineActions();
      setPendingActions(actions.length);
    } catch (error) {
      console.error('Error updating pending actions:', error);
    }
  }, []);

  const syncOfflineActions = useCallback(async () => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);
    
    try {
      await offlineManager.sync();
      await updatePendingActions();
      
      // Mostrar notificación de sincronización exitosa
      if ('serviceWorker' in navigator && 'showNotification' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification('Sincronización completada', {
            body: 'Todos los datos han sido sincronizados',
            icon: '/icon-192x192.png',
            badge: '/icon-72x72.png',
            tag: 'sync-complete'
          });
        });
      }
    } catch (error) {
      console.error('Error during sync:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, updatePendingActions]);

  const addOfflineAction = useCallback(async (
    type: 'CREATE_PAYMENT' | 'UPDATE_PAYMENT' | 'DELETE_PAYMENT',
    data: any
  ) => {
    try {
      await offlineManager.addOfflineAction({ type, data });
      await updatePendingActions();
      
      // Si estamos online, intentar sincronizar inmediatamente
      if (isOnline) {
        setTimeout(syncOfflineActions, 1000);
      }
    } catch (error) {
      console.error('Error adding offline action:', error);
      throw error;
    }
  }, [isOnline, syncOfflineActions, updatePendingActions]);

  const cacheData = useCallback(async (key: string, data: any) => {
    try {
      await offlineManager.cacheData(key, data);
    } catch (error) {
      console.error('Error caching data:', error);
    }
  }, []);

  const getCachedData = useCallback(async (key: string) => {
    try {
      return await offlineManager.getCachedData(key);
    } catch (error) {
      console.error('Error getting cached data:', error);
      return null;
    }
  }, []);

  return {
    isOnline,
    pendingActions,
    isSyncing,
    addOfflineAction,
    syncOfflineActions,
    cacheData,
    getCachedData,
  };
}