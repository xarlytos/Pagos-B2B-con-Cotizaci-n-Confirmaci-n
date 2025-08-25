import React from 'react';
import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, Settings, Maximize2, Minimize2 } from 'lucide-react';
import { useWidgetDimensions } from '../../hooks/useWidgetDimensions';

export interface WidgetData {
  id: string;
  title: string;
  type: 'metrics' | 'chart' | 'table' | 'custom' | 'financial-overview' | 'performance-metrics' | 'recent-transactions' | 'trending-chart' | 'active-users' | 'system-alerts' | 'payment-calendar' | 'currency-distribution' | 'revenue-chart' | 'portfolio-balance' | 'conversion-funnel' | 'geographic-map' | 'payment-methods' | 'escrow-status' | 'user-growth' | 'user-engagement' | 'system-performance' | 'api-status' | 'uptime-monitor' | 'security-alerts' | 'auth-attempts' | 'custom-chart' | 'quick-actions' | 'notes';
  size: 'small' | 'medium' | 'large' | 'xl';
  data?: any;
  config?: Record<string, any>;
  category?: string;
  expanded?: boolean;
}

interface DashboardWidgetProps {
  widget: WidgetData;
  onRemove: (id: string) => void;
  onConfigure: (id: string) => void;
  onToggleExpand?: (id: string) => void;
  children: React.ReactNode;
}

const sizeStyles = {
  small: { minHeight: '200px', maxHeight: '250px' },
  medium: { minHeight: '250px', maxHeight: '300px' },
  large: { minHeight: '350px', maxHeight: '450px' },
  xl: { minHeight: '400px', maxHeight: '500px' }
};

const getWidgetClasses = (size: WidgetData['size'], isDragging: boolean) => {
  const baseClasses = `
    bg-white dark:bg-neutral-800/90 backdrop-blur-sm
    rounded-2xl shadow-lg hover:shadow-xl dark:shadow-neutral-900/30
    border border-neutral-200/60 dark:border-neutral-700/60
    transition-all duration-300 ease-out
    relative group overflow-hidden
  `;
  
  const draggingClasses = isDragging ? 
    'z-50 rotate-1 scale-[1.02] shadow-2xl ring-2 ring-primary-500/20' : '';
  
  const hoverClasses = `
    hover:border-primary-200 dark:hover:border-primary-800/50
    hover:-translate-y-1
  `;

  return `${baseClasses} ${draggingClasses} ${hoverClasses}`;
};

export function DashboardWidget({ 
  widget, 
  onRemove, 
  onConfigure, 
  onToggleExpand,
  children 
}: DashboardWidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const { elementRef, optimalHeight, shouldExpand } = useWidgetDimensions(widget);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getWidgetHeight = () => {
    if (widget.expanded) {
      return 'auto';
    }
    return `${optimalHeight}px`;
  };

  return (
    <motion.div
      ref={(node) => {
        setNodeRef(node);
        elementRef.current = node;
      }}
      style={{
        ...style,
        height: getWidgetHeight(),
        minHeight: sizeStyles[widget.size].minHeight,
        maxHeight: widget.expanded ? 'none' : sizeStyles[widget.size].maxHeight
      }}
      className={getWidgetClasses(widget.size, isDragging)}
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0,
        height: getWidgetHeight()
      }}
      exit={{ opacity: 0, scale: 0.95, y: -20 }}
      transition={{ 
        duration: 0.3,
        ease: [0.4, 0.0, 0.2, 1]
      }}
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-neutral-700/20 dark:to-transparent pointer-events-none rounded-2xl" />
      
      {/* Content container */}
      <div className="relative z-10 h-full flex flex-col p-5"
    >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-lg">
              {widget.title}
            </h3>
            {widget.category && (
              <span className="px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full">
                {widget.category}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
            {(shouldExpand || widget.expanded) && onToggleExpand && (
              <button
                onClick={() => onToggleExpand(widget.id)}
                className="p-2 rounded-xl bg-blue-100/80 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all duration-200 hover:scale-105"
                title={widget.expanded ? "Contraer widget" : "Expandir widget"}
              >
                {widget.expanded ? 
                  <Minimize2 className="w-4 h-4 text-blue-600 dark:text-blue-400" /> :
                  <Maximize2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                }
              </button>
            )}
            
            <button
              onClick={() => onConfigure(widget.id)}
              className="p-2 rounded-xl bg-neutral-100/80 dark:bg-neutral-700/50 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-all duration-200 hover:scale-105"
              title="Configurar widget"
            >
              <Settings className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </button>
            
            <button
              onClick={() => onRemove(widget.id)}
              className="p-2 rounded-xl bg-red-100/80 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 transition-all duration-200 hover:scale-105"
              title="Eliminar widget"
            >
              <X className="w-4 h-4 text-red-600 dark:text-red-400" />
            </button>
            
            <button
              {...attributes}
              {...listeners}
              className="p-2 rounded-xl bg-neutral-100/80 dark:bg-neutral-700/50 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-all duration-200 cursor-grab active:cursor-grabbing hover:scale-105"
              title="Arrastrar widget"
            >
              <GripVertical className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden widget-content widget-scrollbar">
          {children}
        </div>
      </div>
    </motion.div>
  );
}