import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  UserMinus, 
  Globe, 
  Smartphone, 
  Monitor,
  Tablet,
  Activity,
  Clock,
  MapPin,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Eye,
  Filter
} from 'lucide-react';

interface ActiveUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastActivity: string;
  device: 'desktop' | 'mobile' | 'tablet';
  location: string;
  sessionDuration: number; // in minutes
  actions: number; // number of actions performed
}

interface UserStats {
  total: number;
  online: number;
  away: number;
  busy: number;
  newToday: number;
  leftToday: number;
  peakHour: string;
  averageSession: number;
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  locationStats: Array<{
    country: string;
    count: number;
    percentage: number;
  }>;
}

interface ActiveUsersData {
  stats: UserStats;
  users: ActiveUser[];
  trends: {
    hourlyActivity: Array<{ hour: string; count: number }>;
    weeklyGrowth: number;
    monthlyGrowth: number;
  };
}

interface ActiveUsersWidgetProps {
  data?: ActiveUsersData;
}

const defaultData: ActiveUsersData = {
  stats: {
    total: 1247,
    online: 892,
    away: 234,
    busy: 89,
    newToday: 156,
    leftToday: 43,
    peakHour: '14:00',
    averageSession: 45,
    deviceBreakdown: {
      desktop: 567,
      mobile: 534,
      tablet: 146
    },
    locationStats: [
      { country: 'España', count: 423, percentage: 33.9 },
      { country: 'México', count: 298, percentage: 23.9 },
      { country: 'Argentina', count: 187, percentage: 15.0 },
      { country: 'Colombia', count: 145, percentage: 11.6 },
      { country: 'Chile', count: 94, percentage: 7.5 },
      { country: 'Otros', count: 100, percentage: 8.1 }
    ]
  },
  users: [
    { id: '1', name: 'Ana García', email: 'ana@example.com', status: 'online', lastActivity: '2 min', device: 'desktop', location: 'Madrid, ES', sessionDuration: 127, actions: 34 },
    { id: '2', name: 'Carlos López', email: 'carlos@example.com', status: 'online', lastActivity: '1 min', device: 'mobile', location: 'Barcelona, ES', sessionDuration: 89, actions: 22 },
    { id: '3', name: 'María Rodríguez', email: 'maria@example.com', status: 'away', lastActivity: '15 min', device: 'desktop', location: 'CDMX, MX', sessionDuration: 203, actions: 67 },
    { id: '4', name: 'José Martínez', email: 'jose@example.com', status: 'busy', lastActivity: '5 min', device: 'tablet', location: 'Buenos Aires, AR', sessionDuration: 156, actions: 45 },
    { id: '5', name: 'Laura Sánchez', email: 'laura@example.com', status: 'online', lastActivity: '3 min', device: 'mobile', location: 'Bogotá, CO', sessionDuration: 92, actions: 28 },
    { id: '6', name: 'David Torres', email: 'david@example.com', status: 'away', lastActivity: '22 min', device: 'desktop', location: 'Santiago, CL', sessionDuration: 178, actions: 51 }
  ],
  trends: {
    hourlyActivity: [
      { hour: '00:00', count: 45 }, { hour: '01:00', count: 32 }, { hour: '02:00', count: 28 },
      { hour: '03:00', count: 22 }, { hour: '04:00', count: 18 }, { hour: '05:00', count: 25 },
      { hour: '06:00', count: 67 }, { hour: '07:00', count: 123 }, { hour: '08:00', count: 234 },
      { hour: '09:00', count: 456 }, { hour: '10:00', count: 567 }, { hour: '11:00', count: 678 },
      { hour: '12:00', count: 734 }, { hour: '13:00', count: 823 }, { hour: '14:00', count: 892 },
      { hour: '15:00', count: 845 }, { hour: '16:00', count: 756 }, { hour: '17:00', count: 634 },
      { hour: '18:00', count: 523 }, { hour: '19:00', count: 445 }, { hour: '20:00', count: 356 },
      { hour: '21:00', count: 234 }, { hour: '22:00', count: 167 }, { hour: '23:00', count: 89 }
    ],
    weeklyGrowth: 12.5,
    monthlyGrowth: 23.8
  }
};

