import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';

interface ChartWidgetProps {
  data?: any[];
  config?: {
    type: 'line' | 'area';
    dataKey: string;
    stroke: string;
  };
}

const defaultData = [
  { name: 'Ene', value: 4000, transactions: 240 },
  { name: 'Feb', value: 3000, transactions: 198 },
  { name: 'Mar', value: 5000, transactions: 320 },
  { name: 'Abr', value: 4500, transactions: 290 },
  { name: 'May', value: 6000, transactions: 380 },
  { name: 'Jun', value: 5500, transactions: 350 },
  { name: 'Jul', value: 7000, transactions: 420 }
];

export function ChartWidget({ data = defaultData, config }: ChartWidgetProps) {
  const chartConfig = {
    type: 'area',
    dataKey: 'value',
    stroke: '#3b82f6',
    ...config
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-semibold text-neutral-900 dark:text-neutral-100">
            Tendencias Mensuales
          </h4>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Últimos 7 meses
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          {chartConfig.type === 'area' ? (
            <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartConfig.stroke} stopOpacity={0.1}/>
                  <stop offset="95%" stopColor={chartConfig.stroke} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <Area
                type="monotone"
                dataKey={chartConfig.dataKey}
                stroke={chartConfig.stroke}
                fillOpacity={1}
                fill="url(#colorValue)"
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <Line
                type="monotone"
                dataKey={chartConfig.dataKey}
                stroke={chartConfig.stroke}
                strokeWidth={3}
                dot={{ fill: chartConfig.stroke, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: chartConfig.stroke, strokeWidth: 2, fill: '#fff' }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}