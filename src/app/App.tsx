import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';

import { I18nProvider } from './providers/I18nProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { QueryProvider } from './providers/QueryProvider';
import { AppLayout } from '../components/Layout/AppLayout';


function AppContent() {
  const [mswReady, setMswReady] = useState(false);
  const [mswError, setMswError] = useState(false);

  useEffect(() => {
    // Initialize MSW
    if (typeof window !== 'undefined') {
      import('../mocks/browser')
        .then(({ worker }) => {
          return worker.start({
            onUnhandledRequest: 'bypass',
            serviceWorker: {
              url: '/mockServiceWorker.js'
            }
          });
        })
        .then(() => {
          console.log('MSW started successfully');
          setMswReady(true);
        })
        .catch((error) => {
          console.error('Failed to start MSW:', error);
          setMswError(true);
          setMswReady(true); // Continue without MSW
        });
    } else {
      setMswReady(true);
    }
  }, []);

  // Show loading while MSW initializes
  if (!mswReady) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Inicializando aplicación...</p>
        </div>
      </div>
    );
  }

  // Show error if MSW failed but continue
  if (mswError) {
    console.warn('Running without MSW - API calls may fail');
  }

  return <AppLayout />;
}

function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <QueryProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </QueryProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}

export default App;