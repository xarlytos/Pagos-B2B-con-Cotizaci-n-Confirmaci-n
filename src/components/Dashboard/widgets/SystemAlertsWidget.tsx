import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  X,
  Clock,
  Server,
  Database,
  Wifi,
  Shield,
  Cpu,
  HardDrive,
  Network,
  Zap,
  Eye,
  EyeOff,
  Filter,
  MoreVertical,
  RefreshCw,
  Settings
} from 'lucide-react';

type AlertSeverity = 'critical' | 'warning' | 'info' | 'success';
type AlertCategory = 'system' | 'security' | 'network' | 'database' | 'performance' | 'storage';

interface SystemAlert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  category: AlertCategory;
  timestamp: string;
  isRead: boolean;
  source: string;
  details?: {
    affectedServices?: string[];
    errorCode?: string;
    recommendation?: string;
  };
  isResolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

interface AlertStats {
  total: number;
  unread: number;
  critical: number;
  warning: number;
  info: number;
  resolved: number;
  avgResolutionTime: number; // in minutes
  categoryCounts: Record<AlertCategory, number>;
}

interface SystemAlertsData {
  alerts: SystemAlert[];
  stats: AlertStats;
  systemHealth: {
    status: 'healthy' | 'warning' | 'critical';
    uptime: string;
    lastIncident: string;
  };
}

interface SystemAlertsWidgetProps {
  data?: SystemAlertsData;
}

const defaultData: SystemAlertsData = {
  alerts: [
    {
      id: '1',
      title: 'Alto uso de CPU',
      message: 'El servidor principal está experimentando un uso de CPU del 87%',
      severity: 'critical',
      category: 'performance',
      timestamp: '2024-01-15T10:30:00Z',
      isRead: false,
      source: 'server-01.prod',
      details: {
        affectedServices: ['API Gateway', 'Auth Service'],
        errorCode: 'CPU_HIGH_USAGE',
        recommendation: 'Considerar escalado horizontal o optimización de procesos'
      },
      isResolved: false
    },
    {
      id: '2',
      title: 'Intento de acceso sospechoso',
      message: '15 intentos de login fallidos desde IP 192.168.1.100',
      severity: 'warning',
      category: 'security',
      timestamp: '2024-01-15T10:15:00Z',
      isRead: false,
      source: 'Auth Service',
      details: {
        errorCode: 'SUSPICIOUS_LOGIN',
        recommendation: 'Verificar logs de seguridad y considerar bloqueo de IP'
      },
      isResolved: false
    },
    {
      id: '3',
      title: 'Base de datos conectada',
      message: 'Conexión a la base de datos principal restaurada correctamente',
      severity: 'success',
      category: 'database',
      timestamp: '2024-01-15T09:45:00Z',
      isRead: true,
      source: 'db-cluster-01',
      isResolved: true,
      resolvedAt: '2024-01-15T09:47:00Z',
      resolvedBy: 'Sistema automático'
    },
    {
      id: '4',
      title: 'Backup completado',
      message: 'Backup automático diario completado exitosamente',
      severity: 'info',
      category: 'system',
      timestamp: '2024-01-15T03:00:00Z',
      isRead: true,
      source: 'Backup Service',
      isResolved: true,
      resolvedAt: '2024-01-15T03:15:00Z'
    },
    {
      id: '5',
      title: 'Espacio en disco bajo',
      message: 'El volumen /var/log está al 92% de capacidad',
      severity: 'warning',
      category: 'storage',
      timestamp: '2024-01-15T08:20:00Z',
      isRead: true,
      source: 'storage-monitor',
      details: {
        errorCode: 'DISK_SPACE_LOW',
        recommendation: 'Limpiar logs antiguos o expandir almacenamiento'
      },
      isResolved: false
    },
    {
      id: '6',
      title: 'Latencia de red elevada',
      message: 'Latencia promedio de 250ms detectada en conexiones externas',
      severity: 'warning',
      category: 'network',
      timestamp: '2024-01-15T07:30:00Z',
      isRead: true,
      source: 'network-monitor',
      isResolved: false
    }
  ],
  stats: {
    total: 6,
    unread: 2,
    critical: 1,
    warning: 3,
    info: 1,
    resolved: 2,
    avgResolutionTime: 45,
    categoryCounts: {
      system: 1,
      security: 1,
      network: 1,
      database: 1,
      performance: 1,
      storage: 1
    }
  },
  systemHealth: {
    status: 'warning',
    uptime: '99.8%',
    lastIncident: '2 horas'
  }
};

