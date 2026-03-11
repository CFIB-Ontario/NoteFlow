import React from 'react';
import { Cloud, CloudOff, RefreshCw, AlertCircle } from 'lucide-react';

export type SyncStatus = 'synced' | 'syncing' | 'error' | 'offline';

interface SyncStatusIndicatorProps {
  status: SyncStatus;
}

const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'synced':
        return {
          color: 'bg-green-500',
          pulseColor: 'bg-green-400',
          icon: Cloud,
          text: 'Synced',
          pulse: false
        };
      case 'syncing':
        return {
          color: 'bg-yellow-500',
          pulseColor: 'bg-yellow-400',
          icon: RefreshCw,
          text: 'Syncing...',
          pulse: true
        };
      case 'error':
        return {
          color: 'bg-red-500',
          pulseColor: 'bg-red-400',
          icon: AlertCircle,
          text: 'Sync Error',
          pulse: false
        };
      case 'offline':
      default:
        return {
          color: 'bg-gray-500',
          pulseColor: 'bg-gray-400',
          icon: CloudOff,
          text: 'Offline',
          pulse: false
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      {/* Status dot */}
      <div className="relative">
        <div className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
        {config.pulse && (
          <div className={`absolute inset-0 w-2.5 h-2.5 rounded-full ${config.pulseColor} animate-ping`} />
        )}
      </div>
      
      {/* Icon */}
      <Icon 
        size={14} 
        className={`${
          status === 'syncing' ? 'animate-spin text-yellow-600 dark:text-yellow-400' : 
          status === 'synced' ? 'text-green-600 dark:text-green-400' :
          status === 'error' ? 'text-red-600 dark:text-red-400' :
          'text-gray-500 dark:text-gray-400'
        }`}
      />
      
      {/* Text */}
      <span className={`text-xs font-medium ${
        status === 'synced' ? 'text-green-600 dark:text-green-400' :
        status === 'syncing' ? 'text-yellow-600 dark:text-yellow-400' :
        status === 'error' ? 'text-red-600 dark:text-red-400' :
        'text-gray-500 dark:text-gray-400'
      }`}>
        {config.text}
      </span>
    </div>
  );
};

export default SyncStatusIndicator;
