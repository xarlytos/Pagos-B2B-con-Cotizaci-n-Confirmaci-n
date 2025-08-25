import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, Filter, Calendar, DollarSign, Network, CreditCard, 
  Search, RefreshCw, Download, ChevronDown, ChevronUp,
  Target, TrendingUp, Activity, Settings, Eye, EyeOff,
  Calendar as CalendarIcon, Clock, Hash, Users
} from 'lucide-react';
import { PaymentState, Currency, Network as NetworkType } from '@/types/payment';
import { StatusPill } from '@/components/StatusPill';

interface FiltersBarProps {
  filters: {
    state?: PaymentState;
    network?: NetworkType;
    currency?: Currency;
    dateFrom?: string;
    dateTo?: string;
    amountMin?: string;
    amountMax?: string;
    search?: string;
    transactionType?: 'incoming' | 'outgoing' | 'all';
    timeRange?: 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
    tags?: string[];
    merchant?: string;
    riskLevel?: 'low' | 'medium' | 'high' | 'all';
  };
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
  onSaveFilter?: (name: string, filters: any) => void;
  onLoadFilter?: (filters: any) => void;
  savedFilters?: Array<{ name: string; filters: any; }>;
  totalAmount?: number;
  filteredAmount?: number;
  currency?: string;
}

