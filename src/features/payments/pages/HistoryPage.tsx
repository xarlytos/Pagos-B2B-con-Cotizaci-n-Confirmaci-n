import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { 
  TrendingUp, Download, RefreshCw, Filter, BarChart3, 
  Calendar, DollarSign, Activity, AlertTriangle, 
  CheckCircle2, Clock, Zap, Eye, Settings, CreditCard,
  FileText, Database, Wallet
} from 'lucide-react';
import { getPaymentHistory } from '../services/paymentsMock';
import { FiltersBar } from '../components/FiltersBar';
import { PaymentsTable } from '../components/PaymentsTable';
import { PaymentFilters } from '@/types/payment';
import { saveFilters, loadFilters } from '@/lib/storage';
import { formatCurrency } from '@/lib/currency';

export function HistoryPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [savedFilters, setSavedFilters] = useState<Array<{ name: string; filters: any }>>([]);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  
  // Initialize filters from URL params or localStorage
  const [filters, setFilters] = useState<PaymentFilters>(() => {
    const urlFilters: PaymentFilters = {
      state: searchParams.get('state') as any || undefined,
      network: searchParams.get('network') as any || undefined,
      currency: searchParams.get('currency') as any || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
    };

    // If no URL params, try localStorage
    if (!Object.values(urlFilters).some(v => v !== undefined && v !== 1 && v !== 10)) {
      const savedFilters = loadFilters();
      return { ...urlFilters, ...savedFilters };
    }

    return urlFilters;
  });

  const {
    data: historyData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['paymentHistory', filters],
    queryFn: () => getPaymentHistory(filters),
  });

  // Analytics calculations
  const analytics = useMemo(() => {
    if (!historyData?.payments) return null;
    
    const payments = historyData.payments;
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    
    const thisWeek = payments.filter(p => new Date(p.createdAt) >= oneWeekAgo);
    const lastMonth = payments.filter(p => new Date(p.createdAt) >= oneMonthAgo);
    
    const avgTransactionAmount = payments.reduce((sum, p) => sum + p.amount, 0) / payments.length;
    const largestTransaction = Math.max(...payments.map(p => p.amount));
    const mostUsedNetwork = payments.reduce((acc, p) => {
      acc[p.network] = (acc[p.network] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topNetwork = Object.entries(mostUsedNetwork).sort(([,a], [,b]) => b - a)[0];
    
    return {
      thisWeekCount: thisWeek.length,
      thisWeekVolume: thisWeek.reduce((sum, p) => sum + p.amount, 0),
      lastMonthCount: lastMonth.length,
      lastMonthVolume: lastMonth.reduce((sum, p) => sum + p.amount, 0),
      avgTransactionAmount,
      largestTransaction,
      topNetwork: topNetwork ? topNetwork[0] : 'N/A',
      topNetworkCount: topNetwork ? topNetwork[1] : 0,
      successRate: (payments.filter(p => p.state === 'confirmed').length / payments.length) * 100,
    };
  }, [historyData]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, value.toString());
      }
    });

    setSearchParams(params, { replace: true });
    saveFilters(filters);
  }, [filters, setSearchParams]);

  const handleFiltersChange = (newFilters: PaymentFilters) => {
    setFilters({ ...newFilters, page: 1 }); // Reset to first page when filters change
  };

  const handleClearFilters = () => {
    const clearedFilters: PaymentFilters = {
      page: 1,
      limit: 10,
    };
    setFilters(clearedFilters);
  };

  const handleSaveFilter = (name: string, filterData: any) => {
    const newSavedFilter = { name, filters: filterData };
    setSavedFilters(prev => [...prev, newSavedFilter]);
    // In a real app, you'd save this to localStorage or a backend
    localStorage.setItem('savedFilters', JSON.stringify([...savedFilters, newSavedFilter]));
  };

  const handleLoadFilter = (filterData: any) => {
    setFilters({ ...filterData, page: 1 });
  };

  const handleExportCSV = () => {
    if (!historyData?.payments) return;

    const headers = [
      'Payment ID',
      'Date',
      'Amount',
      'Currency',
      'Network',
      'Status',
      'Recipient',
      'Transaction Hash',
      'Memo',
    ];

    const csvContent = [
      headers.join(','),
      ...historyData.payments.map(payment => [
        payment.id,
        payment.createdAt,
        payment.amount,
        payment.currency,
        payment.network,
        payment.state,
        payment.to,
        payment.txHash || '',
        payment.memo || '',
      ].map(field => `"${field}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `payments-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    // In a real app, you'd implement PDF generation
    console.log('Exporting to PDF...');
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setLastRefresh(new Date());
    setIsRefreshing(false);
  };

  // Load saved filters from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('savedFilters');
    if (saved) {
      setSavedFilters(JSON.parse(saved));
    }
  }, []);

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-neutral-100/50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900/50"
      >
        <div className="py-16 px-6">
          <div className="max-w-md mx-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-2xl p-8 text-center backdrop-blur-sm"
            >
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
                Error al Cargar
              </h3>
              <p className="text-sm text-red-800 dark:text-red-200 mb-6">
                Error al cargar el historial de pagos. Por favor, inténtalo de nuevo.
              </p>
              <motion.button
                onClick={handleRefresh}
                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reintentar
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-neutral-100/50 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900/50"
    >
      {/* Enhanced Header */}
      <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl border-b border-neutral-200/50 dark:border-neutral-700/50 sticky top-0 z-40">
        <div className="w-full px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-black text-neutral-900 dark:text-white">
                  Historial de Pagos
                </h1>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                  {historyData ? `${historyData.total.toLocaleString()} transacciones` : 'Cargando...'} • Actualizado {lastRefresh.toLocaleTimeString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              {/* Stats Display */}
              {historyData && (
                <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-neutral-100/50 dark:bg-neutral-700/50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm">
                    <Database className="w-4 h-4 text-primary-600" />
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">
                      {historyData.total.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-px h-4 bg-neutral-300 dark:bg-neutral-600"></div>
                  <div className="flex items-center gap-2 text-sm">
                    <Wallet className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">
                      {formatCurrency(historyData.payments?.reduce((sum, p) => sum + p.amount, 0) || 0, 'USD')}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Analytics Toggle */}
              <motion.button
                onClick={() => setShowAnalytics(!showAnalytics)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl transition-colors text-sm font-medium ${
                  showAnalytics
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-200 dark:border-primary-700'
                    : 'bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-400'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Eye className="w-4 h-4" />
                Análisis
              </motion.button>
              
              {/* Refresh Button */}
              <motion.button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-xl transition-colors text-sm font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                Actualizar
              </motion.button>
              
              {/* Export Button */}
              <motion.button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Download className="w-4 h-4" />
                Exportar
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full">
        {/* Analytics Section */}
        {showAnalytics && analytics && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="px-6 mb-8 mt-6"
          >
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-neutral-200/50 dark:border-neutral-700/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary-600" />
                  Resumen de Análisis
                </h2>
                <motion.button
                  onClick={() => setShowAnalytics(false)}
                  className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors flex items-center justify-center"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ✕
                </motion.button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/10 dark:to-green-800/10 rounded-xl p-4 border border-green-200 dark:border-green-800/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                    <span className="text-xs font-medium text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20 px-2 py-1 rounded-full">
                      {analytics.successRate.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">Tasa de Éxito</p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    Basado en transacciones confirmadas
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/10 dark:to-blue-800/10 rounded-xl p-4 border border-blue-200 dark:border-blue-800/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <DollarSign className="h-6 w-6 text-blue-600" />
                    <Zap className="h-4 w-4 text-blue-500" />
                  </div>
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Transacción Promedio</p>
                  <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                    {formatCurrency(analytics.avgTransactionAmount, 'USD')}
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/10 dark:to-purple-800/10 rounded-xl p-4 border border-purple-200 dark:border-purple-800/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20 px-2 py-1 rounded-full">
                      7D
                    </span>
                  </div>
                  <p className="text-sm font-medium text-purple-700 dark:text-purple-300">Esta Semana</p>
                  <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
                    {analytics.thisWeekCount} txns
                  </p>
                  <p className="text-xs text-purple-600 dark:text-purple-400">
                    {formatCurrency(analytics.thisWeekVolume, 'USD')}
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/10 dark:to-orange-800/10 rounded-xl p-4 border border-orange-200 dark:border-orange-800/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="h-6 w-6 text-orange-600" />
                    <span className="text-xs font-medium text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20 px-2 py-1 rounded-full">
                      #{analytics.topNetworkCount}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-300">Red Principal</p>
                  <p className="text-lg font-bold text-orange-900 dark:text-orange-100">
                    {analytics.topNetwork}
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <div className="px-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <FiltersBar
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
              onSaveFilter={handleSaveFilter}
              onLoadFilter={handleLoadFilter}
              savedFilters={savedFilters}
              totalAmount={historyData?.total || 0}
              filteredAmount={historyData?.payments?.length || 0}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <PaymentsTable
              payments={historyData?.payments || []}
              isLoading={isLoading}
              onExportCSV={handleExportCSV}
              onExportPDF={handleExportPDF}
              onRefresh={handleRefresh}
              totalAmount={historyData?.payments?.reduce((sum, p) => sum + p.amount, 0) || 0}
            />
          </motion.div>
        </div>

        {/* Enhanced Footer with Additional Info */}
        {historyData && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="px-6 mt-12 mb-8"
          >
            <div className="bg-white/60 dark:bg-neutral-800/60 backdrop-blur-xl rounded-2xl p-6 border border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Última Actualización: {lastRefresh.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>
                      Tasa de Actualización: Tiempo real
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <motion.span
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                  >
                    <motion.div 
                      className="w-2 h-2 bg-green-500 rounded-full mr-2"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    Conectado
                  </motion.span>
                  
                  <motion.button
                    onClick={handleExportCSV}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Exportar
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}