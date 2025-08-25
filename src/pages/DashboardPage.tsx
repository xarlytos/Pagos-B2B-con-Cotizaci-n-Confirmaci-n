import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DashboardGrid } from '../components/Dashboard/DashboardGrid';
import { WidgetData } from '../components/Dashboard/DashboardWidget';
import { nanoid } from 'nanoid';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Activity, 
  BarChart3, 
  PieChart, 
  Calendar, 
  Bell, 
  Shield, 
  Zap,
  Globe,
  Clock,
  Target,
  CreditCard,
  Wallet,
  ArrowRightLeft,
  Settings,
  Filter,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

const initialWidgets: WidgetData[] = [
  {
    id: nanoid(),
    title: 'Resumen Financiero',
    type: 'financial-overview',
    size: 'xl',
    category: 'finance'
  },
  {
    id: nanoid(),
    title: 'Métricas de Rendimiento',
    type: 'performance-metrics',
    size: 'large',
    category: 'analytics'
  },
  {
    id: nanoid(),
    title: 'Transacciones Recientes',
    type: 'recent-transactions',
    size: 'large',
    category: 'payments'
  },
  {
    id: nanoid(),
    title: 'Gráfico de Tendencias',
    type: 'trending-chart',
    size: 'large',
    category: 'analytics'
  },
  {
    id: nanoid(),
    title: 'Usuarios Activos',
    type: 'active-users',
    size: 'medium',
    category: 'users'
  },
  {
    id: nanoid(),
    title: 'Alertas del Sistema',
    type: 'system-alerts',
    size: 'medium',
    category: 'system'
  },
  {
    id: nanoid(),
    title: 'Calendario de Pagos',
    type: 'payment-calendar',
    size: 'large',
    category: 'payments'
  },
  {
    id: nanoid(),
    title: 'Distribución por Monedas',
    type: 'currency-distribution',
    size: 'medium',
    category: 'finance'
  }
];

const widgetCategories = [
  { id: 'all', name: 'Todos', icon: MoreHorizontal },
  { id: 'finance', name: 'Finanzas', icon: DollarSign },
  { id: 'analytics', name: 'Analíticas', icon: BarChart3 },
  { id: 'payments', name: 'Pagos', icon: CreditCard },
  { id: 'users', name: 'Usuarios', icon: Users },
  { id: 'system', name: 'Sistema', icon: Settings },
  { id: 'security', name: 'Seguridad', icon: Shield }
];

const availableWidgetTypes = [
  // Finance Widgets
  { type: 'financial-overview', title: 'Resumen Financiero', size: 'xl', category: 'finance', icon: DollarSign, description: 'Vista completa de ingresos, gastos y balance' },
  { type: 'revenue-chart', title: 'Gráfico de Ingresos', size: 'large', category: 'finance', icon: TrendingUp, description: 'Evolución de ingresos en el tiempo' },
  { type: 'currency-distribution', title: 'Distribución por Monedas', size: 'medium', category: 'finance', icon: ArrowRightLeft, description: 'Distribución de activos por moneda' },
  { type: 'portfolio-balance', title: 'Balance del Portfolio', size: 'medium', category: 'finance', icon: Wallet, description: 'Balance total y distribución de activos' },
  
  // Analytics Widgets
  { type: 'performance-metrics', title: 'Métricas de Rendimiento', size: 'large', category: 'analytics', icon: BarChart3, description: 'KPIs principales del sistema' },
  { type: 'trending-chart', title: 'Gráfico de Tendencias', size: 'large', category: 'analytics', icon: TrendingUp, description: 'Tendencias de uso y actividad' },
  { type: 'conversion-funnel', title: 'Embudo de Conversión', size: 'medium', category: 'analytics', icon: Target, description: 'Análisis del flujo de usuarios' },
  { type: 'geographic-map', title: 'Mapa Geográfico', size: 'large', category: 'analytics', icon: Globe, description: 'Distribución geográfica de usuarios' },
  
  // Payment Widgets
  { type: 'recent-transactions', title: 'Transacciones Recientes', size: 'large', category: 'payments', icon: Activity, description: 'Últimas transacciones del sistema' },
  { type: 'payment-calendar', title: 'Calendario de Pagos', size: 'large', category: 'payments', icon: Calendar, description: 'Pagos programados y fechas importantes' },
  { type: 'payment-methods', title: 'Métodos de Pago', size: 'medium', category: 'payments', icon: CreditCard, description: 'Estadísticas de métodos de pago' },
  { type: 'escrow-status', title: 'Estado de Escrow', size: 'medium', category: 'payments', icon: Shield, description: 'Transacciones en garantía' },
  
  // User Widgets
  { type: 'active-users', title: 'Usuarios Activos', size: 'medium', category: 'users', icon: Users, description: 'Usuarios conectados y actividad' },
  { type: 'user-growth', title: 'Crecimiento de Usuarios', size: 'medium', category: 'users', icon: TrendingUp, description: 'Evolución de la base de usuarios' },
  { type: 'user-engagement', title: 'Engagement de Usuarios', size: 'medium', category: 'users', icon: Activity, description: 'Métricas de participación' },
  
  // System Widgets
  { type: 'system-alerts', title: 'Alertas del Sistema', size: 'medium', category: 'system', icon: Bell, description: 'Notificaciones y alertas importantes' },
  { type: 'system-performance', title: 'Rendimiento del Sistema', size: 'medium', category: 'system', icon: Zap, description: 'Métricas de rendimiento técnico' },
  { type: 'api-status', title: 'Estado de APIs', size: 'medium', category: 'system', icon: Activity, description: 'Estado de servicios externos' },
  { type: 'uptime-monitor', title: 'Monitor de Uptime', size: 'small', category: 'system', icon: Clock, description: 'Disponibilidad del sistema' },
  
  // Security Widgets
  { type: 'security-alerts', title: 'Alertas de Seguridad', size: 'medium', category: 'security', icon: Shield, description: 'Alertas y eventos de seguridad' },
  { type: 'auth-attempts', title: 'Intentos de Autenticación', size: 'medium', category: 'security', icon: Users, description: 'Estadísticas de login y seguridad' },
  
  // Custom Widgets
  { type: 'custom-chart', title: 'Gráfico Personalizado', size: 'medium', category: 'analytics', icon: PieChart, description: 'Gráfico configurable' },
  { type: 'quick-actions', title: 'Acciones Rápidas', size: 'small', category: 'system', icon: Zap, description: 'Botones de acciones frecuentes' },
  { type: 'notes', title: 'Notas', size: 'small', category: 'system', icon: Target, description: 'Notas personales y recordatorios' }
];

