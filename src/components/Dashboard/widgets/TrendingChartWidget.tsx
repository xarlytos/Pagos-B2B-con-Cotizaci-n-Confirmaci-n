import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  LineChart,
  PieChart,
  Activity,
  Calendar,
  Filter,
  Download,
  Maximize2,
  RefreshCw
} from 'lucide-react';

interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
  category?: string;
}

interface TrendingChartData {
  title: string;
  datasets: Array<{
    label: string;
    data: ChartDataPoint[];
    color: string;
    type: 'line' | 'bar' | 'area';
  }>;
  timeframe: string;
  totalChange: number;
  metrics: {
    peak: number;
    average: number;
    growth: number;
    volatility: number;
  };
}

interface TrendingChartWidgetProps {
  data?: TrendingChartData;
}

const defaultData: TrendingChartData = {
  title: 'Transacciones Mensuales',
  timeframe: '30 días',
  totalChange: 23.5,
  datasets: [
    {
      label: 'Ingresos',
      type: 'area',
      color: '#10b981',
      data: [
        { date: '2024-01-01', value: 1200, category: 'income' },
        { date: '2024-01-02', value: 1450, category: 'income' },
        { date: '2024-01-03', value: 1100, category: 'income' },
        { date: '2024-01-04', value: 1800, category: 'income' },
        { date: '2024-01-05', value: 1650, category: 'income' },
        { date: '2024-01-06', value: 2100, category: 'income' },
        { date: '2024-01-07', value: 1900, category: 'income' },
        { date: '2024-01-08', value: 2300, category: 'income' },
        { date: '2024-01-09', value: 2050, category: 'income' },
        { date: '2024-01-10', value: 2400, category: 'income' },
        { date: '2024-01-11', value: 2200, category: 'income' },
        { date: '2024-01-12', value: 2600, category: 'income' },
        { date: '2024-01-13', value: 2350, category: 'income' },
        { date: '2024-01-14', value: 2800, category: 'income' },
        { date: '2024-01-15', value: 2500, category: 'income' },
      ]
    },
    {
      label: 'Gastos',
      type: 'line',
      color: '#ef4444',
      data: [
        { date: '2024-01-01', value: 800, category: 'expense' },
        { date: '2024-01-02', value: 750, category: 'expense' },
        { date: '2024-01-03', value: 900, category: 'expense' },
        { date: '2024-01-04', value: 650, category: 'expense' },
        { date: '2024-01-05', value: 850, category: 'expense' },
        { date: '2024-01-06', value: 700, category: 'expense' },
        { date: '2024-01-07', value: 950, category: 'expense' },
        { date: '2024-01-08', value: 800, category: 'expense' },
        { date: '2024-01-09', value: 720, category: 'expense' },
        { date: '2024-01-10', value: 680, category: 'expense' },
        { date: '2024-01-11', value: 780, category: 'expense' },
        { date: '2024-01-12', value: 650, category: 'expense' },
        { date: '2024-01-13', value: 850, category: 'expense' },
        { date: '2024-01-14', value: 750, category: 'expense' },
        { date: '2024-01-15', value: 700, category: 'expense' },
      ]
    }
  ],
  metrics: {
    peak: 2800,
    average: 1650,
    growth: 23.5,
    volatility: 12.8
  }
};

const timeframes = [
  { value: '7d', label: '7 días' },
  { value: '30d', label: '30 días' },
  { value: '90d', label: '90 días' },
  { value: '1y', label: '1 año' }
];

const chartTypes = [
  { type: 'line', icon: LineChart, label: 'Línea' },
  { type: 'bar', icon: BarChart3, label: 'Barras' },
  { type: 'area', icon: Activity, label: 'Área' }
];

