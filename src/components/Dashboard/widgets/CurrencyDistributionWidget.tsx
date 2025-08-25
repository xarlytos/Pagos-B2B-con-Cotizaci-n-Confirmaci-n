import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRightLeft, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Euro,
  Coins,
  BarChart3,
  PieChart,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowUpDown,
  Globe,
  Wallet
} from 'lucide-react';

interface CurrencyData {
  code: string;
  name: string;
  symbol: string;
  balance: number;
  percentage: number;
  change24h: number;
  exchangeRate: number; // rate to base currency (EUR)
  volume24h: number;
  transactions: number;
  flag?: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
  change24h: number;
  lastUpdate: string;
}

interface CurrencyDistributionData {
  baseCurrency: string;
  totalBalance: number;
  currencies: CurrencyData[];
  exchangeRates: ExchangeRate[];
  marketData: {
    totalVolume24h: number;
    totalTransactions: number;
    dominantCurrency: string;
    diversificationIndex: number;
  };
}

interface CurrencyDistributionWidgetProps {
  data?: CurrencyDistributionData;
}

const defaultData: CurrencyDistributionData = {
  baseCurrency: 'EUR',
  totalBalance: 125487.50,
  currencies: [
    {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      balance: 45750.25,
      percentage: 36.5,
      change24h: 2.1,
      exchangeRate: 1.0,
      volume24h: 125000,
      transactions: 234,
      trend: 'up',
      color: '#3b82f6',
      flag: '🇪🇺'
    },
    {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      balance: 38920.80,
      percentage: 31.0,
      change24h: -1.5,
      exchangeRate: 0.92,
      volume24h: 98500,
      transactions: 189,
      trend: 'down',
      color: '#10b981',
      flag: '🇺🇸'
    },
    {
      code: 'GBP',
      name: 'British Pound',
      symbol: '£',
      balance: 23450.15,
      percentage: 18.7,
      change24h: 0.8,
      exchangeRate: 1.16,
      volume24h: 67200,
      transactions: 145,
      trend: 'up',
      color: '#f59e0b',
      flag: '🇬🇧'
    },
    {
      code: 'JPY',
      name: 'Japanese Yen',
      symbol: '¥',
      balance: 12890.30,
      percentage: 10.3,
      change24h: -0.3,
      exchangeRate: 0.0067,
      volume24h: 45600,
      transactions: 98,
      trend: 'stable',
      color: '#ef4444',
      flag: '🇯🇵'
    },
    {
      code: 'CHF',
      name: 'Swiss Franc',
      symbol: 'CHF',
      balance: 4476.00,
      percentage: 3.6,
      change24h: 1.2,
      exchangeRate: 1.05,
      volume24h: 23400,
      transactions: 67,
      trend: 'up',
      color: '#8b5cf6',
      flag: '🇨🇭'
    }
  ],
  exchangeRates: [
    { from: 'EUR', to: 'USD', rate: 1.09, change24h: 0.15, lastUpdate: '2024-01-15T10:30:00Z' },
    { from: 'EUR', to: 'GBP', rate: 0.86, change24h: -0.08, lastUpdate: '2024-01-15T10:30:00Z' },
    { from: 'EUR', to: 'JPY', rate: 149.25, change24h: 0.45, lastUpdate: '2024-01-15T10:30:00Z' },
    { from: 'USD', to: 'GBP', rate: 0.79, change24h: -0.12, lastUpdate: '2024-01-15T10:30:00Z' }
  ],
  marketData: {
    totalVolume24h: 359700,
    totalTransactions: 733,
    dominantCurrency: 'EUR',
    diversificationIndex: 0.72
  }
};

const trendIcons = {
  up: { icon: TrendingUp, color: 'text-success-500' },
  down: { icon: TrendingDown, color: 'text-error-500' },
  stable: { icon: ArrowUpDown, color: 'text-neutral-500' }
};

