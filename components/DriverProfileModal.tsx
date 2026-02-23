import React from 'react';
import { Driver, Vehicle, VehicleStatus } from '../types';
import { 
  X, 
  User, 
  Phone, 
  Truck, 
  Star, 
  Clock, 
  MapPin, 
  Calendar, 
  Shield, 
  AlertTriangle,
  TrendingUp,
  Award
} from 'lucide-react';

interface DriverProfileModalProps {
  driver: Driver;
  assignedVehicle?: Vehicle;
  onClose: () => void;
}

const DriverProfileModal: React.FC<DriverProfileModalProps> = ({ driver, assignedVehicle, onClose }) => {
  // Mock recent trips for display purposes
  const recentTrips = [
    { id: 1, date: '22/02/2026', from: 'Bangkok', to: 'Chonburi', distance: '85 km', duration: '1h 20m', status: 'COMPLETED' },
    { id: 2, date: '20/02/2026', from: 'Bangkok', to: 'Ayutthaya', distance: '70 km', duration: '1h 05m', status: 'COMPLETED' },
    { id: 3, date: '18/02/2026', from: 'Saraburi', to: 'Bangkok', distance: '110 km', duration: '1h 45m', status: 'COMPLETED' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-white/10 dark:border-slate-800 animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 lg:p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-6">
            <div className={`w-24 h-24 rounded-3xl flex items-center justify-center text-white shadow-xl ${driver.status === 'ACTIVE' ? 'bg-indigo-500 shadow-indigo-500/30' : 'bg-slate-400'}`}>
              <User size={48} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">{driver.name}</h2>
                <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                  driver.status === 'ACTIVE' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-200 text-slate-500'
                }`}>
                  {driver.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 font-bold text-sm">
                <span className="flex items-center gap-1.5"><Phone size={14} /> {driver.phone}</span>
                <span className="flex items-center gap-1.5"><Award size={14} /> ID: {driver.id}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Stats & Vehicle */}
            <div className="space-y-6 lg:col-span-1">
              
              {/* Safety Score Card */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Shield size={120} />
                </div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Shield size={14} /> Safety Score
                </h3>
                <div className="flex items-end gap-2 mb-2">
                  <span className={`text-5xl font-black ${
                    (driver.score || 0) >= 90 ? 'text-emerald-500' : 
                    (driver.score || 0) >= 70 ? 'text-amber-500' : 'text-rose-500'
                  }`}>
                    {driver.score || 0}
                  </span>
                  <span className="text-lg font-bold text-slate-400 mb-1">/ 100</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      (driver.score || 0) >= 90 ? 'bg-emerald-500' : 
                      (driver.score || 0) >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                    }`} 
                    style={{ width: `${driver.score || 0}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-3 font-medium">
                  {(driver.score || 0) >= 90 ? 'Excellent driving behavior' : 'Needs improvement in braking/acceleration'}
                </p>
              </div>

              {/* Assigned Vehicle Card */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Truck size={14} /> Assigned Vehicle
                </h3>
                {assignedVehicle ? (
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl">
                        <Truck size={24} />
                      </div>
                      <div>
                        <h4 className="font-black text-lg text-slate-900 dark:text-white">{assignedVehicle.plate}</h4>
                        <p className="text-xs text-slate-500 font-bold">{assignedVehicle.type}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                        <span className="text-[9px] text-slate-400 font-black uppercase block mb-1">Status</span>
                        <span className={`text-xs font-black ${
                          assignedVehicle.status === VehicleStatus.IN_TRANSIT ? 'text-emerald-500' : 'text-slate-600 dark:text-slate-300'
                        }`}>
                          {assignedVehicle.status}
                        </span>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                        <span className="text-[9px] text-slate-400 font-black uppercase block mb-1">Fuel</span>
                        <span className="text-xs font-black text-slate-600 dark:text-slate-300">
                          {assignedVehicle.fuelLevel}%
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    <Truck size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-bold">No vehicle assigned</p>
                  </div>
                )}
              </div>

            </div>

            {/* Right Column: Performance & History */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Performance Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-blue-500">
                    <TrendingUp size={18} />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{driver.totalDistance?.toLocaleString() || 0}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total KM</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-amber-500">
                    <Clock size={18} />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{driver.totalHours || 0}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hours Driven</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-emerald-500">
                    <Calendar size={18} />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{driver.completedTrips || 0}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed Trips</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-rose-500">
                    <AlertTriangle size={18} />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{driver.safetyIncidents || 0}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Incidents</p>
                </div>
              </div>

              {/* Driving History */}
              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <HistoryIcon /> Recent Trips
                  </h3>
                  <button className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase">View All</button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentTrips.map(trip => (
                    <div key={trip.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:text-blue-500 transition-colors shadow-sm">
                          <MapPin size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-black text-slate-900 dark:text-white text-sm">{trip.from}</span>
                            <span className="text-slate-300 dark:text-slate-600">→</span>
                            <span className="font-black text-slate-900 dark:text-white text-sm">{trip.to}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                            <span className="flex items-center gap-1"><Calendar size={12} /> {trip.date}</span>
                            <span className="flex items-center gap-1"><Clock size={12} /> {trip.duration}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block font-black text-slate-900 dark:text-white mb-1">{trip.distance}</span>
                        <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded text-[9px] font-black uppercase tracking-widest">
                          {trip.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" />
    <path d="M3 3v9h9" />
    <path d="M12 7v5l4 2" />
  </svg>
);

export default DriverProfileModal;