const severityConfig = {
  critical: { 
    color: 'bg-error-500', 
    textColor: 'text-error-600 dark:text-error-400', 
    bgColor: 'bg-error-50 dark:bg-error-900/20',
    borderColor: 'border-error-200 dark:border-error-800',
    icon: AlertTriangle,
    label: 'Crítico'
  },
  warning: { 
    color: 'bg-warning-500', 
    textColor: 'text-warning-600 dark:text-warning-400', 
    bgColor: 'bg-warning-50 dark:bg-warning-900/20',
    borderColor: 'border-warning-200 dark:border-warning-800',
    icon: AlertCircle,
    label: 'Advertencia'
  },
  info: { 
    color: 'bg-blue-500', 
    textColor: 'text-blue-600 dark:text-blue-400', 
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    icon: Info,
    label: 'Información'
  },
  success: { 
    color: 'bg-success-500', 
    textColor: 'text-success-600 dark:text-success-400', 
    bgColor: 'bg-success-50 dark:bg-success-900/20',
    borderColor: 'border-success-200 dark:border-success-800',
    icon: CheckCircle,
    label: 'Éxito'
  }
};

const categoryIcons = {
  system: Server,
  security: Shield,
  network: Wifi,
  database: Database,
  performance: Cpu,
  storage: HardDrive
};