export function FiltersBar({ 
  filters, 
  onFiltersChange, 
  onClearFilters,
  onSaveFilter,
  onLoadFilter,
  savedFilters = [],
  totalAmount = 0,
  filteredAmount = 0,
  currency = 'USD'
}: FiltersBarProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saveFilterName, setSaveFilterName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [quickTimeRange, setQuickTimeRange] = useState('all');

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== '' && value !== 'all' && 
    (Array.isArray(value) ? value.length > 0 : true)
  );

  const handleFilterChange = (key: string, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  const handleQuickTimeRange = (range: string) => {
    setQuickTimeRange(range);
    const now = new Date();
    let dateFrom = '';
    
    switch (range) {
      case 'today':
        dateFrom = now.toISOString().split('T')[0];
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFrom = weekAgo.toISOString().split('T')[0];
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        dateFrom = monthAgo.toISOString().split('T')[0];
        break;
      case 'quarter':
        const quarterAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        dateFrom = quarterAgo.toISOString().split('T')[0];
        break;
      case 'year':
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        dateFrom = yearAgo.toISOString().split('T')[0];
        break;
      default:
        dateFrom = '';
    }

    onFiltersChange({
      ...filters,
      timeRange: range,
      dateFrom: range === 'all' || range === 'custom' ? filters.dateFrom : dateFrom,
      dateTo: range === 'all' ? '' : filters.dateTo,
    });
  };

  const handleSaveCurrentFilter = () => {
    if (saveFilterName.trim() && onSaveFilter) {
      onSaveFilter(saveFilterName.trim(), filters);
      setSaveFilterName('');
      setShowSaveModal(false);
    }
  };

  const getFilterSummary = () => {
    const activeCount = Object.values(filters).filter(value => 
      value !== undefined && value !== '' && value !== 'all' && 
      (Array.isArray(value) ? value.length > 0 : true)
    ).length;

    if (activeCount === 0) return 'Sin filtros activos';
    
    const parts = [];
    if (filters.state) parts.push(filters.state);
    if (filters.network) parts.push(filters.network);
    if (filters.currency) parts.push(filters.currency);
    if (filters.amountMin || filters.amountMax) parts.push('Rango de monto');
    if (filters.dateFrom || filters.dateTo) parts.push('Rango de fecha');

    return parts.length > 2 
      ? `${parts.slice(0, 2).join(', ')} +${parts.length - 2} more`
      : parts.join(', ');
  };

  return (
    <div className="bg-gradient-to-r from-white to-neutral-50/80 dark:from-neutral-800 dark:to-neutral-900/80 rounded-2xl border border-neutral-200/60 dark:border-neutral-700/60 shadow-lg overflow-hidden">
      {/* Main Filter Bar */}
      <div className="px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Left Section - Title and Summary */}
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                Filtros
              </h3>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300">
                {Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length}
              </span>
            </div>
            
            {hasActiveFilters && (
              <div className="hidden md:block flex-1 min-w-0">
                <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate">
                  {getFilterSummary()}
                </p>
              </div>
            )}
          </div>

          {/* Right Section - Quick Actions */}
          <div className="flex items-center gap-2">
            {/* Quick Time Filters */}
            <div className="hidden lg:flex items-center gap-1 bg-neutral-100 dark:bg-neutral-700 rounded-lg p-1">
              {['all', 'today', 'week', 'month'].map((range) => (
                <button
                  key={range}
                  onClick={() => handleQuickTimeRange(range)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    quickTimeRange === range
                      ? 'bg-white dark:bg-neutral-600 text-neutral-900 dark:text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {range === 'all' ? 'Todo' : range === 'today' ? 'Hoy' : range === 'week' ? 'Semana' : range === 'month' ? 'Mes' : range}
                </button>
              ))}
            </div>

            {/* Save Current Filter */}
            {hasActiveFilters && onSaveFilter && (
              <button
                onClick={() => setShowSaveModal(true)}
                className="px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white border border-neutral-300 dark:border-neutral-600 rounded-lg hover:border-neutral-400 dark:hover:border-neutral-500 transition-colors"
              >
                <Settings className="w-4 h-4 mr-2" />
                Guardar
              </button>
            )}

            {/* Advanced Toggle */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                showAdvanced
                  ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800'
                  : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white border border-neutral-300 dark:border-neutral-600 hover:border-neutral-400 dark:hover:border-neutral-500'
              }`}
            >
              {showAdvanced ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              Avanzado
            </button>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={onClearFilters}
                className="px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
              >
                <X className="w-4 h-4 mr-2" />
                Limpiar
              </button>
            )}

            {/* Expand Toggle */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors lg:hidden"
            >
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Filter Summary for Mobile */}
        {hasActiveFilters && (
          <div className="mt-3 md:hidden">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {getFilterSummary()}
            </p>
          </div>
        )}
      </div>

      {/* Expandable Filters Section */}
      <div className={`transition-all duration-300 ${isExpanded || window.innerWidth >= 1024 ? 'block' : 'hidden lg:block'}`}>
        <div className="px-6 pb-6 border-t border-neutral-200 dark:border-neutral-700">
          {/* Basic Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mt-6">
            {/* State Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <Activity className="w-4 h-4 inline mr-2" />
                Estado
              </label>
              <select
                value={filters.state || ''}
                onChange={(e) => handleFilterChange('state', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              >
                <option value="">Todos los Estados</option>
                <option value="broadcasting">Transmitiendo</option>
                <option value="confirmed">Confirmado</option>
                <option value="failed">Fallido</option>
              </select>
            </div>

            {/* Network Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <Network className="w-4 h-4 inline mr-2" />
                Red
              </label>
              <select
                value={filters.network || ''}
                onChange={(e) => handleFilterChange('network', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              >
                <option value="">Todas las Redes</option>
                <option value="EVM_L2">{t('networks.EVM_L2')}</option>
                <option value="SUI">{t('networks.SUI')}</option>
                <option value="POLYGON">{t('networks.POLYGON')}</option>
                <option value="ARBITRUM">{t('networks.ARBITRUM')}</option>
              </select>
            </div>

            {/* Currency Filter */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <DollarSign className="w-4 h-4 inline mr-2" />
                Moneda
              </label>
              <select
                value={filters.currency || ''}
                onChange={(e) => handleFilterChange('currency', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              >
                <option value="">Todas las Monedas</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="USDC">USDC</option>
                <option value="USDT">USDT</option>
                <option value="ETH">ETH</option>
                <option value="BTC">BTC</option>
              </select>
            </div>

            {/* Transaction Type */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <TrendingUp className="w-4 h-4 inline mr-2" />
                Tipo de Transacción
              </label>
              <select
                value={filters.transactionType || 'all'}
                onChange={(e) => handleFilterChange('transactionType', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              >
                <option value="all">Todos los Tipos</option>
                <option value="incoming">Entrante</option>
                <option value="outgoing">Saliente</option>
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Fecha Desde
              </label>
              <input
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <CalendarIcon className="w-4 h-4 inline mr-2" />
                Fecha Hasta
              </label>
              <input
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-600"
              />
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvanced && (
            <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Amount Range */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    <DollarSign className="w-4 h-4 inline mr-2" />
                    Rango de Monto
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Monto Mínimo"
                      value={filters.amountMin || ''}
                      onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                      className="flex-1 px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200"
                    />
                    <span className="self-center text-neutral-500 dark:text-neutral-400">-</span>
                    <input
                      type="number"
                      placeholder="Monto Máximo"
                      value={filters.amountMax || ''}
                      onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                      className="flex-1 px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Risk Level */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    <Target className="w-4 h-4 inline mr-2" />
                    Nivel de Riesgo
                  </label>
                  <select
                    value={filters.riskLevel || 'all'}
                    onChange={(e) => handleFilterChange('riskLevel', e.target.value)}
                    className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200"
                  >
                    <option value="all">Todos los Niveles de Riesgo</option>
                    <option value="low">Bajo Riesgo</option>
                    <option value="medium">Riesgo Medio</option>
                    <option value="high">Alto Riesgo</option>
                  </select>
                </div>

                {/* Merchant/Counterparty */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    <Users className="w-4 h-4 inline mr-2" />
                    Comerciante
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre del comerciante..."
                    value={filters.merchant || ''}
                    onChange={(e) => handleFilterChange('merchant', e.target.value)}
                    className="block w-full px-4 py-2.5 border-2 border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-neutral-800 dark:text-white transition-all duration-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                    Filtros Activos:
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {filters.state && (
                      <div className="flex items-center bg-gradient-to-r from-primary-50 to-primary-100/50 dark:from-primary-900/20 dark:to-primary-800/20 text-primary-700 dark:text-primary-300 px-3 py-2 rounded-xl text-sm font-medium border border-primary-200 dark:border-primary-800">
                        <StatusPill state={filters.state} className="mr-2" size="sm" />
                        <button
                          onClick={() => handleFilterChange('state', '')}
                          className="text-primary-500 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-200 ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {filters.network && (
                      <div className="flex items-center bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/20 text-blue-700 dark:text-blue-300 px-3 py-2 rounded-xl text-sm font-medium border border-blue-200 dark:border-blue-800">
                        <Network className="w-4 h-4 mr-2" />
                        <span>{filters.network}</span>
                        <button
                          onClick={() => handleFilterChange('network', '')}
                          className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-200 ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {filters.currency && (
                      <div className="flex items-center bg-gradient-to-r from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/20 text-green-700 dark:text-green-300 px-3 py-2 rounded-xl text-sm font-medium border border-green-200 dark:border-green-800">
                        <CreditCard className="w-4 h-4 mr-2" />
                        <span>{filters.currency}</span>
                        <button
                          onClick={() => handleFilterChange('currency', '')}
                          className="text-green-500 hover:text-green-700 dark:text-green-400 dark:hover:text-green-200 ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {(filters.amountMin || filters.amountMax) && (
                      <div className="flex items-center bg-gradient-to-r from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/20 text-purple-700 dark:text-purple-300 px-3 py-2 rounded-xl text-sm font-medium border border-purple-200 dark:border-purple-800">
                        <DollarSign className="w-4 h-4 mr-2" />
                        <span>
                          {filters.amountMin && filters.amountMax 
                            ? `${filters.amountMin} - ${filters.amountMax}` 
                            : filters.amountMin 
                              ? `≥ ${filters.amountMin}` 
                              : `≤ ${filters.amountMax}`}
                        </span>
                        <button
                          onClick={() => {
                            handleFilterChange('amountMin', '');
                            handleFilterChange('amountMax', '');
                          }}
                          className="text-purple-500 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-200 ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {(filters.dateFrom || filters.dateTo) && (
                      <div className="flex items-center bg-gradient-to-r from-orange-50 to-orange-100/50 dark:from-orange-900/20 dark:to-orange-800/20 text-orange-700 dark:text-orange-300 px-3 py-2 rounded-xl text-sm font-medium border border-orange-200 dark:border-orange-800">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>
                          {filters.dateFrom && filters.dateTo 
                            ? `${filters.dateFrom} - ${filters.dateTo}` 
                            : filters.dateFrom 
                              ? `Desde ${filters.dateFrom}` 
                              : `Hasta ${filters.dateTo}`}
                        </span>
                        <button
                          onClick={() => {
                            handleFilterChange('dateFrom', '');
                            handleFilterChange('dateTo', '');
                          }}
                          className="text-orange-500 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-200 ml-2"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Results Summary */}
                <div className="ml-4 text-right hidden lg:block">
                  <div className="bg-neutral-100 dark:bg-neutral-700 px-4 py-3 rounded-xl">
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">
                      Mostrando {filteredAmount?.toLocaleString()} resultados
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      de {totalAmount?.toLocaleString()} en total
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Saved Filters */}
          {savedFilters.length > 0 && (
            <div className="mt-6 pt-6 border-t border-neutral-200 dark:border-neutral-700">
              <h4 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Filtros Guardados:
              </h4>
              <div className="flex flex-wrap gap-2">
                {savedFilters.map((savedFilter, index) => (
                  <button
                    key={index}
                    onClick={() => onLoadFilter && onLoadFilter(savedFilter.filters)}
                    className="px-3 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-lg transition-colors"
                  >
                    {savedFilter.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Filter Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 w-96 max-w-[90vw]">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
              Guardar Filtro Actual
            </h3>
            <input
              type="text"
              value={saveFilterName}
              onChange={(e) => setSaveFilterName(e.target.value)}
              placeholder="Ingrese el nombre del filtro..."
              className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-neutral-700 dark:text-white mb-4"
              onKeyPress={(e) => e.key === 'Enter' && handleSaveCurrentFilter()}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveCurrentFilter}
                disabled={!saveFilterName.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}