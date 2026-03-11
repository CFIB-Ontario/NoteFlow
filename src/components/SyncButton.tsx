import React, { useState } from 'react';
import { 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  Check, 
  AlertTriangle,
  Download,
  Upload,
  Wifi,
  WifiOff,
  Settings,
  Radio,
  X
} from 'lucide-react';
import { SyncStatus } from '../firebase';

interface SyncButtonProps {
  syncStatus: SyncStatus;
  lastSyncTime: Date | null;
  isConfigured: boolean;
  isOnline: boolean;
  syncNow: () => Promise<void>;
  pullFromCloud: () => Promise<void>;
  enableRealtime: () => void;
  disableRealtime: () => void;
  isRealtimeEnabled: boolean;
  syncError: string | null;
  pendingChanges: number;
  darkMode: boolean;
  onOpenSettings: () => void;
}

export const SyncButton: React.FC<SyncButtonProps> = ({
  syncStatus,
  lastSyncTime,
  isConfigured,
  isOnline,
  syncNow,
  pullFromCloud,
  enableRealtime,
  disableRealtime,
  isRealtimeEnabled,
  syncError,
  pendingChanges,
  darkMode,
  onOpenSettings
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const getStatusColor = (): string => {
    if (!isConfigured) return 'bg-gray-400';
    if (!isOnline) return 'bg-gray-500';
    
    switch (syncStatus) {
      case 'synced':
        return 'bg-green-500';
      case 'syncing':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      case 'offline':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = () => {
    if (!isConfigured) return <CloudOff className="w-4 h-4" />;
    if (!isOnline) return <WifiOff className="w-4 h-4" />;
    
    switch (syncStatus) {
      case 'synced':
        return <Check className="w-4 h-4" />;
      case 'syncing':
        return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4" />;
      case 'offline':
        return <CloudOff className="w-4 h-4" />;
      default:
        return <Cloud className="w-4 h-4" />;
    }
  };

  const getStatusText = (): string => {
    if (!isConfigured) return 'Not configured';
    if (!isOnline) return 'Offline';
    
    switch (syncStatus) {
      case 'synced':
        return 'Synced';
      case 'syncing':
        return 'Syncing...';
      case 'error':
        return 'Sync error';
      case 'offline':
        return 'Offline';
      default:
        return 'Unknown';
    }
  };

  const formatLastSync = (): string => {
    if (!lastSyncTime) return 'Never synced';
    
    const now = new Date();
    const diff = now.getTime() - lastSyncTime.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    await syncNow();
    setIsSyncing(false);
  };

  const handlePullFromCloud = async () => {
    setIsSyncing(true);
    await pullFromCloud();
    setIsSyncing(false);
    setShowMenu(false);
  };

  const handlePushToCloud = async () => {
    setIsSyncing(true);
    await syncNow();
    setIsSyncing(false);
    setShowMenu(false);
  };

  return (
    <div className="relative">
      {/* Main Sync Button */}
      <button
        onClick={() => isConfigured ? setShowMenu(!showMenu) : onOpenSettings()}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200
          ${darkMode 
            ? 'bg-gray-800 hover:bg-gray-700 border border-gray-700' 
            : 'bg-white hover:bg-gray-50 border border-gray-200 shadow-sm'
          }
        `}
        title={isConfigured ? getStatusText() : 'Click to configure Firebase'}
      >
        {/* Status Indicator Light */}
        <div className="relative">
          <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor()}`}>
            {syncStatus === 'syncing' && (
              <div className={`absolute inset-0 rounded-full ${getStatusColor()} animate-ping opacity-75`} />
            )}
          </div>
        </div>
        
        {/* Icon */}
        <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
          {getStatusIcon()}
        </span>
        
        {/* Status Text */}
        <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          {getStatusText()}
        </span>
        
        {/* Pending Changes Badge */}
        {pendingChanges > 0 && isConfigured && (
          <span className="px-1.5 py-0.5 text-xs font-bold bg-yellow-500 text-white rounded-full">
            {pendingChanges}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div 
            className={`
              absolute right-0 top-full mt-2 w-72 rounded-xl shadow-2xl z-50 overflow-hidden
              ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}
            `}
          >
            {/* Header */}
            <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud className={`w-5 h-5 ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                  <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Cloud Sync
                  </span>
                </div>
                <button
                  onClick={() => setShowMenu(false)}
                  className={`p-1 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Status Section */}
            <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {getStatusText()}
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Last sync: {formatLastSync()}
                  </p>
                </div>
              </div>
              
              {/* Connection Status */}
              <div className={`flex items-center gap-2 mt-2 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {isOnline ? (
                  <>
                    <Wifi className="w-3 h-3 text-green-500" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 text-red-500" />
                    <span>Offline</span>
                  </>
                )}
              </div>

              {/* Error Message */}
              {syncError && (
                <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-xs text-red-500">{syncError}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-2">
              {/* Sync Now */}
              <button
                onClick={handleSyncNow}
                disabled={!isOnline || isSyncing}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${darkMode 
                    ? 'hover:bg-gray-700 disabled:opacity-50' 
                    : 'hover:bg-gray-100 disabled:opacity-50'
                  }
                `}
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''} ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Sync Now
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Push and pull changes
                  </p>
                </div>
              </button>

              {/* Push to Cloud */}
              <button
                onClick={handlePushToCloud}
                disabled={!isOnline || isSyncing}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${darkMode 
                    ? 'hover:bg-gray-700 disabled:opacity-50' 
                    : 'hover:bg-gray-100 disabled:opacity-50'
                  }
                `}
              >
                <Upload className={`w-4 h-4 ${darkMode ? 'text-green-400' : 'text-green-500'}`} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Push to Cloud
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Upload local changes
                  </p>
                </div>
              </button>

              {/* Pull from Cloud */}
              <button
                onClick={handlePullFromCloud}
                disabled={!isOnline || isSyncing}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${darkMode 
                    ? 'hover:bg-gray-700 disabled:opacity-50' 
                    : 'hover:bg-gray-100 disabled:opacity-50'
                  }
                `}
              >
                <Download className={`w-4 h-4 ${darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Pull from Cloud
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Download cloud data
                  </p>
                </div>
              </button>

              {/* Real-time Sync Toggle */}
              <button
                onClick={() => isRealtimeEnabled ? disableRealtime() : enableRealtime()}
                disabled={!isOnline}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${darkMode 
                    ? 'hover:bg-gray-700 disabled:opacity-50' 
                    : 'hover:bg-gray-100 disabled:opacity-50'
                  }
                `}
              >
                <Radio className={`w-4 h-4 ${isRealtimeEnabled ? 'text-green-500' : darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <div className="text-left flex-1">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Real-time Sync
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Auto-sync across devices
                  </p>
                </div>
                <div className={`
                  w-10 h-5 rounded-full transition-colors relative
                  ${isRealtimeEnabled ? 'bg-green-500' : darkMode ? 'bg-gray-600' : 'bg-gray-300'}
                `}>
                  <div className={`
                    absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform
                    ${isRealtimeEnabled ? 'translate-x-5' : 'translate-x-0.5'}
                  `} />
                </div>
              </button>
            </div>

            {/* Footer */}
            <div className={`px-4 py-3 border-t ${darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-100 bg-gray-50'}`}>
              <button
                onClick={() => {
                  setShowMenu(false);
                  onOpenSettings();
                }}
                className={`
                  w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  ${darkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }
                `}
              >
                <Settings className="w-4 h-4" />
                Configure Firebase
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
