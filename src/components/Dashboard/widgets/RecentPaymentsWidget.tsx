import React from 'react';
import { motion } from 'framer-motion';
import { StatusPill } from '../../StatusPill';
import { ArrowUpRight } from 'lucide-react';

interface Payment {
  id: string;
  amount: string;
  recipient: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: string;
}

const recentPayments: Payment[] = [
  {
    id: '1',
    amount: '$1,250.00',
    recipient: '1A2B...xyz9',
    status: 'completed',
    timestamp: '2 min'
  },
  {
    id: '2', 
    amount: '$850.50',
    recipient: '3C4D...abc1',
    status: 'pending',
    timestamp: '5 min'
  },
  {
    id: '3',
    amount: '$2,100.00',
    recipient: '5E6F...def2',
    status: 'completed', 
    timestamp: '12 min'
  },
  {
    id: '4',
    amount: '$475.25',
    recipient: '7G8H...ghi3',
    status: 'failed',
    timestamp: '18 min'
  }
];

export function RecentPaymentsWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-neutral-900 dark:text-neutral-100">
          Pagos Recientes
        </h4>
        <button className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1">
          Ver todos
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {recentPayments.map((payment, index) => (
          <motion.div
            key={payment.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors cursor-pointer group"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {payment.amount}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {payment.timestamp}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-neutral-600 dark:text-neutral-400 font-mono truncate">
                  {payment.recipient}
                </span>
                <StatusPill status={payment.status} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}