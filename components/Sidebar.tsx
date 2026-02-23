
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Map as MapIcon, 
  AlertCircle,
  LogOut,
  Smartphone,
  User as UserIcon,
  ShieldCheck,
  Users,
  Moon,
  Sun,
  ShieldAlert,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  userName: string;
  userAvatar?: string;
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, userName, userAvatar, onLogout, isDarkMode, toggleTheme }) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const allMenuItems = [
    { id: 'dashboard', label: 'หน้าแรก', icon: LayoutDashboard, roles: [UserRole.ADMIN] },
    { id: 'tracking', label: 'ติดตามสด', icon: MapIcon, roles: [UserRole.ADMIN] },
    { id: 'zones', label: 'พื้นที่ควบคุม', icon: ShieldAlert, roles: [UserRole.ADMIN] },
    { id: 'fleet', label: 'รถ/คนขับ', icon: Truck, roles: [UserRole.ADMIN] },
    { id: 'users', label: 'ผู้ใช้งาน', icon: Users, roles: [UserRole.ADMIN] },
    { id: 'driver', label: 'GPS Mode', icon: Smartphone, roles: [UserRole.ADMIN, UserRole.DRIVER] },
    { id: 'alerts', label: 'แจ้งเตือน', icon: AlertCircle, roles: [UserRole.ADMIN, UserRole.DRIVER] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(userRole));

  return (
    <>
      <div 
        className={`hidden lg:flex flex-col bg-slate-950 h-screen text-slate-400 border-r border-white/5 shrink-0 z-50 transition-all duration-300 relative ${
          isCollapsed ? 'w-24' : 'w-72'
        }`}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 z-50 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 p-1.5 rounded-full border border-slate-200 dark:border-slate-700 shadow-lg hover:text-blue-600 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className={`flex flex-col h-full ${isCollapsed ? 'p-4' : 'p-6'}`}>
          {/* Header */}
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'} mb-8 transition-all`}>
            <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-900/20 shrink-0 transform -rotate-3">
              <Truck className="text-white w-6 h-6" />
            </div>
            <div className={`overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
              <h1 className="text-xl font-black text-white tracking-tight whitespace-nowrap">BS Express</h1>
              <p className="text-[9px] text-blue-400 font-black uppercase tracking-widest whitespace-nowrap">GPS Tracking</p>
            </div>
          </div>

          {/* User Profile */}
          <div 
            onClick={() => setActiveTab('profile')}
            className={`bg-white/5 border border-white/10 rounded-[1.25rem] p-3 mb-6 transition-all cursor-pointer hover:bg-white/10 ${isCollapsed ? 'flex justify-center' : ''} ${activeTab === 'profile' ? 'ring-2 ring-blue-500 bg-blue-500/10' : ''}`}
          >
             <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-300 border border-white/10 shrink-0 overflow-hidden">
                   {userAvatar ? (
                     <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
                   ) : (
                     userRole === UserRole.ADMIN ? <ShieldCheck size={20} /> : <UserIcon size={20} />
                   )}
                </div>
                <div className={`overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'flex-1 min-w-0'}`}>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{userRole}</p>
                   <p className="text-xs font-bold text-white truncate">{userName}</p>
                </div>
             </div>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar overflow-x-hidden">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-2xl transition-all relative group ${
                    isActive 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/20' 
                    : 'hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={20} className={`shrink-0 ${isActive ? 'text-white' : ''}`} />
                  <span className={`text-sm font-bold tracking-tight whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                    {item.label}
                  </span>
                  
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-white/10 translate-x-2 group-hover:translate-x-0 duration-200">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-white/5 space-y-2">
             <button
               onClick={toggleTheme}
               className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 w-full bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl transition-all font-bold text-xs group relative`}
             >
                <div className="shrink-0">
                   {isDarkMode ? <Moon size={18} className="text-indigo-400" /> : <Sun size={18} className="text-amber-400" />}
                </div>
                <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'flex-1 w-auto opacity-100'}`}>
                   <span className="whitespace-nowrap">{isDarkMode ? 'โหมดกลางคืน' : 'โหมดกลางวัน'}</span>
                   <div className={`ml-auto w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-600'}`}>
                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all`} style={{left: isDarkMode ? '18px' : '2px'}} />
                   </div>
                </div>
                {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-white/10 translate-x-2 group-hover:translate-x-0 duration-200">
                      เปลี่ยนธีม
                    </div>
                  )}
             </button>

            <button 
              onClick={() => setShowLogoutConfirm(true)}
              className={`flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 w-full text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all font-bold text-sm group relative`}
            >
              <LogOut size={18} className="shrink-0" />
              <span className={`whitespace-nowrap transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                ออกจากระบบ
              </span>
              {isCollapsed && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-rose-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl border border-white/10 translate-x-2 group-hover:translate-x-0 duration-200">
                  ออกจากระบบ
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-2 overflow-x-auto z-[2000] safe-area-bottom custom-scrollbar">
        <div className="flex gap-1 w-max px-2 mx-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all shrink-0 min-w-[76px] ${
                  isActive ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 3 : 2} />
                <span className="text-[10px] font-black uppercase mt-1 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all shrink-0 min-w-[76px] text-rose-500 dark:text-rose-400"
          >
            <LogOut size={20} strokeWidth={2} />
            <span className="text-[10px] font-black uppercase mt-1 whitespace-nowrap">ออกระบบ</span>
          </button>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[3000] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xs rounded-[2rem] p-6 text-center border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">ยืนยันออกจากระบบ?</h3>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button onClick={() => setShowLogoutConfirm(false)} className="py-3 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 text-xs">ยกเลิก</button>
              <button onClick={onLogout} className="py-3 rounded-xl font-bold text-white bg-rose-600 text-xs">ตกลง</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
    