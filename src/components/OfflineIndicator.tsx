import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi, RefreshCw, Clock } from 'lucide-react';
import { useOffline } from '../hooks/useOffline';

export function OfflineIndicator() {
  const { isOnline, pendingActions, isSyncing, syncOfflineActions } = useOffline();

  if (isOnline && pendingActions === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <motion.div
          className={`
            flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl backdrop-blur-sm border
            ${isOnline 
              ? 'bg-primary-50/90 dark:bg-primary-900/30 border-primary-200 dark:border-primary-700' 
              : 'bg-error-50/90 dark:bg-error-900/30 border-error-200 dark:border-error-700'
            }
          `}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center gap-2">
            {isSyncing ? (
              <RefreshCw className="w-5 h-5 animate-spin text-primary-600 dark:text-primary-400" />
            ) : isOnline ? (
              <Wifi className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            ) : (
              <WifiOff className="w-5 h-5 text-error-600 dark:text-error-400" />
            )}
            
            <div>
              <div className={`text-sm font-medium ${
                isOnline 
                  ? 'text-primary-900 dark:text-primary-100' 
                  : 'text-error-900 dark:text-error-100'
              }`}>
                {isSyncing ? 'Sincronizando...' : isOnline ? 'En línea' : 'Sin conexión'}
              </div>
              
              {pendingActions > 0 && (
                <div className="flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-400">
                  <Clock className="w-3 h-3" />
                  {pendingActions} acciones pendientes
                </div>
              )}
            </div>
          </div>

          {isOnline && pendingActions > 0 && !isSyncing && (
            <button
              onClick={syncOfflineActions}
              className="px-3 py-1 bg-primary-500 hover:bg-primary-600 text-white text-xs font-medium rounded-lg transition-colors"
            >
              Sincronizar
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}