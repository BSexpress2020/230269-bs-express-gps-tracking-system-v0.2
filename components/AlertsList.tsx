
import React from 'react';
import { Alert } from '../types';
import { 
  Bell, 
  Trash2, 
  Fuel, 
  AlertTriangle, 
  Zap, 
  ShieldAlert, 
  Clock, 
  ChevronRight,
  Info
} from 'lucide-react';

interface AlertsListProps {
  alerts: Alert[];
  onDeleteAlert: (id: string) => Promise<void>;
}

const AlertsList: React.FC<AlertsListProps> = ({ alerts, onDeleteAlert }) => {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'FUEL': return <Fuel size={20} />;
      case 'SPEED': return <Zap size={20} />;
      case 'GEOFENCE': return <ShieldAlert size={20} />;
      default: return <Info size={20} />;
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-rose-50 border-rose-100 dark:bg-rose-900/20 dark:border-rose-900/30 text-rose-600';
      case 'medium': return 'bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-900/30 text-amber-600';
      default: return 'bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-900/30 text-blue-600';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-2">
          <Bell className="text-blue-500" /> การแจ้งเตือนระบบ
        </h3>
        <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black uppercase text-slate-500">
          {alerts.length} New Alerts
        </span>
      </div>

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map(alert => (
            <div 
              key={alert.id} 
              className={`p-6 rounded-[2rem] border shadow-sm flex items-center justify-between group transition-all hover:shadow-md ${getSeverityStyles(alert.severity)}`}
            >
              <div className="flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${
                  alert.severity === 'high' ? 'bg-rose-500 text-white' : 
                  alert.severity === 'medium' ? 'bg-amber-500 text-white' : 
                  'bg-blue-500 text-white'
                }`}>
                  {getAlertIcon(alert.type)}
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black uppercase tracking-tight text-sm">
                      {alert.type} ALERT 
                      {alert.severity === 'high' && <span className="ml-2 bg-white/20 px-2 py-0.5 rounded text-[8px] font-black">CRITICAL</span>}
                    </h4>
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{alert.message}</p>
                  <div className="flex items-center gap-3 text-[10px] font-black opacity-60 uppercase tracking-widest">
                     <Clock size={12} />
                     <span>{alert.timestamp}</span>
                     <span>• ID: {alert.vehicleId}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => onDeleteAlert(alert.id)}
                className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        ) : (
          <div className="py-32 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
             <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 text-slate-200 dark:text-slate-700">
                <Bell size={40} />
             </div>
             <p className="text-sm font-black text-slate-400 uppercase tracking-widest">ไม่มีการแจ้งเตือนใหม่ในขณะนี้</p>
          </div>
        )}
      </div>

      {alerts.length > 10 && (
         <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Showing latest 50 alerts
         </p>
      )}
    </div>
  );
};

export default AlertsList;