export function CurrencyDistributionWidget({ data = defaultData }: CurrencyDistributionWidgetProps) {
  const [viewMode, setViewMode] = useState<'distribution' | 'exchange' | 'volume'>('distribution');
  const [showBalances, setShowBalances] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (!showBalances) return '****';
    
    const currencyData = data.currencies.find(c => c.code === currency);
    const symbol = currencyData?.symbol || currency;
    
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatChange = (change: number) => {
    const isPositive = change >= 0;
    return {
      value: Math.abs(change),
      isPositive,
      color: isPositive ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400',
      bgColor: isPositive ? 'bg-success-50 dark:bg-success-900/20' : 'bg-error-50 dark:bg-error-900/20'
    };
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
    return volume.toString();
  };

  // Create pie chart data
  const pieChartData = useMemo(() => {
    let cumulativePercentage = 0;
    return data.currencies.map(currency => {
      const startAngle = (cumulativePercentage / 100) * 360;
      const endAngle = ((cumulativePercentage + currency.percentage) / 100) * 360;
      cumulativePercentage += currency.percentage;
      
      return {
        ...currency,
        startAngle,
        endAngle,
        path: createArcPath(50, 50, 35, startAngle, endAngle)
      };
    });
  }, [data.currencies]);

  function createArcPath(centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  }

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              Distribución por Monedas
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {data.currencies.length} monedas activas
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('distribution')}
              className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'distribution'
                  ? 'bg-white dark:bg-neutral-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <PieChart className="w-3 h-3" />
            </button>
            <button
              onClick={() => setViewMode('exchange')}
              className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'exchange'
                  ? 'bg-white dark:bg-neutral-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <ArrowRightLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => setViewMode('volume')}
              className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'volume'
                  ? 'bg-white dark:bg-neutral-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
            </button>
          </div>
          
          <button
            onClick={() => setShowBalances(!showBalances)}
            className={`p-2 rounded-lg transition-colors ${
              showBalances 
                ? 'bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                : 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
            }`}
            title={showBalances ? 'Ocultar balances' : 'Mostrar balances'}
          >
            {showBalances ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Total Balance Card */}
      <motion.div 
        className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-2xl p-4 border border-emerald-200/50 dark:border-emerald-700/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">
              Balance Total
            </p>
            <p className="text-2xl font-black text-emerald-900 dark:text-emerald-100">
              {formatCurrency(data.totalBalance, data.baseCurrency)}
            </p>
          </div>
          
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                {data.currencies.length} monedas
              </span>
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400">
              Diversificación: {(data.marketData.diversificationIndex * 100).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
              {formatVolume(data.marketData.totalVolume24h)}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400">
              Volumen 24h
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
              {data.marketData.totalTransactions}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400">
              Transacciones
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
              {data.marketData.dominantCurrency}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400">
              Dominante
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {viewMode === 'distribution' && (
          <motion.div
            key="distribution"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col lg:flex-row gap-4 overflow-hidden"
          >
            {/* Pie Chart */}
            <div className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700 lg:w-1/2">
              <h4 className="font-medium text-neutral-900 dark:text-white mb-4 text-center">
                Distribución de Portfolio
              </h4>
              
              <div className="flex justify-center mb-4">
                <svg width="200" height="200" viewBox="0 0 100 100" className="transform -rotate-90">
                  {pieChartData.map((segment, index) => (
                    <motion.path
                      key={segment.code}
                      d={segment.path}
                      fill={segment.color}
                      stroke="white"
                      strokeWidth="0.5"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: selectedCurrency ? (selectedCurrency === segment.code ? 1 : 0.3) : 1 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      onMouseEnter={() => setSelectedCurrency(segment.code)}
                      onMouseLeave={() => setSelectedCurrency(null)}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  ))}
                  
                  {/* Center circle */}
                  <circle cx="50" cy="50" r="20" fill="white" stroke="#e5e7eb" strokeWidth="1" />
                  <text x="50" y="48" textAnchor="middle" className="text-xs fill-neutral-600 font-medium">
                    Total
                  </text>
                  <text x="50" y="54" textAnchor="middle" className="text-xs fill-neutral-900 font-bold">
                    {data.currencies.length}
                  </text>
                </svg>
              </div>
              
              {/* Legend */}
              <div className="space-y-2 max-h-20 overflow-y-auto">
                {data.currencies.map((currency, index) => (
                  <motion.div
                    key={currency.code}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center justify-between py-1 px-2 rounded-lg transition-colors ${
                      selectedCurrency === currency.code ? 'bg-neutral-100 dark:bg-neutral-700' : ''
                    }`}
                    onMouseEnter={() => setSelectedCurrency(currency.code)}
                    onMouseLeave={() => setSelectedCurrency(null)}
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: currency.color }}
                      />
                      <span className="text-sm font-medium text-neutral-900 dark:text-white">
                        {currency.flag} {currency.code}
                      </span>
                    </div>
                    <span className="text-sm text-neutral-600 dark:text-neutral-400">
                      {currency.percentage}%
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Currency List */}
            <div className="flex-1 space-y-3 overflow-y-auto">
              {data.currencies.map((currency, index) => {
                const trendConfig = trendIcons[currency.trend];
                const TrendIcon = trendConfig.icon;
                const changeData = formatChange(currency.change24h);
                
                return (
                  <motion.div
                    key={currency.code}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className={`bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700 transition-all ${
                      selectedCurrency === currency.code ? 'ring-2 ring-primary-200 dark:ring-primary-800' : ''
                    }`}
                    onMouseEnter={() => setSelectedCurrency(currency.code)}
                    onMouseLeave={() => setSelectedCurrency(null)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                          style={{ backgroundColor: currency.color }}
                        >
                          {currency.flag || currency.symbol}
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-neutral-900 dark:text-white">
                              {currency.code}
                            </h4>
                            <span className="text-sm text-neutral-500 dark:text-neutral-400">
                              {currency.name}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                            <div className="flex items-center gap-1">
                              <Wallet className="w-3 h-3" />
                              <span>{currency.transactions} transacciones</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <BarChart3 className="w-3 h-3" />
                              <span>{formatVolume(currency.volume24h)} volumen</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-bold text-neutral-900 dark:text-white mb-1">
                          {formatCurrency(currency.balance, currency.code)}
                        </div>
                        <div className="flex items-center gap-1">
                          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${changeData.bgColor} ${changeData.color}`}>
                            <TrendIcon className="w-2 h-2" />
                            {changeData.value}%
                          </div>
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          {currency.percentage}% del total
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {viewMode === 'exchange' && (
          <motion.div
            key="exchange"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 overflow-y-auto space-y-3"
          >
            <h4 className="font-medium text-neutral-900 dark:text-white mb-4">
              Tipos de Cambio en Tiempo Real
            </h4>
            
            {data.exchangeRates.map((rate, index) => {
              const changeData = formatChange(rate.change24h);
              const fromCurrency = data.currencies.find(c => c.code === rate.from);
              const toCurrency = data.currencies.find(c => c.code === rate.to);
              
              return (
                <motion.div
                  key={`${rate.from}-${rate.to}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.1 }}
                  className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: fromCurrency?.color || '#6b7280' }}
                        >
                          {fromCurrency?.flag || rate.from}
                        </div>
                        <ArrowRightLeft className="w-4 h-4 mx-2 text-neutral-400" />
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: toCurrency?.color || '#6b7280' }}
                        >
                          {toCurrency?.flag || rate.to}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-neutral-900 dark:text-white">
                          {rate.from}/{rate.to}
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Actualizado {new Date(rate.lastUpdate).toLocaleTimeString('es-ES', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold text-neutral-900 dark:text-white">
                        {rate.rate.toFixed(4)}
                      </div>
                      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${changeData.bgColor} ${changeData.color}`}>
                        {changeData.isPositive ? (
                          <TrendingUp className="w-2 h-2" />
                        ) : (
                          <TrendingDown className="w-2 h-2" />
                        )}
                        {changeData.value}%
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {viewMode === 'volume' && (
          <motion.div
            key="volume"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 overflow-y-auto"
          >
            <h4 className="font-medium text-neutral-900 dark:text-white mb-4">
              Volumen de Transacciones 24h
            </h4>
            
            <div className="space-y-4">
              {data.currencies
                .sort((a, b) => b.volume24h - a.volume24h)
                .map((currency, index) => {
                  const maxVolume = Math.max(...data.currencies.map(c => c.volume24h));
                  const volumePercentage = (currency.volume24h / maxVolume) * 100;
                  
                  return (
                    <motion.div
                      key={currency.code}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                            style={{ backgroundColor: currency.color }}
                          >
                            {currency.flag || currency.symbol}
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-neutral-900 dark:text-white">
                              {currency.code} - {currency.name}
                            </h4>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                              {currency.transactions} transacciones
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-bold text-neutral-900 dark:text-white">
                            {formatVolume(currency.volume24h)}
                          </div>
                          <div className="text-xs text-neutral-500 dark:text-neutral-400">
                            {((currency.volume24h / data.marketData.totalVolume24h) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                        <motion.div 
                          className="h-2 rounded-full"
                          style={{ backgroundColor: currency.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${volumePercentage}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}