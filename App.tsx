
import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TrackingMap from './components/TrackingMap';
import FleetManagement from './components/FleetManagement';
import UserManagement from './components/UserManagement';
import DriverMode from './components/DriverMode';
import GeofenceManager from './components/GeofenceManager';
import AlertsList from './components/AlertsList';
import Login from './components/Login';
import { Vehicle, VehicleStatus, Alert, User, UserRole, Driver, Geofence, DeliveryTask } from './types';
import { Bell, Activity, Zap } from 'lucide-react';
import UserProfile from './components/UserProfile';
import { 
  subscribeToVehicles, 
  subscribeToDrivers, 
  subscribeToUsers,
  subscribeToGeofences,
  subscribeToTasks,
  subscribeToAlerts,
  updateVehicleInDB,
  addVehicleToDB,
  deleteVehicleFromDB,
  addDriverToDB,
  updateDriverInDB,
  deleteDriverFromDB,
  updateVehicleLocation,
  addUserToDB,
  updateUserInDB,
  deleteUserFromDB,
  updateUserStatus,
  saveGeofence,
  deleteGeofence,
  updateTaskStatus,
  deleteAlertFromDB
} from './services/firebase';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('thai_fleet_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [tasks, setTasks] = useState<DeliveryTask[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const selectedVehicle = useMemo(() => vehicles.find(v => v.id === selectedVehicleId) || null, [vehicles, selectedVehicleId]);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const nm = !prev;
      document.documentElement.classList.toggle('dark', nm);
      localStorage.theme = nm ? 'dark' : 'light';
      return nm;
    });
  };

  useEffect(() => {
    if (currentUser) {
      updateUserStatus(currentUser.id, true);
      if (currentUser.role === UserRole.DRIVER) setActiveTab('driver');
    }
  }, [currentUser]);

  useEffect(() => {
    const unsubV = subscribeToVehicles(setVehicles);
    const unsubD = subscribeToDrivers(setDrivers);
    const unsubU = subscribeToUsers(setSystemUsers);
    const unsubG = subscribeToGeofences(setGeofences);
    const unsubT = subscribeToTasks(setTasks);
    const unsubA = subscribeToAlerts(setAlerts);

    return () => { unsubV(); unsubD(); unsubU(); unsubG(); unsubT(); unsubA(); };
  }, []);

  // Movement Simulation Logic
  useEffect(() => {
    if (!isDemoMode) return;
    
    const interval = setInterval(() => {
      setVehicles(prev => prev.map(v => {
        if (v.status !== VehicleStatus.IN_TRANSIT) return v;
        
        // Move slightly towards destination or random jitter if no destination logic is set
        const speedKmh = 60 + Math.random() * 20;
        const latDelta = (Math.random() - 0.45) * 0.001;
        const lngDelta = (Math.random() - 0.45) * 0.001;
        
        const newLat = v.currentLocation.lat + latDelta;
        const newLng = v.currentLocation.lng + lngDelta;
        
        return {
          ...v,
          speed: Math.round(speedKmh),
          heading: (v.heading + (Math.random() - 0.5) * 10) % 360,
          currentLocation: {
            ...v.currentLocation,
            lat: newLat,
            lng: newLng
          },
          routeHistory: [...(v.routeHistory || []), { lat: newLat, lng: newLng, name: `Log ${new Date().toLocaleTimeString()}` }].slice(-100)
        };
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [isDemoMode]);

  const handleUpdateVehicle = async (v: Vehicle) => {
    const exists = vehicles.some(item => item.id === v.id);
    exists ? await updateVehicleInDB(v) : await addVehicleToDB(v);
  };

  const handleLogin = (u: User) => {
    setCurrentUser(u);
    localStorage.setItem('thai_fleet_user', JSON.stringify(u));
    updateUserStatus(u.id, true);
  };

  const handleLogout = () => {
    if (currentUser) updateUserStatus(currentUser.id, false);
    setCurrentUser(null);
    localStorage.removeItem('thai_fleet_user');
  };

  const handleUpdateCurrentUser = async (updatedUser: User) => {
    await updateUserInDB(updatedUser);
    setCurrentUser(updatedUser);
    localStorage.setItem('thai_fleet_user', JSON.stringify(updatedUser));
  };

  if (!currentUser) return <Login onLogin={handleLogin} />;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden text-slate-900 dark:text-slate-100 font-['Anuphan'] transition-colors duration-300">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={currentUser.role} 
        userName={currentUser.name}
        userAvatar={currentUser.avatar}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden pb-20 lg:pb-0">
        <header className="h-16 lg:h-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/50 px-4 lg:px-8 flex items-center justify-between shrink-0 sticky top-0 z-[100]">
          <div className="flex items-center gap-4">
            <h2 className="text-sm lg:text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              {activeTab === 'dashboard' ? 'ศูนย์ควบคุมกลาง' : activeTab}
            </h2>
            {isDemoMode && (
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded-lg text-[9px] font-black border border-amber-500/20 animate-pulse uppercase">
                <Zap size={10} /> Simulation Active
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 lg:gap-6">
             <button 
              onClick={() => setIsDemoMode(!isDemoMode)}
              className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase transition-all ${
                isDemoMode 
                ? 'bg-amber-500 border-amber-400 text-white shadow-lg shadow-amber-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
              }`}
             >
                <Activity size={14} /> Demo Mode
             </button>

             <div className="relative cursor-pointer p-2 group" onClick={() => setActiveTab('alerts')}>
                <Bell size={20} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                {alerts.length > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[8px] flex items-center justify-center rounded-full font-black ring-2 ring-white dark:ring-slate-950">{alerts.length}</span>}
             </div>
             
             <div className="hidden lg:flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-slate-800">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Status</span>
                  <span className="text-[11px] font-black text-emerald-500 uppercase leading-none">System Live</span>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse" />
             </div>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8 overflow-y-auto min-h-0 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <Dashboard 
              vehicles={vehicles} 
              onViewTracking={() => setActiveTab('tracking')} 
              onSelectVehicle={(v) => { setSelectedVehicleId(v.id); setActiveTab('tracking'); }} 
              onViewDriverMode={() => setActiveTab('driver')}
              isDarkMode={isDarkMode} 
            />
          )}
          {activeTab === 'tracking' && (
            <TrackingMap 
              vehicles={vehicles} 
              geofences={geofences}
              selectedVehicle={selectedVehicle} 
              onSelectVehicle={(v) => setSelectedVehicleId(v ? v.id : null)} 
            />
          )}
          {activeTab === 'zones' && <GeofenceManager geofences={geofences} vehicles={vehicles} onSave={saveGeofence} onDelete={deleteGeofence} />}
          {activeTab === 'fleet' && <FleetManagement vehicles={vehicles} onUpdateVehicle={handleUpdateVehicle} onDeleteVehicle={deleteVehicleFromDB} drivers={drivers} onAddDriver={addDriverToDB} onUpdateDriver={updateDriverInDB} onDeleteDriver={deleteDriverFromDB} users={systemUsers} />}
          {activeTab === 'users' && <UserManagement users={systemUsers} onAddUser={addUserToDB} onUpdateUser={updateUserInDB} onDeleteUser={deleteUserFromDB} />}
          {activeTab === 'profile' && currentUser && <UserProfile user={currentUser} onUpdateUser={handleUpdateCurrentUser} />}
          {activeTab === 'driver' && (() => {
            const driverRecord = currentUser?.role === UserRole.DRIVER ? drivers.find(d => d.userId === currentUser.id) : null;
            // Find vehicle by driver name since assignedVehicleId might not be set
            const assignedVehicle = driverRecord ? vehicles.find(v => v.driverName === driverRecord.name) : null;
            const effectiveVehicle = currentUser?.role === UserRole.ADMIN ? (selectedVehicle || null) : (assignedVehicle || null);
            
            return (
              <DriverMode 
                tasks={tasks.filter(t => t.vehicleId === effectiveVehicle?.id)} 
                onUpdateTaskStatus={updateTaskStatus} 
                activeVehicle={effectiveVehicle} 
                vehicles={vehicles} 
                onSelectVehicle={setSelectedVehicleId} 
                onLocationUpdate={updateVehicleLocation} 
                isAdmin={currentUser?.role === UserRole.ADMIN}
              />
            );
          })()}
          {activeTab === 'alerts' && <AlertsList alerts={alerts} onDeleteAlert={deleteAlertFromDB} />}
        </div>
      </main>
    </div>
  );
};

export default App;
