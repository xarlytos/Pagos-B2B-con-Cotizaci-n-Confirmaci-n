import React from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ArrowUp, 
  ArrowDown, 
  Wallet,
  CreditCard,
  PiggyBank,
  Target,
  Eye,
  EyeOff
} from 'lucide-react';

interface FinancialData {
  totalBalance: number;
  currency: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsGoal: number;
  currentSavings: number;
  investments: number;
  pendingPayments: number;
  recentTransactions: Array<{
    id: string;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: string;
  }>;
  monthlyChange: {
    income: number;
    expenses: number;
    balance: number;
  };
}

interface FinancialOverviewWidgetProps {
  data?: FinancialData;
}

const defaultData: FinancialData = {
  totalBalance: 24567.89,
  currency: 'EUR',
  monthlyIncome: 8500.00,
  monthlyExpenses: 3200.00,
  savingsGoal: 50000.00,
  currentSavings: 18750.50,
  investments: 15420.30,
  pendingPayments: 1250.00,
  recentTransactions: [
    { id: '1', type: 'income', amount: 2500, description: 'Salary Payment', date: '2024-01-15' },
    { id: '2', type: 'expense', amount: -450, description: 'Rent Payment', date: '2024-01-14' },
    { id: '3', type: 'income', amount: 750, description: 'Freelance Project', date: '2024-01-13' },
    { id: '4', type: 'expense', amount: -120, description: 'Utilities', date: '2024-01-12' },
    { id: '5', type: 'expense', amount: -80, description: 'Groceries', date: '2024-01-11' }
  ],
  monthlyChange: {
    income: 12.5,
    expenses: -8.3,
    balance: 15.7
  }
};

export function FinancialOverviewWidget({ data = defaultData }: FinancialOverviewWidgetProps) {
  const [showBalance, setShowBalance] = React.useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = React.useState('month');
  
  const netIncome = data.monthlyIncome - data.monthlyExpenses;
  const savingsProgress = (data.currentSavings / data.savingsGoal) * 100;
  
  const formatCurrency = (amount: number) => {
    const value = showBalance ? amount : '****';
    return typeof value === 'string' ? value : new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: data.currency,
      minimumFractionDigits: 2
    }).format(value);
  };
  
  const formatChange = (change: number, isPositive?: boolean) => {
    const positive = isPositive !== undefined ? isPositive : change >= 0;
    return {
      value: Math.abs(change),
      isPositive: positive,
      color: positive ? 'text-success-600 bg-success-50 dark:text-success-400 dark:bg-success-900/20' : 'text-error-600 bg-error-50 dark:text-error-400 dark:bg-error-900/20'
    };
  };

  return (
    <div className="h-full flex flex-col space-y-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              Resumen Financiero
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Vista general de tus finanzas
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Timeframe Selector */}
          <select 
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="text-xs bg-transparent border border-neutral-300 dark:border-neutral-600 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="week">Semana</option>
            <option value="month">Mes</option>
            <option value="quarter">Trimestre</option>
            <option value="year">Año</option>
          </select>
          
          {/* Toggle Balance Visibility */}
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Balance Card */}
      <motion.div 
        className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-2xl p-6 border border-primary-200/50 dark:border-primary-700/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-primary-600 dark:text-primary-400 font-medium mb-1">
              Balance Total
            </p>
            <p className="text-3xl font-black text-primary-900 dark:text-primary-100">
              {formatCurrency(data.totalBalance)}
            </p>
          </div>
          
          <div className="text-right">
            <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
              formatChange(data.monthlyChange.balance).color
            }`}>
              {formatChange(data.monthlyChange.balance).isPositive ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              {formatChange(data.monthlyChange.balance).value}%
            </div>
            <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">
              vs mes anterior
            </p>
          </div>
        </div>
        
        {/* Net Income */}
        <div className="flex items-center justify-between pt-4 border-t border-primary-200/50 dark:border-primary-700/50">
          <span className="text-sm text-primary-700 dark:text-primary-300">
            Ingresos netos este mes
          </span>
          <span className="font-bold text-primary-900 dark:text-primary-100">
            {formatCurrency(netIncome)}
          </span>
        </div>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Monthly Income */}
        <motion.div 
          className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-success-100 dark:bg-success-900/30 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-success-600 dark:text-success-400" />
            </div>
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
              formatChange(data.monthlyChange.income, true).color
            }`}>
              <ArrowUp className="w-2 h-2" />
              {data.monthlyChange.income}%
            </div>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Ingresos</p>
          <p className="text-lg font-bold text-neutral-900 dark:text-white">
            {formatCurrency(data.monthlyIncome)}
          </p>
        </motion.div>

        {/* Monthly Expenses */}
        <motion.div 
          className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-error-100 dark:bg-error-900/30 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-error-600 dark:text-error-400" />
            </div>
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
              formatChange(data.monthlyChange.expenses, false).color
            }`}>
              <ArrowDown className="w-2 h-2" />
              {Math.abs(data.monthlyChange.expenses)}%
            </div>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Gastos</p>
          <p className="text-lg font-bold text-neutral-900 dark:text-white">
            {formatCurrency(data.monthlyExpenses)}
          </p>
        </motion.div>

        {/* Investments */}
        <motion.div 
          className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-warning-100 dark:bg-warning-900/30 rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-warning-600 dark:text-warning-400" />
            </div>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Inversiones</p>
          <p className="text-lg font-bold text-neutral-900 dark:text-white">
            {formatCurrency(data.investments)}
          </p>
        </motion.div>

        {/* Pending */}
        <motion.div 
          className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-neutral-100 dark:bg-neutral-700 rounded-lg flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </div>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Pendientes</p>
          <p className="text-lg font-bold text-neutral-900 dark:text-white">
            {formatCurrency(data.pendingPayments)}
          </p>
        </motion.div>
      </div>

      {/* Savings Progress */}
      <motion.div 
        className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
              <Target className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                Meta de Ahorro
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {formatCurrency(data.currentSavings)} de {formatCurrency(data.savingsGoal)}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
              {savingsProgress.toFixed(1)}%
            </p>
          </div>
        </div>
        
        <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
          <motion.div 
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(savingsProgress, 100)}%` }}
            transition={{ duration: 1, delay: 0.8 }}
          />
        </div>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div 
        className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700 flex-1 min-h-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-neutral-900 dark:text-white">
            Transacciones Recientes
          </h4>
          <button className="text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium">
            Ver todas
          </button>
        </div>
        
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {data.recentTransactions.slice(0, 4).map((transaction, index) => (
            <motion.div 
              key={transaction.id}
              className="flex items-center justify-between py-2 border-b border-neutral-100 dark:border-neutral-700 last:border-b-0"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                  transaction.type === 'income' 
                    ? 'bg-success-100 dark:bg-success-900/30' 
                    : 'bg-error-100 dark:bg-error-900/30'
                }`}>
                  {transaction.type === 'income' ? (
                    <ArrowUp className="w-3 h-3 text-success-600 dark:text-success-400" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-error-600 dark:text-error-400" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white truncate max-w-24">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {new Date(transaction.date).toLocaleDateString('es-ES', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              <p className={`text-sm font-bold ${
                transaction.type === 'income'
                  ? 'text-success-600 dark:text-success-400'
                  : 'text-error-600 dark:text-error-400'
              }`}>
                {transaction.type === 'income' ? '+' : ''}{formatCurrency(transaction.amount)}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}