export function DashboardPage() {
  const [widgets, setWidgets] = useState<WidgetData[]>(() => {
    const saved = localStorage.getItem('dashboard-widgets');
    return saved ? JSON.parse(saved) : initialWidgets;
  });
  
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showWidgetSelector, setShowWidgetSelector] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const handleWidgetsChange = (newWidgets: WidgetData[]) => {
    setWidgets(newWidgets);
    localStorage.setItem('dashboard-widgets', JSON.stringify(newWidgets));
  };

  // Auto refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      setLastRefresh(new Date());
    }, 300000); // 5 minutes
    
    return () => clearInterval(interval);
  }, []);

  const handleAddWidget = (widgetType?: string) => {
    if (widgetType) {
      const widgetTemplate = availableWidgetTypes.find(w => w.type === widgetType);
      if (widgetTemplate) {
        const newWidget: WidgetData = {
          id: nanoid(),
          title: widgetTemplate.title,
          type: widgetTemplate.type as any,
          size: widgetTemplate.size as any,
          category: widgetTemplate.category
        };
        handleWidgetsChange([...widgets, newWidget]);
        setShowWidgetSelector(false);
        return;
      }
    }
    
    // Default random widget if no type specified
    const randomWidget = availableWidgetTypes[Math.floor(Math.random() * availableWidgetTypes.length)];
    const newWidget: WidgetData = {
      id: nanoid(),
      title: randomWidget.title,
      type: randomWidget.type as any,
      size: randomWidget.size as any,
      category: randomWidget.category
    };
    handleWidgetsChange([...widgets, newWidget]);
  };
  
  const handleRefreshData = async () => {
    setIsLoading(true);
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLastRefresh(new Date());
    setIsLoading(false);
  };
  
  const filteredWidgets = selectedCategory === 'all' 
    ? widgets 
    : widgets.filter(widget => widget.category === selectedCategory);
    
  const getWidgetStats = () => {
    const total = widgets.length;
    const byCategory = widgetCategories.reduce((acc, category) => {
      if (category.id === 'all') return acc;
      acc[category.id] = widgets.filter(w => w.category === category.id).length;
      return acc;
    }, {} as Record<string, number>);
    
    return { total, byCategory };
  };
  
  const stats = getWidgetStats();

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
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-black text-neutral-900 dark:text-white">
                  Dashboard Avanzado
                </h1>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                  {widgets.length} widgets activos • Actualizado {lastRefresh.toLocaleTimeString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              {/* Refresh Button */}
              <motion.button
                onClick={handleRefreshData}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-xl transition-colors text-sm font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                Actualizar
              </motion.button>
              
              {/* Add Widget Button */}
              <motion.button
                onClick={() => setShowWidgetSelector(!showWidgetSelector)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <BarChart3 className="w-4 h-4" />
                Agregar Widget
              </motion.button>
            </div>
          </div>
          
          {/* Category Filter */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-2">
            {widgetCategories.map((category) => {
              const IconComponent = category.icon;
              const count = category.id === 'all' ? stats.total : stats.byCategory[category.id] || 0;
              
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                    selectedCategory === category.id
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-200 dark:border-primary-700'
                      : 'bg-white dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 border-2 border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-600'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                  {count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      selectedCategory === category.id
                        ? 'bg-primary-200 dark:bg-primary-800 text-primary-800 dark:text-primary-200'
                        : 'bg-neutral-200 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300'
                    }`}>
                      {count}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Widget Selector Modal */}
      {showWidgetSelector && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowWidgetSelector(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-neutral-800 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                Agregar Widget
              </h2>
              <button
                onClick={() => setShowWidgetSelector(false)}
                className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableWidgetTypes.map((widget) => {
                const IconComponent = widget.icon;
                
                return (
                  <motion.button
                    key={widget.type}
                    onClick={() => handleAddWidget(widget.type)}
                    className="text-left p-4 bg-neutral-50 dark:bg-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-600 rounded-xl transition-colors border-2 border-transparent hover:border-primary-200 dark:hover:border-primary-700"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-neutral-900 dark:text-white">
                          {widget.title}
                        </h3>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                          {widget.size} • {widget.category}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                      {widget.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* Dashboard Grid */}
      <div className="w-full">
        <DashboardGrid
          widgets={filteredWidgets}
          onWidgetsChange={handleWidgetsChange}
          onAddWidget={handleAddWidget}
        />
      </div>
    </motion.div>
  );
}