export function SystemAlertsWidget({ data = defaultData }: SystemAlertsWidgetProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<AlertSeverity | 'all'>('all');
  const [showOnlyUnread, setShowOnlyUnread] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const filteredAlerts = data.alerts.filter(alert => {
    const severityMatch = selectedSeverity === 'all' || alert.severity === selectedSeverity;
    const readMatch = !showOnlyUnread || !alert.isRead;
    return severityMatch && readMatch;
  });

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 60) return `hace ${diffMinutes}m`;
    if (diffMinutes < 1440) return `hace ${Math.floor(diffMinutes / 60)}h`;
    return `hace ${Math.floor(diffMinutes / 1440)}d`;
  };

  const getSystemHealthColor = () => {
    switch (data.systemHealth.status) {
      case 'healthy': return 'text-success-600 bg-success-100 dark:bg-success-900/20';
      case 'warning': return 'text-warning-600 bg-warning-100 dark:bg-warning-900/20';
      case 'critical': return 'text-error-600 bg-error-100 dark:bg-error-900/20';
      default: return 'text-neutral-600 bg-neutral-100 dark:bg-neutral-700';
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              Alertas del Sistema
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {data.stats.unread} sin leer de {data.stats.total} total
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowOnlyUnread(!showOnlyUnread)}
            className={`p-2 rounded-lg transition-colors ${
              showOnlyUnread 
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                : 'bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600'
            }`}
            title={showOnlyUnread ? 'Mostrar todas' : 'Solo no leídas'}
          >
            {showOnlyUnread ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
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

      {/* System Health Status */}
      <motion.div 
        className="bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-800 dark:to-neutral-900 rounded-2xl p-4 border border-neutral-200/50 dark:border-neutral-700/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 font-medium mb-1">
              Estado del Sistema
            </p>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getSystemHealthColor()}`}>
              <div className="w-2 h-2 rounded-full bg-current animate-pulse"></div>
              {data.systemHealth.status === 'healthy' ? 'Saludable' : 
               data.systemHealth.status === 'warning' ? 'Advertencia' : 'Crítico'}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-lg font-bold text-neutral-900 dark:text-white">
              {data.systemHealth.uptime}
            </div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              Uptime
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center">
            <div className="text-lg font-bold text-error-600 dark:text-error-400">
              {data.stats.critical}
            </div>
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              Críticas
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-warning-600 dark:text-warning-400">
              {data.stats.warning}
            </div>
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              Advertencias
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-success-600 dark:text-success-400">
              {data.stats.resolved}
            </div>
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              Resueltas
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-neutral-700 dark:text-neutral-300">
              {data.stats.avgResolutionTime}m
            </div>
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              Resolución
            </div>
          </div>
        </div>
      </motion.div>

      {/* Severity Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { value: 'all', label: 'Todas', count: data.stats.total },
          { value: 'critical', label: 'Críticas', count: data.stats.critical },
          { value: 'warning', label: 'Advertencias', count: data.stats.warning },
          { value: 'info', label: 'Info', count: data.stats.info }
        ].map((filter) => (
          <button
            key={filter.value}
            onClick={() => setSelectedSeverity(filter.value as any)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              selectedSeverity === filter.value
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-2 border-primary-200 dark:border-primary-700'
                : 'bg-white dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 border-2 border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-600'
            }`}
          >
            {filter.label}
            {filter.count > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                selectedSeverity === filter.value
                  ? 'bg-primary-200 dark:bg-primary-800 text-primary-800 dark:text-primary-200'
                  : 'bg-neutral-200 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300'
              }`}>
                {filter.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence>
          {filteredAlerts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <CheckCircle className="w-12 h-12 text-success-500 mx-auto mb-3" />
              <p className="text-neutral-600 dark:text-neutral-400 font-medium">
                No hay alertas que mostrar
              </p>
              <p className="text-sm text-neutral-500 dark:text-neutral-500">
                {selectedSeverity !== 'all' ? 'Prueba cambiando el filtro' : 'Todo está funcionando bien'}
              </p>
            </motion.div>
          ) : (
            filteredAlerts.map((alert, index) => {
              const config = severityConfig[alert.severity];
              const CategoryIcon = categoryIcons[alert.category];
              const SeverityIcon = config.icon;
              const isExpanded = expandedAlert === alert.id;
              
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={`${config.bgColor} ${config.borderColor} border rounded-xl p-4 ${
                    !alert.isRead ? 'ring-1 ring-primary-200 dark:ring-primary-800' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 ${config.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <SeverityIcon className="w-4 h-4 text-white" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className={`font-medium ${config.textColor} truncate`}>
                              {alert.title}
                            </h4>
                            {!alert.isRead && (
                              <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0"></div>
                            )}
                            {alert.isResolved && (
                              <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0" />
                            )}
                          </div>
                          
                          <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-2 line-clamp-2">
                            {alert.message}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                            <div className="flex items-center gap-1">
                              <CategoryIcon className="w-3 h-3" />
                              <span className="capitalize">{alert.category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatTime(alert.timestamp)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Server className="w-3 h-3" />
                              <span className="truncate max-w-20">{alert.source}</span>
                            </div>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                          className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex-shrink-0"
                        >
                          <MoreVertical className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                        </button>
                      </div>

                      {/* Expanded Details */}
                      <AnimatePresence>
                        {isExpanded && alert.details && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 pt-3 border-t border-current/10"
                          >
                            {alert.details.errorCode && (
                              <div className="mb-2">
                                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                  Código: 
                                </span>
                                <code className="ml-2 px-2 py-1 bg-neutral-200 dark:bg-neutral-700 rounded text-xs">
                                  {alert.details.errorCode}
                                </code>
                              </div>
                            )}
                            
                            {alert.details.affectedServices && (
                              <div className="mb-2">
                                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                  Servicios afectados:
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {alert.details.affectedServices.map(service => (
                                    <span 
                                      key={service}
                                      className="px-2 py-1 bg-neutral-200 dark:bg-neutral-700 rounded text-xs"
                                    >
                                      {service}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {alert.details.recommendation && (
                              <div>
                                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                  Recomendación:
                                </span>
                                <p className="text-xs text-neutral-700 dark:text-neutral-300 mt-1">
                                  {alert.details.recommendation}
                                </p>
                              </div>
                            )}

                            {alert.isResolved && alert.resolvedAt && (
                              <div className="mt-2 pt-2 border-t border-current/10">
                                <div className="flex items-center gap-2 text-xs text-success-600 dark:text-success-400">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>
                                    Resuelto {formatTime(alert.resolvedAt)}
                                    {alert.resolvedBy && ` por ${alert.resolvedBy}`}
                                  </span>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}