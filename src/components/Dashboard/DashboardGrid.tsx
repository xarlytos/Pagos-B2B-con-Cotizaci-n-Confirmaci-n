import React, { useState } from 'react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { DashboardWidget, WidgetData } from './DashboardWidget';
import { MetricsWidget } from './widgets/MetricsWidget';
import { ChartWidget } from './widgets/ChartWidget';
import { RecentPaymentsWidget } from './widgets/RecentPaymentsWidget';
import { FinancialOverviewWidget } from './widgets/FinancialOverviewWidget';
import { TrendingChartWidget } from './widgets/TrendingChartWidget';
import { ActiveUsersWidget } from './widgets/ActiveUsersWidget';
import { SystemAlertsWidget } from './widgets/SystemAlertsWidget';
import { PaymentCalendarWidget } from './widgets/PaymentCalendarWidget';
import { CurrencyDistributionWidget } from './widgets/CurrencyDistributionWidget';
// Styled placeholder components for widgets in development
const PlaceholderWidget = ({ icon, title, description }: { icon: string; title: string; description?: string }) => (
  <div className="h-full flex flex-col items-center justify-center text-center p-6">
    <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/20 rounded-2xl flex items-center justify-center mb-4 shadow-soft">
      <span className="text-2xl">{icon}</span>
    </div>
    <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-2 text-lg">
      {title}
    </h4>
    <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
      {description || 'Widget en desarrollo'}
    </p>
    <div className="flex items-center gap-2 text-xs text-primary-600 dark:text-primary-400">
      <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
      <span>Próximamente disponible</span>
    </div>
  </div>
);

const PortfolioBalanceWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="💼" title="Balance del Portfolio" description="Seguimiento completo de tu cartera de inversiones" />;
const ConversionFunnelWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🎯" title="Embudo de Conversión" description="Análisis del comportamiento de usuarios" />;
const GeographicMapWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🌍" title="Mapa Geográfico" description="Distribución global de usuarios y pagos" />;
const PaymentMethodsWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="💳" title="Métodos de Pago" description="Estadísticas de métodos de pago preferidos" />;
const EscrowStatusWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🔒" title="Estado de Escrow" description="Monitor de fondos en garantía" />;
const UserGrowthWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="📈" title="Crecimiento de Usuarios" description="Métricas de adquisición y retención" />;
const UserEngagementWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="⚡" title="Engagement de Usuarios" description="Interacciones y actividad de usuarios" />;
const SystemPerformanceWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="⚡" title="Rendimiento del Sistema" description="Métricas de rendimiento y latencia" />;
const ApiStatusWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🔌" title="Estado de APIs" description="Monitor de salud de servicios externos" />;
const UptimeMonitorWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="⏱️" title="Monitor de Uptime" description="Disponibilidad del sistema 24/7" />;
const SecurityAlertsWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🛡️" title="Alertas de Seguridad" description="Notificaciones de amenazas detectadas" />;
const AuthAttemptsWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="🔐" title="Intentos de Autenticación" description="Monitor de accesos al sistema" />;
const QuickActionsWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="⚡" title="Acciones Rápidas" description="Accesos directos a funciones importantes" />;
const NotesWidget = ({ data }: { data?: any }) => <PlaceholderWidget icon="📝" title="Notas" description="Notas personales y recordatorios" />;
import { ResponsiveGrid, ResponsiveContainer } from '../ResponsiveContainer';
import { useResponsive } from '../../hooks/useResponsive';
import { Plus, Settings } from 'lucide-react';

interface DashboardGridProps {
  widgets: WidgetData[];
  onWidgetsChange: (widgets: WidgetData[]) => void;
  onAddWidget: () => void;
}