export function TrendingChartWidget({ data = defaultData }: TrendingChartWidgetProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [selectedChartType, setSelectedChartType] = useState<'line' | 'bar' | 'area'>('area');
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number, y: number, data: ChartDataPoint, dataset: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate chart dimensions and scales
  const chartDimensions = { width: 300, height: 160 };
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const innerWidth = chartDimensions.width - padding.left - padding.right;
  const innerHeight = chartDimensions.height - padding.top - padding.bottom;

  const { xScale, yScale, maxValue, minValue } = useMemo(() => {
    const allValues = data.datasets.flatMap(dataset => dataset.data.map(d => d.value));
    const maxVal = Math.max(...allValues);
    const minVal = Math.min(...allValues);
    const valueRange = maxVal - minVal;
    
    return {
      maxValue: maxVal + valueRange * 0.1,
      minValue: Math.max(0, minVal - valueRange * 0.1),
      xScale: (index: number, totalPoints: number) => (index / (totalPoints - 1)) * innerWidth,
      yScale: (value: number) => innerHeight - ((value - (minVal - valueRange * 0.1)) / (maxVal + valueRange * 0.2 - (minVal - valueRange * 0.1))) * innerHeight
    };
  }, [data.datasets]);

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const createPath = (dataset: typeof data.datasets[0]) => {
    if (dataset.data.length === 0) return '';
    
    const pathData = dataset.data.map((point, index) => {
      const x = xScale(index, dataset.data.length);
      const y = yScale(point.value);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    if (selectedChartType === 'area') {
      const firstX = xScale(0, dataset.data.length);
      const lastX = xScale(dataset.data.length - 1, dataset.data.length);
      const bottomY = yScale(minValue);
      return `${pathData} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
    }
    
    return pathData;
  };

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toString();
  };

  const formatChange = (change: number) => {
    const isPositive = change >= 0;
    return {
      value: Math.abs(change),
      isPositive,
      color: isPositive ? 'text-success-600 bg-success-50 dark:text-success-400 dark:bg-success-900/20' : 'text-error-600 bg-error-50 dark:text-error-400 dark:bg-error-900/20'
    };
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              {data.title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Últimos {data.timeframe}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Chart Type Selector */}
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-700 rounded-lg p-1">
            {chartTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.type}
                  onClick={() => setSelectedChartType(type.type as any)}
                  className={`p-1.5 rounded-md transition-colors ${
                    selectedChartType === type.type
                      ? 'bg-white dark:bg-neutral-600 shadow-sm text-primary-600 dark:text-primary-400'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                  title={type.label}
                >
                  <Icon className="w-3 h-3" />
                </button>
              );
            })}
          </div>
          
          {/* Actions */}
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
              formatChange(data.totalChange).color
            }`}>
              {formatChange(data.totalChange).isPositive ? (
                <TrendingUp className="w-2 h-2" />
              ) : (
                <TrendingDown className="w-2 h-2" />
              )}
              {formatChange(data.totalChange).value}%
            </div>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Cambio Total</p>
          <p className="text-sm font-bold text-neutral-900 dark:text-white">
            {formatValue(data.metrics.growth)}
          </p>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Pico Máximo</p>
          <p className="text-sm font-bold text-neutral-900 dark:text-white">
            {formatValue(data.metrics.peak)}
          </p>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Promedio</p>
          <p className="text-sm font-bold text-neutral-900 dark:text-white">
            {formatValue(data.metrics.average)}
          </p>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-3">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Volatilidad</p>
          <p className="text-sm font-bold text-neutral-900 dark:text-white">
            {data.metrics.volatility}%
          </p>
        </div>
      </div>

      {/* Chart Container */}
      <motion.div 
        className="flex-1 bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700 min-h-0 relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Timeframe Selector */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            {timeframes.map((timeframe) => (
              <button
                key={timeframe.value}
                onClick={() => setSelectedTimeframe(timeframe.value)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedTimeframe === timeframe.value
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                }`}
              >
                {timeframe.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2">
            <button className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors">
              <Download className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </button>
            <button className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors">
              <Maximize2 className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </button>
          </div>
        </div>

        {/* Chart SVG */}
        <div className="relative">
          <svg 
            width="100%" 
            height={chartDimensions.height} 
            viewBox={`0 0 ${chartDimensions.width} ${chartDimensions.height}`}
            className="overflow-visible"
          >
            {/* Grid Lines */}
            <defs>
              <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
                <path 
                  d="M 40 0 L 0 0 0 30" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="0.5"
                  className="text-neutral-200 dark:text-neutral-700"
                />
              </pattern>
            </defs>
            
            <rect 
              x={padding.left} 
              y={padding.top} 
              width={innerWidth} 
              height={innerHeight}
              fill="url(#grid)" 
              opacity="0.5"
            />

            {/* Y-axis labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const value = minValue + (maxValue - minValue) * ratio;
              const y = padding.top + innerHeight - ratio * innerHeight;
              return (
                <g key={ratio}>
                  <text
                    x={padding.left - 8}
                    y={y}
                    textAnchor="end"
                    className="text-xs fill-neutral-600 dark:fill-neutral-400"
                    dominantBaseline="middle"
                  >
                    {formatValue(value)}
                  </text>
                </g>
              );
            })}

            {/* Chart Data */}
            <g transform={`translate(${padding.left}, ${padding.top})`}>
              {data.datasets.map((dataset, datasetIndex) => (
                <g key={dataset.label}>
                  {selectedChartType === 'bar' ? (
                    // Bar Chart
                    dataset.data.map((point, index) => {
                      const x = xScale(index, dataset.data.length);
                      const y = yScale(point.value);
                      const barHeight = innerHeight - y;
                      const barWidth = innerWidth / dataset.data.length * 0.6;
                      
                      return (
                        <motion.rect
                          key={index}
                          x={x - barWidth / 2}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          fill={dataset.color}
                          opacity={0.8}
                          rx={2}
                          initial={{ height: 0, y: innerHeight }}
                          animate={{ height: barHeight, y }}
                          transition={{ duration: 0.6, delay: index * 0.05 }}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHoveredPoint({
                              x: rect.left + barWidth / 2,
                              y: rect.top,
                              data: point,
                              dataset: dataset.label
                            });
                          }}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      );
                    })
                  ) : (
                    // Line/Area Chart
                    <>
                      <motion.path
                        d={createPath(dataset)}
                        fill={selectedChartType === 'area' ? dataset.color : 'none'}
                        fillOpacity={selectedChartType === 'area' ? 0.2 : 0}
                        stroke={dataset.color}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: datasetIndex * 0.2 }}
                      />
                      
                      {/* Data Points */}
                      {dataset.data.map((point, index) => {
                        const x = xScale(index, dataset.data.length);
                        const y = yScale(point.value);
                        
                        return (
                          <motion.circle
                            key={index}
                            cx={x}
                            cy={y}
                            r={3}
                            fill={dataset.color}
                            stroke="white"
                            strokeWidth={2}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setHoveredPoint({
                                x: rect.left,
                                y: rect.top,
                                data: point,
                                dataset: dataset.label
                              });
                            }}
                            onMouseLeave={() => setHoveredPoint(null)}
                            className="hover:r-4 cursor-pointer transition-all"
                          />
                        );
                      })}
                    </>
                  )}
                </g>
              ))}
            </g>

            {/* X-axis labels */}
            {data.datasets[0]?.data.slice(0, 5).map((point, index) => {
              const actualIndex = Math.floor((index * (data.datasets[0].data.length - 1)) / 4);
              const x = padding.left + xScale(actualIndex, data.datasets[0].data.length);
              return (
                <text
                  key={index}
                  x={x}
                  y={chartDimensions.height - 8}
                  textAnchor="middle"
                  className="text-xs fill-neutral-600 dark:fill-neutral-400"
                >
                  {new Date(data.datasets[0].data[actualIndex].date).toLocaleDateString('es-ES', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </text>
              );
            })}
          </svg>

          {/* Tooltip */}
          {hoveredPoint && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute z-10 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-3 py-2 rounded-lg shadow-lg text-sm pointer-events-none"
              style={{
                left: hoveredPoint.x,
                top: hoveredPoint.y - 60,
                transform: 'translateX(-50%)'
              }}
            >
              <p className="font-medium">{hoveredPoint.dataset}</p>
              <p className="text-xs opacity-75">
                {new Date(hoveredPoint.data.date).toLocaleDateString('es-ES')}
              </p>
              <p className="font-bold">
                {formatValue(hoveredPoint.data.value)}
              </p>
            </motion.div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
          {data.datasets.map((dataset) => (
            <div key={dataset.label} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: dataset.color }}
              />
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                {dataset.label}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}