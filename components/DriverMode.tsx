
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Smartphone, Play, Square, Truck, CheckCircle, Clock, MapPin, X, ClipboardList, Navigation, ArrowUpRight } from 'lucide-react';
import { Vehicle, VehicleStatus, DeliveryTask, TaskStatus } from '../types';

interface DriverModeProps {
  // Update onLocationUpdate to accept 5 parameters including vehicleId and allow Promise return type
  onLocationUpdate: (vehicleId: string, lat: number, lng: number, speed: number, heading: number) => void | Promise<void>;
  activeVehicle: Vehicle | null;
  vehicles: Vehicle[];
  onSelectVehicle: (vehicleId: string) => void;
  tasks: DeliveryTask[];
  onUpdateTaskStatus: (taskId: string, status: TaskStatus, notes?: string) => Promise<void>;
  isAdmin?: boolean;
}

const DriverMode: React.FC<DriverModeProps> = ({ 
  onLocationUpdate, 
  activeVehicle, 
  vehicles, 
  onSelectVehicle,
  tasks,
  onUpdateTaskStatus,
  isAdmin
}) => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentCoords, setCurrentCoords] = useState<{lat: number, lng: number} | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>('--:--');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<DeliveryTask | null>(null);
  
  const watchId = useRef<number | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const nextTask = useMemo(() => {
    return tasks.find(t => t.status === TaskStatus.IN_PROGRESS) || 
           tasks.find(t => t.status === TaskStatus.PENDING);
  }, [tasks]);

  // Initialize Mini Map
  useEffect(() => {
    if (!mapContainerRef.current || !nextTask) return;
    
    const L = (window as any).L;
    if (!L) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
         zoomControl: false,
         attributionControl: false,
         dragging: false,
         touchZoom: false,
         scrollWheelZoom: false,
         doubleClickZoom: false,
         boxZoom: false,
         keyboard: false
      }).setView([nextTask.location.lat, nextTask.location.lng], 15);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current);
    } else {
      mapRef.current.setView([nextTask.location.lat, nextTask.location.lng], 15);
    }

    // Add/Update Marker
    if (markerRef.current) {
      markerRef.current.setLatLng([nextTask.location.lat, nextTask.location.lng]);
    } else {
      const iconHtml = `<div class="w-8 h-8 bg-blue-600 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-white">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
      </div>`;
      
      markerRef.current = L.marker([nextTask.location.lat, nextTask.location.lng], {
        icon: L.divIcon({ html: iconHtml, className: '', iconSize: [32, 32], iconAnchor: [16, 16] })
      }).addTo(mapRef.current);
    }
    
    // Invalidate size to ensure correct rendering
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);

  }, [nextTask]);

  // Cleanup Map
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const startTracking = useCallback(() => {
    setIsTracking(true);
    if (watchId.current === null) {
      watchId.current = navigator.geolocation.watchPosition(
        (p) => {
          const { latitude, longitude, speed, heading } = p.coords;
          setCurrentCoords({ lat: latitude, lng: longitude });
          setLastSyncTime(new Date().toLocaleTimeString('th-TH'));
          // Fixed: Calling onLocationUpdate with all 5 required arguments
          onLocationUpdate(activeVehicle!.id, latitude, longitude, (speed || 0) * 3.6, heading || 0);
        },
        () => {},
        { enableHighAccuracy: true }
      );
    }
  }, [activeVehicle, onLocationUpdate]);

  const stopTracking = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setIsTracking(false);
  }, []);

  const openGoogleMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  return (
    <div className="max-w-md mx-auto h-full flex flex-col gap-6 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 flex flex-col items-center text-center">
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 transition-all ${isTracking ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
          <Smartphone size={40} />
        </div>
        
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Driver Tracker</h2>
        
        {isAdmin ? (
          <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 mb-8">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Select Vehicle (Admin)</p>
            <select 
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              value={activeVehicle?.id || ''}
              onChange={(e) => onSelectVehicle(e.target.value)}
            >
              <option value="" disabled>-- เลือกรถ --</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.plate} ({v.driverName || 'No driver'})</option>
              ))}
            </select>
          </div>
        ) : activeVehicle ? (
          <div className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 mb-8">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vehicle Selected</p>
            <p className="font-black text-slate-900 dark:text-white text-lg">{activeVehicle.plate}</p>
          </div>
        ) : (
          <div className="w-full bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 rounded-3xl p-5 mb-8">
            <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">No Vehicle Assigned</p>
            <p className="font-bold text-rose-600 dark:text-rose-400 text-sm">คุณยังไม่มีรถที่ได้รับมอบหมาย กรุณาติดต่อ Admin</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 w-full mb-8">
           <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <MapPin size={16} className="mx-auto mb-1 text-blue-500" />
              <p className="text-[8px] font-black uppercase text-slate-400">Sync</p>
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{lastSyncTime}</p>
           </div>
           <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <ClipboardList size={16} className="mx-auto mb-1 text-amber-500" />
              <p className="text-[8px] font-black uppercase text-slate-400">Tasks</p>
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{tasks.filter(t => t.status !== TaskStatus.COMPLETED).length} งาน</p>
           </div>
        </div>

        {nextTask && (
          <div className="w-full h-48 rounded-3xl overflow-hidden mb-8 relative border border-slate-200 dark:border-slate-700 shadow-inner group cursor-pointer" onClick={() => openGoogleMaps(nextTask.location.lat, nextTask.location.lng)}>
             <div ref={mapContainerRef} className="w-full h-full z-0 pointer-events-none" />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent pointer-events-none" />
             <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg z-[10] flex items-center gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                  <Navigation size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Next Stop</p>
                  <p className="text-xs font-black text-slate-900 dark:text-white truncate">{nextTask.location.name}</p>
                </div>
             </div>
             <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur p-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm z-[10] opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight size={16} className="text-slate-500" />
             </div>
          </div>
        )}

        {!isTracking ? (
          <button 
            onClick={startTracking} 
            disabled={!activeVehicle}
            className={`w-full font-black py-5 rounded-[2rem] flex items-center justify-center gap-3 transition-all ${
              !activeVehicle ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Play size={24} fill="currentColor" /> เริ่มวิ่งงาน
          </button>
        ) : (
          <button onClick={stopTracking} className="w-full bg-rose-500 text-white font-black py-5 rounded-[2rem] flex items-center justify-center gap-3">
            <Square size={24} fill="currentColor" /> จบงาน / พักเครื่อง
          </button>
        )}
      </div>

      {/* Tasks Section */}
      <div className="flex-1 space-y-4">
        <h3 className="font-black text-sm uppercase tracking-widest text-slate-400 flex items-center gap-2">
           <ClipboardList size={16} /> รายการส่งสินค้า
        </h3>
        <div className="space-y-3">
           {tasks.map(task => (
             <div 
               key={task.id} 
               onClick={() => { setSelectedTask(task); setIsTaskModalOpen(true); }}
               className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between active:scale-95 transition-all cursor-pointer"
             >
                <div className="flex items-center gap-4">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                     task.status === TaskStatus.COMPLETED ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                   }`}>
                      {task.status === TaskStatus.COMPLETED ? <CheckCircle size={20} /> : <Clock size={20} />}
                   </div>
                   <div>
                      <h4 className="font-black text-sm text-slate-900 dark:text-white">{task.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400">{task.location.name}</p>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-lg ${
                     task.status === TaskStatus.COMPLETED ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>{task.status}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      openGoogleMaps(task.location.lat, task.location.lng);
                    }}
                    className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40"
                  >
                    <Navigation size={14} />
                  </button>
                </div>
             </div>
           ))}
           {tasks.length === 0 && <div className="text-center py-10 text-slate-400 italic text-xs">ไม่มีงานที่ได้รับมอบหมาย</div>}
        </div>
      </div>

      {/* Task Modal */}
      {isTaskModalOpen && selectedTask && (
        <div className="fixed inset-0 z-[3000] bg-slate-950/90 backdrop-blur-xl flex items-end justify-center p-0">
           <div className="bg-white dark:bg-slate-900 w-full rounded-t-[3rem] p-8 space-y-6">
              <div className="flex justify-between items-center">
                 <h3 className="text-2xl font-black text-slate-900 dark:text-white">{selectedTask.title}</h3>
                 <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-500"><X /></button>
              </div>
              
              <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                   <div className="flex items-center gap-3">
                      <MapPin className="text-blue-500" />
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase">จุดส่งของ</p>
                         <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedTask.location.name}</p>
                      </div>
                   </div>
                   <button 
                      onClick={() => openGoogleMaps(selectedTask.location.lat, selectedTask.location.lng)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/30"
                   >
                      <Navigation size={14} /> Navigate
                   </button>
                 </div>

                 {selectedTask.checkInTime && (
                   <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                      <Clock className="text-emerald-500" />
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase">Check-in</p>
                         <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedTask.checkInTime}</p>
                      </div>
                   </div>
                 )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-6">
                 {selectedTask.status === TaskStatus.PENDING && (
                   <button 
                     onClick={() => onUpdateTaskStatus(selectedTask.id, TaskStatus.IN_PROGRESS).then(() => setIsTaskModalOpen(false))}
                     className="col-span-2 py-5 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/20"
                   >
                     เริ่มงาน
                   </button>
                 )}
                 {selectedTask.status === TaskStatus.IN_PROGRESS && (
                   <button 
                     onClick={() => onUpdateTaskStatus(selectedTask.id, TaskStatus.ARRIVED).then(() => setIsTaskModalOpen(false))}
                     className="col-span-2 py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-500/20"
                   >
                     รายงาน: ถึงจุดหมายแล้ว
                   </button>
                 )}
                 {selectedTask.status === TaskStatus.ARRIVED && (
                   <button 
                     onClick={() => onUpdateTaskStatus(selectedTask.id, TaskStatus.COMPLETED).then(() => setIsTaskModalOpen(false))}
                     className="col-span-2 py-5 bg-slate-900 dark:bg-slate-700 text-white font-black rounded-2xl shadow-xl"
                   >
                     รายงาน: ส่งของเสร็จสิ้น
                   </button>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DriverMode;