const statusConfig = {
  online: { color: 'bg-success-500', label: 'En línea', textColor: 'text-success-600' },
  away: { color: 'bg-warning-500', label: 'Ausente', textColor: 'text-warning-600' },
  busy: { color: 'bg-error-500', label: 'Ocupado', textColor: 'text-error-600' },
  offline: { color: 'bg-neutral-400', label: 'Desconectado', textColor: 'text-neutral-600' }
};

const deviceIcons = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet
};

export function ActiveUsersWidget({ data = defaultData }: ActiveUsersWidgetProps) {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'users' | 'locations'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const getStatusPercentage = (status: keyof typeof statusConfig) => {
    const count = data.stats[status];
    return ((count / data.stats.total) * 100).toFixed(1);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const ActivityMiniChart = () => {
    const maxCount = Math.max(...data.trends.hourlyActivity.map(h => h.count));
    const currentHour = currentTime.getHours();
    
    return (
      <div className="flex items-end gap-0.5 h-8">
        {data.trends.hourlyActivity.map((activity, index) => {
          const height = (activity.count / maxCount) * 100;
          const isCurrentHour = index === currentHour;
          
          return (
            <motion.div
              key={activity.hour}
              className={`w-1 rounded-sm ${
                isCurrentHour 
                  ? 'bg-primary-500' 
                  : 'bg-neutral-300 dark:bg-neutral-600'
              }`}
              style={{ height: `${height}%` }}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ duration: 0.5, delay: index * 0.02 }}
              title={`${activity.hour}: ${activity.count} usuarios`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
              Usuarios Activos
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Actualizado hace {currentTime.toLocaleTimeString('es-ES', { minute: '2-digit', second: '2-digit' })}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Stats */}
      <motion.div 
        className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl p-4 border border-blue-200/50 dark:border-blue-700/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">
              Total de Usuarios
            </p>
            <p className="text-3xl font-black text-blue-900 dark:text-blue-100">
              {data.stats.total.toLocaleString()}
            </p>
          </div>
          
          <div className="text-right">
            <div className="flex items-center gap-1 text-success-600 dark:text-success-400 text-sm font-medium mb-1">
              <TrendingUp className="w-3 h-3" />
              +{data.trends.weeklyGrowth}%
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              vs semana anterior
            </p>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-700 dark:text-blue-300">Estado de conexión</span>
            <span className="text-xs text-blue-600 dark:text-blue-400">
              {data.stats.online} activos ahora
            </span>
          </div>
          
          <div className="flex gap-1 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-success-500 h-full rounded-l-full" 
              style={{ width: `${getStatusPercentage('online')}%` }}
            />
            <div 
              className="bg-warning-500 h-full" 
              style={{ width: `${getStatusPercentage('away')}%` }}
            />
            <div 
              className="bg-error-500 h-full rounded-r-full" 
              style={{ width: `${getStatusPercentage('busy')}%` }}
            />
          </div>
          
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                <span className="text-neutral-600 dark:text-neutral-400">
                  En línea ({getStatusPercentage('online')}%)
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-warning-500 rounded-full"></div>
                <span className="text-neutral-600 dark:text-neutral-400">
                  Ausente ({getStatusPercentage('away')}%)
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                <span className="text-neutral-600 dark:text-neutral-400">
                  Ocupado ({getStatusPercentage('busy')}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-xl p-1">
        {[
          { id: 'overview', label: 'Resumen', icon: Activity },
          { id: 'users', label: 'Usuarios', icon: Users },
          { id: 'locations', label: 'Ubicaciones', icon: MapPin }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                selectedTab === tab.id
                  ? 'bg-white dark:bg-neutral-700 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="flex-1 overflow-hidden"
        >
          {selectedTab === 'overview' && (
            <div className="space-y-4 h-full overflow-y-auto">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-200 dark:border-neutral-700">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-success-100 dark:bg-success-900/30 rounded-lg flex items-center justify-center">
                      <UserPlus className="w-4 h-4 text-success-600 dark:text-success-400" />
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Nuevos Hoy</p>
                  <p className="text-lg font-bold text-neutral-900 dark:text-white">
                    +{data.stats.newToday}
                  </p>
                </div>

                <div className="bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-200 dark:border-neutral-700">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-error-100 dark:bg-error-900/30 rounded-lg flex items-center justify-center">
                      <UserMinus className="w-4 h-4 text-error-600 dark:text-error-400" />
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Salieron Hoy</p>
                  <p className="text-lg font-bold text-neutral-900 dark:text-white">
                    -{data.stats.leftToday}
                  </p>
                </div>
              </div>

              {/* Activity Chart */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-neutral-900 dark:text-white">
                    Actividad por Hora
                  </h4>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    Pico: {data.stats.peakHour}
                  </div>
                </div>
                <ActivityMiniChart />
                <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  <span>00:00</span>
                  <span>12:00</span>
                  <span>23:59</span>
                </div>
              </div>

              {/* Device Breakdown */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700">
                <h4 className="font-medium text-neutral-900 dark:text-white mb-3">
                  Dispositivos
                </h4>
                <div className="space-y-3">
                  {Object.entries(data.stats.deviceBreakdown).map(([device, count]) => {
                    const Icon = deviceIcons[device as keyof typeof deviceIcons];
                    const percentage = ((count / data.stats.total) * 100).toFixed(1);
                    
                    return (
                      <div key={device} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                          <span className="text-sm text-neutral-700 dark:text-neutral-300 capitalize">
                            {device === 'desktop' ? 'Escritorio' : device === 'mobile' ? 'Móvil' : 'Tablet'}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-neutral-900 dark:text-white">
                            {count}
                          </div>
                          <div className="text-xs text-neutral-500 dark:text-neutral-400">
                            {percentage}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'users' && (
            <div className="space-y-3 h-full overflow-y-auto">
              {data.users.map((user, index) => {
                const DeviceIcon = deviceIcons[user.device];
                const statusConfig_ = statusConfig[user.status];
                
                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-200 dark:border-neutral-700"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 bg-gradient-to-br from-neutral-200 to-neutral-300 dark:from-neutral-600 dark:to-neutral-700 rounded-full flex items-center justify-center">
                            <UserCheck className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
                          </div>
                          <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${statusConfig_.color} rounded-full border-2 border-white dark:border-neutral-800`}></div>
                        </div>
                        
                        <div>
                          <p className="font-medium text-neutral-900 dark:text-white text-sm">
                            {user.name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                            <DeviceIcon className="w-3 h-3" />
                            <span>{user.location}</span>
                            <span>•</span>
                            <span>{user.lastActivity}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={`text-xs font-medium ${statusConfig_.textColor}`}>
                          {statusConfig_.label}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          {formatDuration(user.sessionDuration)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {selectedTab === 'locations' && (
            <div className="space-y-3 h-full overflow-y-auto">
              {data.stats.locationStats.map((location, index) => (
                <motion.div
                  key={location.country}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white dark:bg-neutral-800 rounded-xl p-4 border border-neutral-200 dark:border-neutral-700"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                      <span className="font-medium text-neutral-900 dark:text-white">
                        {location.country}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-neutral-900 dark:text-white">
                        {location.count}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {location.percentage}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2">
                    <motion.div 
                      className="bg-primary-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${location.percentage}%` }}
                      transition={{ duration: 0.8, delay: index * 0.1 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}