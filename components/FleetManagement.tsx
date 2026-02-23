
import React, { useState, useMemo } from 'react';
import { Vehicle, VehicleStatus, Driver, User, UserRole } from '../types';
import { clearVehicleHistory, updateVehicleInDB, addVehicleToDB, deleteVehicleFromDB } from '../services/firebase';
import { 
  Truck, 
  Power, 
  MapPin, 
  Search, 
  Plus, 
  Filter, 
  X, 
  Wrench, 
  User as UserIcon, 
  Calendar, 
  Weight,
  ChevronDown,
  Trash2,
  Phone,
  UserCircle,
  Pencil,
  Link as LinkIcon,
  Key,
  AlertTriangle,
  History,
  Clock,
  RefreshCcw,
  Route as RouteIcon,
  Coins,
  Star,
  Shield,
  Smartphone
} from 'lucide-react';

import DriverProfileModal from './DriverProfileModal';

interface FleetManagementProps {
  vehicles: Vehicle[];
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
  drivers: Driver[];
  onAddDriver: (driver: Driver) => void;
  onUpdateDriver: (driver: Driver) => void;
  onDeleteDriver: (id: string) => void;
  users: User[]; 
}

const FleetManagement: React.FC<FleetManagementProps> = ({ 
  vehicles, 
  onUpdateVehicle, 
  onDeleteVehicle, 
  drivers, 
  onAddDriver, 
  onUpdateDriver,
  onDeleteDriver,
  users 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'VEHICLES' | 'DRIVERS'>('VEHICLES');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | VehicleStatus>('ALL');
  const [sortBy, setSortBy] = useState<'STATUS' | 'PLATE'>('STATUS');
  
  // Modal States
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [vehicleToClear, setVehicleToClear] = useState<string | null>(null);
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null);
  
  // Forms
  const [vehicleForm, setVehicleForm] = useState({
    plate: '',
    type: '6-Wheel Truck',
    driverName: '',
    loadCapacity: '5 Tons',
    fuelConsumptionRate: 8,
    currentFuelPrice: 35
  });

  const [driverForm, setDriverForm] = useState({
    name: '',
    phone: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    score: 100,
    userId: ''
  });

  // Filtering
  const filteredVehicles = useMemo(() => {
    const filtered = vehicles.filter(v => {
      const matchesSearch = (v.plate || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (v.driverName || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'STATUS') {
        const statusPriority = {
          [VehicleStatus.IN_TRANSIT]: 0,
          [VehicleStatus.IDLE]: 1,
          [VehicleStatus.MAINTENANCE]: 2,
          [VehicleStatus.OFFLINE]: 3
        };
        return (statusPriority[a.status] || 99) - (statusPriority[b.status] || 99);
      } else {
        return a.plate.localeCompare(b.plate);
      }
    });
  }, [vehicles, searchQuery, statusFilter, sortBy]);

  const filteredDrivers = useMemo(() => {
    return drivers.filter(d => 
      (d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.phone || '').includes(searchQuery)
    );
  }, [drivers, searchQuery]);

  // Vehicle Logic
  const handleClearHistoryClick = (id: string) => {
    setVehicleToClear(id);
    setIsConfirmModalOpen(true);
  };

  const confirmClearHistory = async () => {
    if (vehicleToClear) {
      await clearVehicleHistory(vehicleToClear);
      setIsConfirmModalOpen(false);
      setVehicleToClear(null);
    }
  };

  const handleVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVehicleId) {
      const existing = vehicles.find(v => v.id === editingVehicleId);
      if (existing) {
        await onUpdateVehicle({
          ...existing,
          plate: vehicleForm.plate,
          type: vehicleForm.type,
          driverName: vehicleForm.driverName,
          loadCapacity: vehicleForm.loadCapacity,
          fuelConsumptionRate: vehicleForm.fuelConsumptionRate,
          currentFuelPrice: vehicleForm.currentFuelPrice
        });
      }
    } else {
      const id = `V-${Math.floor(100 + Math.random() * 900)}`;
      await addVehicleToDB({
        id,
        plate: vehicleForm.plate,
        type: vehicleForm.type,
        status: VehicleStatus.IDLE,
        driverName: vehicleForm.driverName,
        currentLocation: { lat: 13.7563, lng: 100.5018, name: 'ศูนย์กระจายสินค้ากลาง' },
        destination: { lat: 13.7563, lng: 100.5018, name: 'ศูนย์กระจายสินค้ากลาง' },
        fuelLevel: 100,
        speed: 0,
        heading: 0,
        lastUpdate: 'เพิ่งลงทะเบียน',
        routeHistory: [],
        loadCapacity: vehicleForm.loadCapacity,
        mileage: 0,
        fuelConsumptionRate: vehicleForm.fuelConsumptionRate,
        currentFuelPrice: vehicleForm.currentFuelPrice
      });
    }
    setIsVehicleModalOpen(false);
  };

  const openAddVehicleModal = () => {
    setEditingVehicleId(null);
    setVehicleForm({
      plate: '',
      type: '6-Wheel Truck',
      driverName: '',
      loadCapacity: '5 Tons',
      fuelConsumptionRate: 8,
      currentFuelPrice: 35
    });
    setIsVehicleModalOpen(true);
  };

  const openEditVehicleModal = (v: Vehicle) => {
    setEditingVehicleId(v.id);
    setVehicleForm({
      plate: v.plate,
      type: v.type,
      driverName: v.driverName,
      loadCapacity: v.loadCapacity || '5 Tons',
      fuelConsumptionRate: v.fuelConsumptionRate || 8,
      currentFuelPrice: v.currentFuelPrice || 35
    });
    setIsVehicleModalOpen(true);
  };

  // Driver Logic
  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDriverId) {
      const existing = drivers.find(d => d.id === editingDriverId);
      if (existing) {
        onUpdateDriver({
          ...existing,
          name: driverForm.name,
          phone: driverForm.phone,
          status: driverForm.status,
          score: driverForm.score,
          userId: driverForm.userId || null
        });
      }
    } else {
      const id = `D-${Math.floor(1000 + Math.random() * 9000)}`;
      onAddDriver({
        id,
        name: driverForm.name,
        phone: driverForm.phone,
        status: driverForm.status,
        score: driverForm.score,
        assignedVehicleId: null,
        userId: driverForm.userId || null
      });
    }
    setIsDriverModalOpen(false);
  };

  const openAddDriverModal = () => {
    setEditingDriverId(null);
    setDriverForm({
      name: '',
      phone: '',
      status: 'ACTIVE',
      score: 100,
      userId: ''
    });
    setIsDriverModalOpen(true);
  };

  const openEditDriverModal = (d: Driver) => {
    setEditingDriverId(d.id);
    setDriverForm({
      name: d.name,
      phone: d.phone,
      status: d.status,
      score: d.score || 100,
      userId: d.userId || ''
    });
    setIsDriverModalOpen(true);
  };

  const calculateCost = (v: Vehicle) => {
    if (!v.mileage || !v.fuelConsumptionRate) return 0;
    return (v.mileage / v.fuelConsumptionRate) * (v.currentFuelPrice || 35);
  };

  // Filter users that have ROLE = DRIVER
  const driverUsers = users.filter(u => u.role === UserRole.DRIVER);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-white dark:bg-slate-900 p-4 lg:p-5 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex gap-2">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit">
            <button onClick={() => setActiveSubTab('VEHICLES')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${activeSubTab === 'VEHICLES' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}>
              ยานพาหนะ ({vehicles.length})
            </button>
            <button onClick={() => setActiveSubTab('DRIVERS')} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${activeSubTab === 'DRIVERS' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}>
              คนขับรถ ({drivers.length})
            </button>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder={activeSubTab === 'VEHICLES' ? "ค้นหาทะเบียน, คนขับ..." : "ค้นหาชื่อ, เบอร์โทร..."}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-xs font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {activeSubTab === 'VEHICLES' && (
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
              <button 
                onClick={() => setSortBy('STATUS')}
                className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${sortBy === 'STATUS' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}
              >
                สถานะ
              </button>
              <button 
                onClick={() => setSortBy('PLATE')}
                className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${sortBy === 'PLATE' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500'}`}
              >
                ทะเบียน
              </button>
            </div>
          )}

          <button 
            onClick={activeSubTab === 'VEHICLES' ? openAddVehicleModal : openAddDriverModal}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider shadow-lg shadow-blue-900/10 hover:bg-blue-700 transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus size={16} />
            {activeSubTab === 'VEHICLES' ? 'เพิ่มรถ' : 'เพิ่มคนขับ'}
          </button>
        </div>
      </div>

      {activeSubTab === 'VEHICLES' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredVehicles.map(v => (
            <div key={v.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col hover:shadow-xl transition-all group relative">
              <div className="p-6 lg:p-8 flex-1">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${v.status === VehicleStatus.IN_TRANSIT ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                      <Truck size={28} />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white text-lg">{v.plate}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{v.type}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleClearHistoryClick(v.id)} className="p-1.5 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="เริ่มทริปใหม่">
                        <RefreshCcw size={16} />
                      </button>
                      <button onClick={() => openEditVehicleModal(v)} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => onDeleteVehicle(v.id)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      v.status === VehicleStatus.IN_TRANSIT ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {v.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="bg-blue-50 dark:bg-blue-900/10 p-3 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                      <div className="flex items-center gap-1.5 mb-1">
                         <RouteIcon size={12} className="text-blue-500" />
                         <p className="text-[8px] font-black text-blue-400 uppercase">ระยะทางทริป</p>
                      </div>
                      <p className="text-sm font-black text-blue-700 dark:text-blue-300">{v.mileage?.toFixed(1) || '0.0'} km</p>
                   </div>
                   <div className="bg-amber-50 dark:bg-amber-900/10 p-3 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                      <div className="flex items-center gap-1.5 mb-1">
                         <Coins size={12} className="text-amber-500" />
                         <p className="text-[8px] font-black text-amber-400 uppercase">ต้นทุนโดยประมาณ</p>
                      </div>
                      <p className="text-sm font-black text-amber-700 dark:text-amber-300">฿{calculateCost(v).toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                   </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                     <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">อัตราสิ้นเปลือง</span>
                     <span className="font-black text-slate-700 dark:text-slate-300">{v.fuelConsumptionRate || 8} km/L</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                     <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">คนขับ</span>
                     <span className="font-black text-slate-700 dark:text-slate-300">{v.driverName}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4">
                <button onClick={() => onUpdateVehicle({...v, status: v.status === VehicleStatus.IDLE ? VehicleStatus.IN_TRANSIT : VehicleStatus.IDLE})} className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[11px] uppercase tracking-wider transition-all ${v.status === VehicleStatus.IDLE ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/20' : 'bg-white dark:bg-slate-900 border border-slate-200 text-slate-700 dark:text-slate-300'}`}>
                  <Power size={16} /> {v.status === VehicleStatus.IDLE ? 'เริ่มทริป' : 'หยุดพัก'}
                </button>
                <button className="flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[11px] uppercase bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <Wrench size={16} /> บำรุงรักษา
                </button>
              </div>
            </div>
          ))}
          {filteredVehicles.length === 0 && (
            <div className="col-span-full py-20 text-center text-slate-400 italic">ไม่พบยานพาหนะ</div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
           {filteredDrivers.map(d => (
             <div key={d.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm p-6 lg:p-8 flex flex-col hover:shadow-xl transition-all group relative">
                <div className="absolute top-6 right-6 flex items-center gap-1 z-10">
                  <button onClick={() => setViewingDriver(d)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm" title="ดูโปรไฟล์">
                    <UserIcon size={18} />
                  </button>
                  <button onClick={() => openEditDriverModal(d)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                    <Pencil size={18} />
                  </button>
                  <button onClick={() => onDeleteDriver(d.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg ${d.status === 'ACTIVE' ? 'bg-indigo-500 shadow-indigo-200 dark:shadow-indigo-900/30' : 'bg-slate-400'}`}>
                    <UserCircle size={32} />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white text-lg">{d.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                        d.status === 'ACTIVE' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}>
                        {d.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 space-y-3 mb-4">
                   <div className="flex items-center gap-3">
                      <Phone size={16} className="text-slate-400" />
                      <div>
                         <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">เบอร์โทรศัพท์</p>
                         <a href={`tel:${d.phone}`} className="text-xs font-bold dark:text-slate-200 hover:text-blue-500 transition-colors block">{d.phone}</a>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <Smartphone size={16} className={d.userId ? "text-blue-500" : "text-slate-300"} />
                      <div>
                         <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">บัญชีระบบ</p>
                         <p className="text-xs font-bold dark:text-slate-200">
                           {d.userId ? (users.find(u => u.id === d.userId)?.username || 'เชื่อมโยงแล้ว') : 'ไม่ได้เชื่อมโยง'}
                         </p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <Star size={16} className="text-amber-400" />
                      <div>
                         <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">คะแนนความปลอดภัย</p>
                         <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1.5 w-24">
                            <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${d.score || 100}%` }}></div>
                         </div>
                      </div>
                   </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                   <span className="text-[9px] font-black text-slate-400 uppercase">มอบหมายให้</span>
                   {(() => {
                     const assignedVehicle = vehicles.find(v => v.driverName === d.name);
                     return (
                       <span className={`text-xs font-bold ${assignedVehicle ? 'text-blue-600 dark:text-blue-400 flex items-center gap-1.5' : 'text-slate-400'}`}>
                          {assignedVehicle ? (
                            <>
                              <Truck size={14} />
                              {assignedVehicle.plate}
                            </>
                          ) : 'ยังไม่มอบหมาย'}
                       </span>
                     );
                   })()}
                </div>
             </div>
           ))}
           {filteredDrivers.length === 0 && (
             <div className="col-span-full py-20 text-center text-slate-400 italic">ไม่พบข้อมูลคนขับ</div>
           )}
        </div>
      )}

      {/* Vehicle Modal */}
      {isVehicleModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/10 dark:border-slate-800">
            <form onSubmit={handleVehicleSubmit} className="p-8 lg:p-12 space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-black uppercase tracking-tight">{editingVehicleId ? 'แก้ไขข้อมูลรถ' : 'เพิ่มรถใหม่'}</h3>
                <button type="button" onClick={() => setIsVehicleModalOpen(false)}><X /></button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ทะเบียนรถ</label>
                  <input required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={vehicleForm.plate} onChange={e => setVehicleForm({...vehicleForm, plate: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ประเภทรถ</label>
                   <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold appearance-none cursor-pointer" value={vehicleForm.type} onChange={e => setVehicleForm({...vehicleForm, type: e.target.value})}>
                     <option>4-Wheel Pickup</option>
                     <option>6-Wheel Truck</option>
                     <option>10-Wheel Truck</option>
                     <option>Trailer</option>
                   </select>
                </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">คนขับประจำรถ</label>
                 <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold appearance-none cursor-pointer" value={vehicleForm.driverName} onChange={e => setVehicleForm({...vehicleForm, driverName: e.target.value})}>
                    <option value="">-- เลือกคนขับ --</option>
                    {drivers.map(d => (
                       <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                 </select>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1.5"><RouteIcon size={12}/> อัตรากินน้ำมัน (กม./ลิตร)</label>
                    <input type="number" step="0.1" required className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl outline-none font-black text-center" value={vehicleForm.fuelConsumptionRate} onChange={e => setVehicleForm({...vehicleForm, fuelConsumptionRate: parseFloat(e.target.value)})} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-1.5"><Coins size={12}/> ราคาน้ำมัน (บาท/ลิตร)</label>
                    <input type="number" step="0.1" required className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl outline-none font-black text-center" value={vehicleForm.currentFuelPrice} onChange={e => setVehicleForm({...vehicleForm, currentFuelPrice: parseFloat(e.target.value)})} />
                 </div>
              </div>

              <button type="submit" className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-blue-900/20">บันทึกข้อมูล</button>
            </form>
          </div>
        </div>
      )}

      {/* Driver Modal */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/10 dark:border-slate-800">
            <form onSubmit={handleDriverSubmit} className="p-8 lg:p-12 space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-black uppercase tracking-tight">{editingDriverId ? 'แก้ไขข้อมูลคนขับ' : 'เพิ่มคนขับใหม่'}</h3>
                <button type="button" onClick={() => setIsDriverModalOpen(false)}><X /></button>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ชื่อ-นามสกุล</label>
                <input required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={driverForm.name} onChange={e => setDriverForm({...driverForm, name: e.target.value})} placeholder="เช่น สมชาย ใจดี" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">เบอร์โทรศัพท์</label>
                    <input required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={driverForm.phone} onChange={e => setDriverForm({...driverForm, phone: e.target.value})} placeholder="08x-xxx-xxxx" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">สถานะ</label>
                    <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold appearance-none cursor-pointer" value={driverForm.status} onChange={e => setDriverForm({...driverForm, status: e.target.value as any})}>
                       <option value="ACTIVE">ACTIVE (พร้อมงาน)</option>
                       <option value="INACTIVE">INACTIVE (พักงาน)</option>
                    </select>
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">บัญชีผู้ใช้งาน (System Account)</label>
                 <select 
                    className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold appearance-none cursor-pointer" 
                    value={driverForm.userId} 
                    onChange={e => setDriverForm({...driverForm, userId: e.target.value})}
                 >
                    <option value="">-- ไม่ผูกบัญชี --</option>
                    {driverUsers.map(u => (
                       <option key={u.id} value={u.id}>
                          {u.username} ({u.name})
                       </option>
                    ))}
                 </select>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">คะแนนความปลอดภัยเริ่มต้น</label>
                    <div className="flex items-center gap-4">
                       <input 
                         type="range" 
                         min="0" 
                         max="100" 
                         className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                         value={driverForm.score} 
                         onChange={e => setDriverForm({...driverForm, score: parseInt(e.target.value)})} 
                       />
                       <span className="font-black text-xl w-12 text-right text-blue-600">{driverForm.score}</span>
                    </div>
                 </div>
              </div>

              <button type="submit" className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-blue-900/20">บันทึกข้อมูล</button>
            </form>
          </div>
        </div>
      )}
      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/10 dark:border-slate-800 p-6 text-center">
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">ยืนยันการรีเซ็ตทริป</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">
              คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตระยะทางและเริ่มทริปใหม่?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setIsConfirmModalOpen(false)}
                className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                ยกเลิก
              </button>
              <button 
                onClick={confirmClearHistory}
                className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Driver Profile Modal */}
      {viewingDriver && (
        <DriverProfileModal 
          driver={viewingDriver} 
          assignedVehicle={vehicles.find(v => v.driverName === viewingDriver.name)}
          onClose={() => setViewingDriver(null)} 
        />
      )}
    </div>
  );
};

export default FleetManagement;
