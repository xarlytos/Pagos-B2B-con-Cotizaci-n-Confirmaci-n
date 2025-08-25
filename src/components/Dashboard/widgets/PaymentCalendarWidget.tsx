import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft,
  AlertCircle,
  CheckCircle,
  Plus,
  Filter,
  Eye,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

interface PaymentEvent {
  id: string;
  title: string;
  amount: number;
  currency: string;
  type: 'income' | 'expense' | 'transfer';
  status: 'scheduled' | 'pending' | 'completed' | 'failed';
  date: string;
  time?: string;
  recipient?: string;
  category: string;
  isRecurring: boolean;
  recurringType?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  description?: string;
  priority: 'low' | 'medium' | 'high';
}

interface PaymentCalendarData {
  events: PaymentEvent[];
  upcomingPayments: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    totalAmount: number;
  };
  recurringPayments: {
    active: number;
    paused: number;
    totalMonthly: number;
  };
}

interface PaymentCalendarWidgetProps {
  data?: PaymentCalendarData;
}

const defaultData: PaymentCalendarData = {
  events: [
    {
      id: '1',
      title: 'Pago de Nómina',
      amount: 15000,
      currency: 'EUR',
      type: 'expense',
      status: 'scheduled',
      date: '2024-01-20',
      time: '09:00',
      recipient: 'Empleados',
      category: 'Recursos Humanos',
      isRecurring: true,
      recurringType: 'monthly',
      priority: 'high'
    },
    {
      id: '2',
      title: 'Factura de Servicios',
      amount: 2500,
      currency: 'EUR',
      type: 'expense',
      status: 'pending',
      date: '2024-01-18',
      time: '14:30',
      recipient: 'AWS Services',
      category: 'Infraestructura',
      isRecurring: true,
      recurringType: 'monthly',
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Pago de Cliente',
      amount: 8500,
      currency: 'EUR',
      type: 'income',
      status: 'completed',
      date: '2024-01-15',
      time: '11:15',
      recipient: 'Cliente ABC',
      category: 'Ventas',
      isRecurring: false,
      priority: 'high'
    },
    {
      id: '4',
      title: 'Transferencia Bancaria',
      amount: 5000,
      currency: 'EUR',
      type: 'transfer',
      status: 'scheduled',
      date: '2024-01-22',
      time: '10:00',
      recipient: 'Cuenta Ahorros',
      category: 'Transferencias',
      isRecurring: false,
      priority: 'low'
    },
    {
      id: '5',
      title: 'Pago Proveedor',
      amount: 3200,
      currency: 'EUR',
      type: 'expense',
      status: 'failed',
      date: '2024-01-16',
      time: '16:45',
      recipient: 'Proveedor XYZ',
      category: 'Compras',
      isRecurring: false,
      priority: 'medium'
    },
    {
      id: '6',
      title: 'Suscripción Software',
      amount: 299,
      currency: 'EUR',
      type: 'expense',
      status: 'completed',
      date: '2024-01-14',
      time: '08:30',
      recipient: 'SaaS Company',
      category: 'Software',
      isRecurring: true,
      recurringType: 'monthly',
      priority: 'low'
    }
  ],
  upcomingPayments: {
    today: 2,
    thisWeek: 5,
    thisMonth: 12,
    totalAmount: 45750
  },
  recurringPayments: {
    active: 8,
    paused: 2,
    totalMonthly: 18500
  }
};

const statusConfig = {
  scheduled: { color: 'bg-blue-500', textColor: 'text-blue-600 dark:text-blue-400', label: 'Programado' },
  pending: { color: 'bg-warning-500', textColor: 'text-warning-600 dark:text-warning-400', label: 'Pendiente' },
  completed: { color: 'bg-success-500', textColor: 'text-success-600 dark:text-success-400', label: 'Completado' },
  failed: { color: 'bg-error-500', textColor: 'text-error-600 dark:text-error-400', label: 'Fallido' }
};

