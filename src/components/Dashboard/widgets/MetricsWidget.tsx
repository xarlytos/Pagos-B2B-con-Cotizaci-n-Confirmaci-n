import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown, TrendingUp, DollarSign, Users, Activity } from 'lucide-react';

interface MetricData {
  label: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: string;
  color: string;
}

interface MetricsWidgetProps {
  data?: MetricData[];
}

const defaultMetrics: MetricData[] = [
  {
    label: 'Ingresos Totales',
    value: '$24,567',
    change: 12.5,
    changeType: 'increase',
    icon: 'dollar',
    color: 'success'
  },
  {
    label: 'Transacciones',
    value: '1,247',
    change: -3.2,
    changeType: 'decrease', 
    icon: 'activity',
    color: 'primary'
  },
  {
    label: 'Usuarios Activos',
    value: '892',
    change: 8.7,
    changeType: 'increase',
    icon: 'users',
    color: 'warning'
  },
  {
    label: 'Tasa Conversión',
    value: '3.4%',
    change: 1.2,
    changeType: 'increase',
    icon: 'trending',
    color: 'primary'
  }
];

const iconMap = {
  dollar: DollarSign,
  activity: Activity,
  users: Users,
  trending: TrendingUp
};

const colorMap = {
  success: 'text-success-500 bg-success-50 dark:bg-success-900/20',
  primary: 'text-primary-500 bg-primary-50 dark:bg-primary-900/20',
  warning: 'text-warning-500 bg-warning-50 dark:bg-warning-900/20',
  error: 'text-error-500 bg-error-50 dark:bg-error-900/20'
};

export function MetricsWidget({ data = defaultMetrics }: MetricsWidgetProps) {
  const displayMetrics = data.slice(0, 4);

  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      {displayMetrics.map((metric, index) => {
        const IconComponent = iconMap[metric.icon as keyof typeof iconMap] || TrendingUp;
        const isPositive = metric.changeType === 'increase';
        
        return (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-neutral-50 dark:bg-neutral-700/50 rounded-xl p-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[metric.color as keyof typeof colorMap]}`}>
                <IconComponent className="w-5 h-5" />
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium ${
                isPositive ? 'text-success-600' : 'text-error-600'
              }`}>
                {isPositive ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                {Math.abs(metric.change)}%
              </div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                {metric.value}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400 truncate">
                {metric.label}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}