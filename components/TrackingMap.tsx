
import React, { useEffect, useRef, useState } from 'react';
import { Vehicle, VehicleStatus, Geofence } from '../types';
import { 
  Truck, 
  Target, 
  X,
  Map as MapIcon,
  Route as RouteIcon,
  History,
  Coins,
  Gauge,
  Navigation,
  Activity,
  ChevronDown,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  Play,
  Pause,
  SkipForward,
  Calendar
} from 'lucide-react';
import { getVehicleHistory } from '../services/firebase';

interface TrackingMapProps {
  vehicles: Vehicle[];
  geofences?: Geofence[];
  selectedVehicle: Vehicle | null;
  onSelectVehicle: (v: Vehicle | null) => void;
}

interface ActivityLog {
  id: string;
  time: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'DANGER' | 'SUCCESS';
}

const TrackingMap: React.FC<TrackingMapProps> = ({ vehicles, geofences = [], selectedVehicle, onSelectVehicle }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const polylineRef = useRef<any>(null);
  const startPointMarkerRef = useRef<any>(null);
  const geofenceLayersRef = useRef<{ [key: string]: any }>({});
  const replayMarkerRef = useRef<any>(null);
  
  const [autoFollow, setAutoFollow] = useState(true);
  const [showHistoryPath, setShowHistoryPath] = useState(true);
  
  // Replay State
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayPath, setReplayPath] = useState<any[]>([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  
  // Activity Feed State
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const prevVehiclesRef = useRef<Vehicle[]>([]);
  const vehicleGeofenceStatusRef = useRef<{ [key: string]: string[] }>({}); // vehicleId -> [geofenceId]

  // Activity Log Logic
  useEffect(() => {
    const newLogs: ActivityLog[] = [];
    const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

    vehicles.forEach(v => {
      const prevV = prevVehiclesRef.current.find(p => p.id === v.id);
      
      // 1. Status Change
      if (prevV && prevV.status !== v.status) {
        if (v.status === VehicleStatus.IN_TRANSIT) {
          newLogs.push({ id: `st-${v.id}-${Date.now()}`, time: now, message: `รถ ${v.plate} เริ่มวิ่ง`, type: 'SUCCESS' });
        } else if (v.status === VehicleStatus.IDLE) {
          newLogs.push({ id: `st-${v.id}-${Date.now()}`, time: now, message: `รถ ${v.plate} จอดนิ่ง`, type: 'WARNING' });
        } else if (v.status === VehicleStatus.OFFLINE) {
          newLogs.push({ id: `st-${v.id}-${Date.now()}`, time: now, message: `รถ ${v.plate} สัญญาณหาย`, type: 'DANGER' });
        }
      }

      // 2. Speeding
      if (v.speed > 100 && (!prevV || prevV.speed <= 100)) {
        newLogs.push({ id: `spd-${v.id}-${Date.now()}`, time: now, message: `รถ ${v.plate} ขับเร็วเกินกำหนด (${v.speed} km/h)`, type: 'DANGER' });
      }

      // 3. Geofence Check
      if (geofences.length > 0) {
        const currentGeofences = geofences.filter(g => {
          if (g.shapeType === 'ADMIN_AREA') {
            // For Admin Areas, we would ideally check if the vehicle is within the province/district.
            // Since we lack polygon data, we'll skip this check to avoid false positives based on dummy lat/lng.
            // In a real app, this would use a backend GIS service or point-in-polygon check.
            return false;
          }

          const R = 6371e3; // metres
          const φ1 = v.currentLocation.lat * Math.PI/180;
          const φ2 = g.lat * Math.PI/180;
          const Δφ = (g.lat-v.currentLocation.lat) * Math.PI/180;
          const Δλ = (g.lng-v.currentLocation.lng) * Math.PI/180;

          const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const d = R * c;

          return d <= g.radius;
        }).map(g => g.id);

        const prevGeofences = vehicleGeofenceStatusRef.current[v.id] || [];
        
        // Entered
        currentGeofences.forEach(gId => {
          if (!prevGeofences.includes(gId)) {
            const g = geofences.find(gf => gf.id === gId);
            if (g) {
              const isAssigned = g.assignedVehicleIds?.includes(v.id);
              
              if (g.type === 'RESTRICTED' && !isAssigned) {
                 newLogs.push({ id: `geo-in-${v.id}-${gId}-${Date.now()}`, time: now, message: `⚠️ รถ ${v.plate} บุกรุกพื้นที่หวงห้าม ${g.name}`, type: 'DANGER' });
              } else if (g.type === 'RESTRICTED' && isAssigned) {
                 newLogs.push({ id: `geo-in-${v.id}-${gId}-${Date.now()}`, time: now, message: `รถ ${v.plate} เข้าพื้นที่ควบคุม (ได้รับอนุญาต) ${g.name}`, type: 'INFO' });
              } else {
                 newLogs.push({ id: `geo-in-${v.id}-${gId}-${Date.now()}`, time: now, message: `รถ ${v.plate} เข้าเขต ${g.name}`, type: 'INFO' });
              }
            }
          }
        });

        // Exited
        prevGeofences.forEach(gId => {
          if (!currentGeofences.includes(gId)) {
            const g = geofences.find(gf => gf.id === gId);
            if (g) {
              const isAssigned = g.assignedVehicleIds?.includes(v.id);
              
              if (g.type === 'SAFE' && isAssigned) {
                newLogs.push({ id: `geo-out-${v.id}-${gId}-${Date.now()}`, time: now, message: `⚠️ รถ ${v.plate} ออกนอกพื้นที่ปลอดภัย ${g.name}`, type: 'WARNING' });
              } else {
                newLogs.push({ id: `geo-out-${v.id}-${gId}-${Date.now()}`, time: now, message: `รถ ${v.plate} ออกจากเขต ${g.name}`, type: 'WARNING' });
              }
            }
          }
        });

        vehicleGeofenceStatusRef.current[v.id] = currentGeofences;
      }
    });

    if (newLogs.length > 0) {
      setActivityLogs(prev => [...newLogs, ...prev].slice(0, 50));
    }

    prevVehiclesRef.current = vehicles;
  }, [vehicles, geofences]);

  // Draw Geofences
  useEffect(() => {
    const L = (window as any).L;
    if (mapRef.current && L) {
      // Cleanup removed geofences
      Object.keys(geofenceLayersRef.current).forEach(id => {
        if (!geofences.find(g => g.id === id)) {
          geofenceLayersRef.current[id].remove();
          delete geofenceLayersRef.current[id];
        }
      });

      // Draw/Update geofences
      geofences.forEach(g => {
        if (g.shapeType === 'ADMIN_AREA') return; // Skip admin areas for visualization

        if (!geofenceLayersRef.current[g.id]) {
          const circle = L.circle([g.lat, g.lng], {
            color: g.type === 'SAFE' ? '#10b981' : '#f43f5e',
            fillColor: g.type === 'SAFE' ? '#10b981' : '#f43f5e',
            fillOpacity: 0.1,
            radius: g.radius,
            weight: 1
          }).addTo(mapRef.current);
          
          // Add tooltip
          circle.bindTooltip(g.name, { permanent: false, direction: 'center', className: 'geofence-label' });
          
          geofenceLayersRef.current[g.id] = circle;
        } else {
          geofenceLayersRef.current[g.id].setLatLng([g.lat, g.lng]);
          geofenceLayersRef.current[g.id].setRadius(g.radius);
          geofenceLayersRef.current[g.id].setStyle({
            color: g.type === 'SAFE' ? '#10b981' : '#f43f5e',
            fillColor: g.type === 'SAFE' ? '#10b981' : '#f43f5e'
          });
        }
      });
    }
  }, [geofences]);

  useEffect(() => {
    if (typeof window !== 'undefined' && mapContainerRef.current && !mapRef.current) {
      const initMap = () => {
        const L = (window as any).L;
        if (!L) {
          setTimeout(initMap, 100);
          return;
        }

        mapRef.current = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: false
        }).setView([13.7367, 100.5231], 6);
        
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          maxZoom: 19
        }).addTo(mapRef.current);

        L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);
      };

      initMap();
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersRef.current = {};
      }
    };
  }, []);

  useEffect(() => {
    const L = (window as any).L;
    if (mapRef.current && L) {
      // Cleanup removed vehicles
      Object.keys(markersRef.current).forEach(id => {
        if (!vehicles.find(v => v.id === id)) {
          markersRef.current[id].remove();
          delete markersRef.current[id];
        }
      });

      vehicles.forEach(v => {
        const coords: [number, number] = [v.currentLocation.lat, v.currentLocation.lng];
        const isSelected = selectedVehicle?.id === v.id;
        
        let markerColorClass = 'bg-slate-100 dark:bg-slate-800 text-slate-400';
        let ringColorClass = 'border-slate-300 dark:border-slate-700';
        let pulseColorClass = 'bg-slate-500/20';
        
        // Logic for clear status colors
        if (v.status === VehicleStatus.OFFLINE) {
          // ⚫ Signal Lost (Offline)
          markerColorClass = 'bg-slate-900 text-white';
          ringColorClass = 'border-slate-900 ring-slate-500/30';
          pulseColorClass = 'bg-slate-500/10';
        } else if (v.speed > 100) {
          // 🔴 Overspeed
          markerColorClass = 'bg-rose-600 text-white';
          ringColorClass = 'border-rose-600 ring-rose-500/30';
          pulseColorClass = 'bg-rose-500/30';
        } else if (v.status === VehicleStatus.IN_TRANSIT) {
          // 🟢 Normal Driving
          markerColorClass = 'bg-emerald-500 text-white';
          ringColorClass = 'border-emerald-500 ring-emerald-500/30';
          pulseColorClass = 'bg-emerald-500/30';
        } else {
          // 🟡 Long Stop / Idle / Maintenance
          markerColorClass = 'bg-amber-400 text-slate-900';
          ringColorClass = 'border-amber-400 ring-amber-500/30';
          pulseColorClass = 'bg-amber-500/30';
        }

        const iconHtml = `<div id="marker-${v.id}" class="vehicle-marker" style="transform: rotate(${v.heading}deg)">
              <div class="relative flex items-center justify-center">
                <div id="ping-${v.id}" class="absolute -inset-4 rounded-full animate-ping ${isSelected ? 'opacity-100' : 'opacity-0'} ${pulseColorClass}"></div>
                <div id="box-${v.id}" class="flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 shadow-2xl border-2 transition-all duration-300 ${
                  isSelected 
                    ? `w-12 h-12 ${ringColorClass} ring-4 z-20`
                    : `w-9 h-9 border-slate-300 dark:border-slate-700 z-10`
                }">
                  <div class="p-1.5 rounded-lg ${markerColorClass}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M10 17h4V5H2v12h3m15 0h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5"></path>
                      <circle cx="7.5" cy="17.5" r="2.5"></circle>
                      <circle cx="17.5" cy="17.5" r="2.5"></circle>
                    </svg>
                  </div>
                </div>
              </div>
            </div>`;

        const icon = L.divIcon({
          html: iconHtml,
          className: '',
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        if (!markersRef.current[v.id]) {
          markersRef.current[v.id] = L.marker(coords, { icon }).addTo(mapRef.current).on('click', () => {
            onSelectVehicle(v);
            setAutoFollow(true); // Auto-enable follow mode on click
          });
        } else {
          markersRef.current[v.id].setLatLng(coords);
          markersRef.current[v.id].setIcon(icon);
        }
      });

      if (autoFollow && selectedVehicle) {
        const currentV = vehicles.find(v => v.id === selectedVehicle.id);
        if (currentV) {
          // Quick Focus: flyTo with zoom level 16
          mapRef.current.flyTo([currentV.currentLocation.lat, currentV.currentLocation.lng], 16, {
            animate: true,
            duration: 1.2
          });
        }
      }
    }
  }, [vehicles, selectedVehicle?.id, autoFollow]);

  useEffect(() => {
    const L = (window as any).L;
    if (mapRef.current && L) {
      if (polylineRef.current) polylineRef.current.remove();
      if (startPointMarkerRef.current) startPointMarkerRef.current.remove();

      if (selectedVehicle && showHistoryPath) {
        const currentV = vehicles.find(v => v.id === selectedVehicle.id);
        if (currentV && currentV.routeHistory && currentV.routeHistory.length > 1) {
          const path = currentV.routeHistory.map(loc => [loc.lat, loc.lng]);
          
          polylineRef.current = L.polyline(path, {
            color: '#3b82f6',
            weight: 4,
            opacity: 0.6,
            lineJoin: 'round',
            dashArray: '5, 10'
          }).addTo(mapRef.current);

          const startPoint = currentV.routeHistory[0];
          startPointMarkerRef.current = L.marker([startPoint.lat, startPoint.lng], {
            icon: L.divIcon({
              html: '<div class="w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-md"></div>',
              className: '',
              iconSize: [12, 12],
              iconAnchor: [6, 6]
            })
          }).addTo(mapRef.current);
        }
      }
    }
  }, [selectedVehicle?.id, vehicles, showHistoryPath]);

  // Replay Animation Loop
  useEffect(() => {
    let interval: any;
    if (isReplaying && isPlaying && replayPath.length > 0) {
      interval = setInterval(() => {
        setReplayIndex(prev => {
          if (prev >= replayPath.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / replaySpeed);
    }
    return () => clearInterval(interval);
  }, [isReplaying, isPlaying, replayPath, replaySpeed]);

  // Update Replay Marker
  useEffect(() => {
    const L = (window as any).L;
    if (isReplaying && mapRef.current && L && replayPath[replayIndex]) {
      const point = replayPath[replayIndex];
      
      if (!replayMarkerRef.current) {
        const iconHtml = `<div class="w-8 h-8 bg-indigo-600 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3m15 0h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5"></path><circle cx="7.5" cy="17.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle></svg>
        </div>`;
        
        replayMarkerRef.current = L.marker([point.lat, point.lng], {
          icon: L.divIcon({ html: iconHtml, className: '', iconSize: [32, 32], iconAnchor: [16, 16] }),
          zIndexOffset: 1000
        }).addTo(mapRef.current);
      } else {
        replayMarkerRef.current.setLatLng([point.lat, point.lng]);
      }

      if (autoFollow) {
        mapRef.current.panTo([point.lat, point.lng], { animate: true, duration: 0.5 });
      }
    } else if (!isReplaying && replayMarkerRef.current) {
      replayMarkerRef.current.remove();
      replayMarkerRef.current = null;
    }
  }, [isReplaying, replayIndex, replayPath, autoFollow]);

  const handleStartReplay = async () => {
    if (!selectedVehicle) return;
    // Mock date range for now
    const history = await getVehicleHistory(selectedVehicle.id, new Date(), new Date());
    if (history.length > 0) {
      setReplayPath(history);
      setReplayIndex(0);
      setIsReplaying(true);
      setIsPlaying(true);
      setAutoFollow(true);
    } else {
      alert("ยังไม่มีประวัติสำหรับยานพาหนะนี้ รอให้การจำลองสร้างข้อมูลสักครู่");
    }
  };

  const calculateFuelCost = (v: Vehicle) => {
    if (!v.mileage || !v.fuelConsumptionRate) return 0;
    const price = v.currentFuelPrice || 35;
    return (v.mileage / v.fuelConsumptionRate) * price;
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 relative min-h-0">
      {/* Map Engine */}
      <div className="flex-1 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative z-10 bg-slate-950 min-h-[400px]">
        <div ref={mapContainerRef} className="w-full h-full" />
        
        {/* Floating Controls */}
        <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-3">
          <button 
            onClick={() => setAutoFollow(!autoFollow)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase shadow-2xl border transition-all ${
              autoFollow ? 'bg-blue-600 text-white border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
            }`}
          >
            <Target size={14} className={autoFollow ? 'animate-pulse' : ''} /> {autoFollow ? 'ติดตามอัตโนมัติ' : 'เลื่อนเอง'}
          </button>
          
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-3 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col gap-3 w-64">
             <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span className="text-[9px] font-black uppercase text-slate-500 dark:text-slate-400">ฟีดกิจกรรม</span>
                </div>
                <span className="text-[8px] font-bold text-slate-400">{activityLogs.length} เหตุการณ์</span>
             </div>
             
             <div className="flex flex-col gap-2 max-h-60 overflow-y-auto custom-scrollbar">
                {activityLogs.length === 0 ? (
                  <div className="text-center py-4 text-[9px] text-slate-400 italic">กำลังรอกิจกรรม...</div>
                ) : (
                  activityLogs.map(log => (
                    <div key={log.id} className="flex gap-2 p-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                       <span className="text-[9px] font-mono text-slate-400 shrink-0">{log.time}</span>
                       <div className="flex-1">
                          <p className={`text-[10px] font-bold ${
                            log.type === 'DANGER' ? 'text-rose-600' :
                            log.type === 'WARNING' ? 'text-amber-500' :
                            log.type === 'SUCCESS' ? 'text-emerald-500' :
                            'text-slate-600 dark:text-slate-300'
                          }`}>
                            {log.message}
                          </p>
                       </div>
                    </div>
                  ))
                )}
             </div>
             
             {/* Legend */}
             <div className="pt-3 mt-1 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[8px] font-bold text-slate-500">วิ่งปกติ</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <span className="text-[8px] font-bold text-slate-500">จอด/ว่าง</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-rose-600"></div>
                  <span className="text-[8px] font-bold text-slate-500">ความเร็วเกิน</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-slate-900 dark:bg-slate-400"></div>
                  <span className="text-[8px] font-bold text-slate-500">สัญญาณหาย</span>
                </div>
             </div>
          </div>
        </div>

        {/* Replay Controls Overlay */}
        {isReplaying && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[2000] bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4 w-[90%] max-w-md animate-in slide-in-from-bottom-10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                  <History size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-widest">เล่นย้อนหลังเส้นทาง</h4>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {replayPath[replayIndex]?.timestamp ? new Date(replayPath[replayIndex].timestamp).toLocaleTimeString() : '--:--'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => { setIsReplaying(false); setReplayPath([]); setIsPlaying(false); }} 
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-all"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="relative h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
               <div 
                 className="absolute top-0 left-0 h-full bg-indigo-600 transition-all duration-300 ease-linear"
                 style={{ width: `${(replayIndex / (replayPath.length - 1)) * 100}%` }}
               />
               <input 
                  type="range" 
                  min="0" 
                  max={replayPath.length - 1} 
                  value={replayIndex} 
                  onChange={(e) => { setReplayIndex(parseInt(e.target.value)); setIsPlaying(false); }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
            </div>
            
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/30"
                >
                  {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                </button>
                <button 
                  onClick={() => setReplaySpeed(s => s === 1 ? 2 : s === 2 ? 5 : 1)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-[10px] font-black uppercase text-slate-500 w-20 text-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                >
                  {replaySpeed}x ความเร็ว
                </button>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {Math.round((replayIndex / (replayPath.length - 1)) * 100)}% เสร็จสิ้น
              </span>
            </div>
          </div>
        )}
      </div>
      
      {/* Detail Terminal */}
      <div className={`w-full lg:w-[420px] shrink-0 flex flex-col z-20 transition-all duration-500 ease-out ${
        selectedVehicle ? 'translate-y-0 opacity-100' : 'translate-y-20 lg:translate-y-0 lg:opacity-50 opacity-0 pointer-events-none'
      } fixed lg:static bottom-20 left-0 right-0 max-h-[70vh] lg:max-h-full`}>
        
        <div className="bg-white dark:bg-slate-900 rounded-t-[3rem] lg:rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.1)] lg:shadow-xl p-6 lg:p-8 flex flex-col h-full overflow-hidden relative">
          
          {!selectedVehicle ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
               <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6">
                  <Navigation size={40} />
               </div>
               <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">เลือกยานพาหนะ</h3>
               <p className="text-xs font-bold text-slate-500 mt-2">คลิกที่เครื่องหมายเพื่อดูรายละเอียดภารกิจ</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-blue-500/30">
                    <Truck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-black text-2xl text-slate-900 dark:text-white tracking-tight">{selectedVehicle.plate}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedVehicle.status}</p>
                    </div>
                  </div>
                </div>
                <button onClick={() => onSelectVehicle(null)} className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-full hover:bg-rose-500 hover:text-white transition-all">
                  <X size={20} />
                </button>
              </div>

              {/* Status HUD */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <Gauge size={16} className="text-blue-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase">ความเร็ว</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black dark:text-white">{selectedVehicle.speed}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase">km/h</span>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <RouteIcon size={16} className="text-emerald-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase">ระยะทาง</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black dark:text-white">{selectedVehicle.mileage?.toFixed(1) || '0.0'}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase">km</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">ข้อมูลดิบสด</h4>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleStartReplay}
                        className="text-[9px] font-black uppercase px-3 py-1 rounded-lg transition-all bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40"
                      >
                        เล่นประวัติย้อนหลัง
                      </button>
                      <button 
                        onClick={() => setShowHistoryPath(!showHistoryPath)}
                        className={`text-[9px] font-black uppercase px-3 py-1 rounded-lg transition-all ${showHistoryPath ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                      >
                        {showHistoryPath ? 'ซ่อนเส้นทาง' : 'แสดงเส้นทาง'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900 rounded-[2rem] p-6 text-emerald-400 font-mono text-[10px] space-y-2 border border-slate-800">
                     <div className="flex justify-between border-b border-emerald-500/10 pb-1">
                        <span>ละติจูด</span>
                        <span>{selectedVehicle.currentLocation.lat.toFixed(6)}</span>
                     </div>
                     <div className="flex justify-between border-b border-emerald-500/10 pb-1">
                        <span>ลองจิจูด</span>
                        <span>{selectedVehicle.currentLocation.lng.toFixed(6)}</span>
                     </div>
                     <div className="flex justify-between border-b border-emerald-500/10 pb-1">
                        <span>น้ำมันคงเหลือ</span>
                        <span>{selectedVehicle.fuelLevel.toFixed(1)}%</span>
                     </div>
                     <div className="flex justify-between">
                        <span>ต้นทุนสะสม</span>
                        <span>฿{calculateFuelCost(selectedVehicle).toLocaleString()}</span>
                     </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">จุดแวะล่าสุด</h4>
                  <div className="space-y-3">
                    {selectedVehicle.routeHistory?.slice(-3).reverse().map((log, i) => (
                      <div key={i} className="flex items-center gap-4 bg-white dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                         <div className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                            <Activity size={14} />
                         </div>
                         <div>
                            <p className="text-[10px] font-black dark:text-white uppercase">{log.name}</p>
                            <p className="text-[9px] font-bold text-slate-400">ยานพาหนะทำงานปกติ</p>
                         </div>
                         <ArrowUpRight size={14} className="ml-auto text-slate-300" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingMap;