export function DashboardGrid({ 
  widgets, 
  onWidgetsChange, 
  onAddWidget 
}: DashboardGridProps) {
  const { isMobile, isTablet } = useResponsive();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = widgets.findIndex((widget) => widget.id === active.id);
      const newIndex = widgets.findIndex((widget) => widget.id === over.id);

      onWidgetsChange(arrayMove(widgets, oldIndex, newIndex));
    }
  }

  const handleRemoveWidget = (id: string) => {
    onWidgetsChange(widgets.filter(widget => widget.id !== id));
  };

  const handleConfigureWidget = (id: string) => {
    console.log('Configure widget:', id);
  };

  const handleToggleExpand = (id: string) => {
    onWidgetsChange(widgets.map(widget => 
      widget.id === id 
        ? { ...widget, expanded: !widget.expanded }
        : widget
    ));
  };

  const renderWidgetContent = (widget: WidgetData) => {
    switch (widget.type) {
      // Legacy types
      case 'metrics':
        return <MetricsWidget data={widget.data} />;
      case 'chart':
        return <ChartWidget data={widget.data} config={widget.config} />;
      case 'table':
        return <RecentPaymentsWidget />;
        
      // New widget types
      case 'financial-overview':
        return <FinancialOverviewWidget data={widget.data} />;
      case 'performance-metrics':
        return <MetricsWidget data={widget.data} />;
      case 'recent-transactions':
        return <RecentPaymentsWidget />;
      case 'trending-chart':
        return <TrendingChartWidget data={widget.data} />;
      case 'active-users':
        return <ActiveUsersWidget data={widget.data} />;
      case 'system-alerts':
        return <SystemAlertsWidget data={widget.data} />;
      case 'payment-calendar':
        return <PaymentCalendarWidget data={widget.data} />;
      case 'currency-distribution':
        return <CurrencyDistributionWidget data={widget.data} />;
      case 'revenue-chart':
        return <ChartWidget data={widget.data} config={{...widget.config, type: 'bar'}} />;
      case 'portfolio-balance':
        return <PortfolioBalanceWidget data={widget.data} />;
      case 'conversion-funnel':
        return <ConversionFunnelWidget data={widget.data} />;
      case 'geographic-map':
        return <GeographicMapWidget data={widget.data} />;
      case 'payment-methods':
        return <PaymentMethodsWidget data={widget.data} />;
      case 'escrow-status':
        return <EscrowStatusWidget data={widget.data} />;
      case 'user-growth':
        return <UserGrowthWidget data={widget.data} />;
      case 'user-engagement':
        return <UserEngagementWidget data={widget.data} />;
      case 'system-performance':
        return <SystemPerformanceWidget data={widget.data} />;
      case 'api-status':
        return <ApiStatusWidget data={widget.data} />;
      case 'uptime-monitor':
        return <UptimeMonitorWidget data={widget.data} />;
      case 'security-alerts':
        return <SecurityAlertsWidget data={widget.data} />;
      case 'auth-attempts':
        return <AuthAttemptsWidget data={widget.data} />;
      case 'custom-chart':
        return <ChartWidget data={widget.data} config={{...widget.config, type: 'pie'}} />;
      case 'quick-actions':
        return <QuickActionsWidget data={widget.data} />;
      case 'notes':
        return <NotesWidget data={widget.data} />;
        
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-neutral-500 space-y-2">
            <div className="w-12 h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl flex items-center justify-center mb-2">
              <Settings className="w-6 h-6" />
            </div>
            <p className="font-medium">{widget.title}</p>
            <p className="text-sm text-center">Widget en desarrollo</p>
          </div>
        );
    }
  };

  const getOptimalLayout = () => {
    const baseLayout = {
      mobile: { cols: 1, minHeight: 200, gap: '0.75rem' },
      tablet: { cols: 2, minHeight: 220, gap: '1rem' },
      desktop: { cols: 3, minHeight: 250, gap: '1.25rem' },
      largeDesktop: { cols: 4, minHeight: 280, gap: '1.5rem' }
    };

    if (isMobile) return baseLayout.mobile;
    if (isTablet) return baseLayout.tablet;
    return window.innerWidth >= 1536 ? baseLayout.largeDesktop : baseLayout.desktop;
  };

  return (
    <ResponsiveContainer className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-neutral-100">
            Dashboard
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            {isMobile ? 'Vista personalizada' : 'Personaliza tu vista con widgets arrastrables'}
          </p>
        </div>
        
        <motion.button
          onClick={onAddWidget}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl shadow-medium transition-colors w-full md:w-auto"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          {isMobile ? 'Agregar' : 'Agregar Widget'}
        </motion.button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={widgets} strategy={rectSortingStrategy}>
          {(() => {
            const layout = getOptimalLayout();
            return (
              <div 
                className="dashboard-grid auto-fit-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : 
                    isTablet ? 'repeat(auto-fit, minmax(280px, 1fr))' :
                    'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: layout.gap,
                  gridAutoRows: 'minmax(auto, max-content)',
                  alignItems: 'start',
                  justifyContent: 'center'
                }}
              >
                <AnimatePresence>
                  {widgets
                    .sort((a, b) => {
                      const sizeOrder = { xl: 4, large: 3, medium: 2, small: 1 };
                      return sizeOrder[b.size] - sizeOrder[a.size];
                    })
                    .map((widget) => {
                    const getWidgetHeight = () => {
                      if (widget.size === 'xl') return `${layout.minHeight * 1.6}px`;
                      if (widget.size === 'large') return `${layout.minHeight * 1.4}px`;
                      if (widget.size === 'small') return `${layout.minHeight * 0.8}px`;
                      return `${layout.minHeight}px`;
                    };

                    const getColumnSpan = () => {
                      if (isMobile) return 1;
                      if (widget.size === 'xl' && !isTablet) return 2;
                      if (widget.size === 'large' && !isTablet) return 2;
                      return 1;
                    };

                    return (
                      <motion.div
                        key={widget.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -20 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="widget-container"
                        style={{
                          gridColumn: `span ${getColumnSpan()}`,
                          minHeight: getWidgetHeight(),
                          height: 'fit-content'
                        }}
                      >
                        <DashboardWidget
                          widget={widget}
                          onRemove={handleRemoveWidget}
                          onConfigure={handleConfigureWidget}
                          onToggleExpand={handleToggleExpand}
                        >
                          {renderWidgetContent(widget)}
                        </DashboardWidget>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            );
          })()}
        </SortableContext>
      </DndContext>

      {widgets.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="w-16 h-16 mx-auto mb-4 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center">
            <Plus className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
            Dashboard vacío
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            Comienza agregando algunos widgets para personalizar tu vista
          </p>
          <button
            onClick={onAddWidget}
            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors"
          >
            Agregar tu primer widget
          </button>
        </motion.div>
      )}
    </ResponsiveContainer>
  );
}