const typeConfig = {
  income: { icon: ArrowDownLeft, color: 'text-success-600', bgColor: 'bg-success-50 dark:bg-success-900/20' },
  expense: { icon: ArrowUpRight, color: 'text-error-600', bgColor: 'bg-error-50 dark:bg-error-900/20' },
  transfer: { icon: ArrowUpRight, color: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-900/20' }
};

const priorityConfig = {
  low: { color: 'text-neutral-500', bgColor: 'bg-neutral-100 dark:bg-neutral-800' },
  medium: { color: 'text-warning-600', bgColor: 'bg-warning-100 dark:bg-warning-900/20' },
  high: { color: 'text-error-600', bgColor: 'bg-error-100 dark:bg-error-900/20' }
};

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function PaymentCalendarWidget({ data = defaultData }: PaymentCalendarWidgetProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedStatus, setSelectedStatus] = useState<'all' | keyof typeof statusConfig>('all');
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  // Calendar logic
  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const firstDayWeekday = (firstDayOfMonth.getDay() + 6) % 7; // Adjust for Monday start
    const daysInMonth = lastDayOfMonth.getDate();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayWeekday; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = data.events.filter(event => event.date === dateStr);
      
      days.push({
        day,
        dateStr,
        events: dayEvents,
        isToday: dateStr === new Date().toISOString().split('T')[0],
        hasEvents: dayEvents.length > 0
      });
    }
    
    return days;
  }, [currentDate, data.events]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const selectedDateEvents = selectedDate 
    ? data.events.filter(event => event.date === selectedDate)
    : [];

  const filteredEvents = data.events.filter(event => {
    const statusMatch = selectedStatus === 'all' || event.status === selectedStatus;
    return statusMatch;
  });

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatTime = (time?: string) => {
    if (!time) return '';
    return time.slice(0, 5);
  };

  const getEventsByStatus = (status: keyof typeof statusConfig) => {
    return data.events.filter(event => event.status === status).length;
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              Calendario de Pagos
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {data.upcomingPayments.thisWeek} pagos esta semana
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-neutral-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Calendar className="w-3 h-3" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-neutral-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <MoreHorizontal className="w-3 h-3" />
            </button>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <motion.div 
        className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl p-4 border border-purple-200/50 dark:border-purple-700/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-purple-900 dark:text-purple-100">
              {data.upcomingPayments.today}
            </div>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              Hoy
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-900 dark:text-purple-100">
              {data.upcomingPayments.thisWeek}
            </div>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              Esta semana
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-900 dark:text-purple-100">
              {data.recurringPayments.active}
            </div>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              Recurrentes
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-900 dark:text-purple-100">
              {formatCurrency(data.upcomingPayments.totalAmount, 'EUR')}
            </div>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              Total mes
            </div>
          </div>
        </div>
      </motion.div>

      {/* Status Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { value: 'all', label: 'Todos', count: data.events.length },
          { value: 'scheduled', label: 'Programados', count: getEventsByStatus('scheduled') },
          { value: 'pending', label: 'Pendientes', count: getEventsByStatus('pending') },
          { value: 'completed', label: 'Completados', count: getEventsByStatus('completed') }
        ].map((filter) => (
          <button
            key={filter.value}
            onClick={() => setSelectedStatus(filter.value as any)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              selectedStatus === filter.value
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-200 dark:border-primary-700'
                : 'bg-white dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 border-2 border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-600'
            }`}
          >
            {filter.label}
            {filter.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                selectedStatus === filter.value
                  ? 'bg-primary-200 dark:bg-primary-800 text-primary-800 dark:text-primary-200'
                  : 'bg-neutral-200 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300'
              }`}>
                {filter.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'calendar' ? (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 overflow-hidden"
          >
            {/* Calendar Navigation */}
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <h4 className="text-lg font-bold text-neutral-900 dark:text-white">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h4>
              
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700 flex-1">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {dayNames.map(day => (
                  <div key={day} className="text-center text-xs font-medium text-neutral-600 dark:text-neutral-400 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1 h-40 overflow-y-auto">
                {calendarData.map((dayData, index) => (
                  <motion.div
                    key={index}
                    className={`relative p-1 rounded-lg cursor-pointer transition-colors min-h-12 ${
                      dayData
                        ? dayData.isToday
                          ? 'bg-primary-100 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-700'
                          : dayData.hasEvents
                          ? 'bg-neutral-50 dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600'
                          : 'hover:bg-neutral-50 dark:hover:bg-neutral-700'
                        : ''
                    }`}
                    onClick={() => dayData && setSelectedDate(selectedDate === dayData.dateStr ? null : dayData.dateStr)}
                    whileHover={{ scale: dayData ? 1.02 : 1 }}
                  >
                    {dayData && (
                      <>
                        <div className={`text-xs font-medium ${
                          dayData.isToday 
                            ? 'text-primary-700 dark:text-primary-300' 
                            : 'text-neutral-900 dark:text-white'
                        }`}>
                          {dayData.day}
                        </div>
                        
                        {dayData.hasEvents && (
                          <div className="flex flex-wrap gap-0.5 mt-1">
                            {dayData.events.slice(0, 2).map((event, eventIndex) => (
                              <div
                                key={event.id}
                                className={`w-1.5 h-1.5 rounded-full ${statusConfig[event.status].color}`}
                                title={event.title}
                              />
                            ))}
                            {dayData.events.length > 2 && (
                              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                                +{dayData.events.length - 2}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Selected Date Events */}
            {selectedDate && selectedDateEvents.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <h5 className="font-medium text-neutral-900 dark:text-white mb-2">
                  Eventos del {new Date(selectedDate).toLocaleDateString('es-ES', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long' 
                  })}
                </h5>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {selectedDateEvents.map(event => {
                    const typeConf = typeConfig[event.type];
                    const TypeIcon = typeConf.icon;
                    
                    return (
                      <div
                        key={event.id}
                        className={`p-3 rounded-xl ${typeConf.bgColor} border border-current/20`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <TypeIcon className={`w-4 h-4 ${typeConf.color}`} />
                            <span className="font-medium text-neutral-900 dark:text-white text-sm">
                              {event.title}
                            </span>
                            {event.time && (
                              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                {formatTime(event.time)}
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <div className={`font-bold text-sm ${typeConf.color}`}>
                              {formatCurrency(event.amount, event.currency)}
                            </div>
                            <div className={`text-xs ${statusConfig[event.status].textColor}`}>
                              {statusConfig[event.status].label}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 overflow-y-auto space-y-3"
          >
            {filteredEvents.map((event, index) => {
              const typeConf = typeConfig[event.type];
              const TypeIcon = typeConf.icon;
              const priorityConf = priorityConfig[event.priority];
              
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={`${typeConf.bgColor} rounded-xl p-4 border border-current/20`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${priorityConf.bgColor}`}>
                        <TypeIcon className={`w-4 h-4 ${typeConf.color}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-neutral-900 dark:text-white truncate">
                            {event.title}
                          </h4>
                          {event.isRecurring && (
                            <div className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                              Recurrente
                            </div>
                          )}
                          <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityConf.color} ${priorityConf.bgColor}`}>
                            {event.priority === 'low' ? 'Baja' : event.priority === 'medium' ? 'Media' : 'Alta'}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400 mb-2">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(event.date).toLocaleDateString('es-ES')}</span>
                          </div>
                          {event.time && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatTime(event.time)}</span>
                            </div>
                          )}
                          {event.recipient && (
                            <span className="truncate max-w-24">→ {event.recipient}</span>
                          )}
                        </div>
                        
                        <div className={`text-xs font-medium ${statusConfig[event.status].textColor}`}>
                          {statusConfig[event.status].label}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className={`text-lg font-bold ${typeConf.color}`}>
                        {event.type === 'expense' ? '-' : event.type === 'income' ? '+' : ''}
                        {formatCurrency(event.amount, event.currency)}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {event.category}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}