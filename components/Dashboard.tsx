
import React from 'react';
// Fixed: Added Navigation to the lucide-react import list
import { Truck, Activity, Package, MapPin, ChevronRight, Fuel, Gauge, TrendingUp, ArrowUpRight, Signal, Navigation, Smartphone } from 'lucide-react';
import StatsCard from './StatsCard';
import { Vehicle, VehicleStatus } from '../types';
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

interface DashboardProps {
  vehicles: Vehicle[];
  onViewTracking: () => void;
  onSelectVehicle: (v: Vehicle) => void;
  onViewDriverMode: () => void;
  isDarkMode: boolean;
}

const mockActivityData = [
  { time: '08:00', active: 12, completed: 2 },
  { time: '10:00', active: 15, completed: 5 },
  { time: '12:00', active: 18, completed: 12 },
  { time: '14:00', active: 22, completed: 18 },
  { time: '16:00', active: 20, completed: 25 },
  { time: '18:00', active: 14, completed: 30 },
];

const Dashboard: React.FC<DashboardProps> = ({ vehicles, onViewTracking, onSelectVehicle, onViewDriverMode, isDarkMode }) => {
  const activeCount = vehicles.filter(v => v.status === VehicleStatus.IN_TRANSIT).length;
  const idleCount = vehicles.filter(v => v.status === VehicleStatus.IDLE).length;

  return (
    <div className="space-y-6 lg:space-y-10 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 lg:p-12 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
             <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                <Signal size={20} className="animate-pulse" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">ภาพรวมระบบ</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-black text-white tracking-tight mb-4">แดชบอร์ด <span className="text-blue-500">ควบคุมกองยานพาหนะ</span></h1>
          <p className="text-slate-400 text-sm lg:text-base max-w-xl font-medium leading-relaxed">
            การติดตามแบบเรียลไทม์และการวิเคราะห์โลจิสติกส์สำหรับ BS Express ตรวจสอบสถานะภารกิจ การสิ้นเปลืองเชื้อเพลิง และประสิทธิภาพการจัดส่ง
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
        <StatsCard 
          label="ยานพาหนะทั้งหมด" 
          value={vehicles.length} 
          icon={Truck} 
          colorClass="bg-blue-600" 
          trend="+2 คันใหม่"
          trendUp={true}
        />
        <StatsCard 
          label="ภารกิจที่กำลังดำเนินอยู่" 
          value={activeCount} 
          icon={Activity} 
          colorClass="bg-emerald-500" 
          trend="เรียลไทม์"
          trendUp={true}
        />
        <StatsCard 
          label="ยานพาหนะว่าง" 
          value={idleCount} 
          icon={MapPin} 
          colorClass="bg-amber-500" 
        />
        <StatsCard 
          label="เสร็จสิ้น" 
          value="48" 
          icon={Package} 
          colorClass="bg-indigo-600" 
          trend="อัตรา 89%"
          trendUp={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-200 dark:border-slate-800/50 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div>
               <h3 className="font-black text-slate-900 dark:text-white text-lg lg:text-xl uppercase tracking-widest">ประสิทธิภาพกองยานพาหนะ</h3>
               <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">กิจกรรมรายชั่วโมง</p>
            </div>
            <div className="flex items-center gap-3">
               <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-[9px] font-black text-slate-500 uppercase">กำลังทำงาน</span>
               </div>
               <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-black text-slate-500 uppercase">สำเร็จ</span>
               </div>
            </div>
          </div>
          <div className="h-[300px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockActivityData}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="10 10" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: isDarkMode ? '#64748b' : '#94a3b8', fontSize: 10, fontWeight: 700}} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: isDarkMode ? '#64748b' : '#94a3b8', fontSize: 10, fontWeight: 700}} 
                />
                <Tooltip 
                  cursor={{ stroke: '#2563eb', strokeWidth: 2, strokeDasharray: '5 5' }}
                  contentStyle={{
                    borderRadius: '24px', 
                    border: 'none',
                    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.5)', 
                    fontSize: '11px',
                    backgroundColor: isDarkMode ? '#0f172a' : '#fff',
                    color: isDarkMode ? '#fff' : '#000',
                    padding: '16px'
                  }}
                />
                <Area type="monotone" dataKey="active" stroke="#2563eb" fillOpacity={1} fill="url(#colorActive)" strokeWidth={4} />
                <Area type="monotone" dataKey="completed" stroke="#10b981" fill="transparent" strokeWidth={4} strokeDasharray="10 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Sidebar Info */}
        <div className="space-y-8">
           <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-500/20">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="font-black uppercase tracking-widest text-xs">คะแนนประสิทธิภาพ</h3>
                 <TrendingUp size={20} />
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                 <span className="text-6xl font-black">94</span>
                 <span className="text-2xl font-black opacity-50">%</span>
              </div>
              <p className="text-blue-100 text-xs font-medium leading-relaxed">
                 กองยานพาหนะทำงานได้อย่างมีประสิทธิภาพมากขึ้น 12% เมื่อเทียบกับเดือนที่แล้ว การเพิ่มประสิทธิภาพเส้นทางช่วยประหยัดได้ 12,000 บาท/วัน
              </p>
              <button className="w-full mt-8 py-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all">
                 ดูรายงาน <ArrowUpRight size={14} />
              </button>
           </div>

           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800/50 shadow-sm">
              <h3 className="font-black text-slate-900 dark:text-white text-xs uppercase tracking-[0.2em] mb-6">การดำเนินการด่วน</h3>
              <div className="grid grid-cols-2 gap-4">
                 <button onClick={onViewTracking} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl flex flex-col items-center gap-3 group transition-all">
                    <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-sm text-blue-500 group-hover:scale-110 transition-transform">
                       {/* Fix: Usage of Navigation icon, now imported above */}
                       <Navigation size={18} />
                    </div>
                    <span className="text-[9px] font-black uppercase text-slate-500">แผนที่สด</span>
                 </button>
                 <button onClick={onViewDriverMode} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl flex flex-col items-center gap-3 group transition-all">
                    <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-sm text-amber-500 group-hover:scale-110 transition-transform">
                       <Smartphone size={18} />
                    </div>
                    <span className="text-[9px] font-black uppercase text-slate-500">GPS คนขับ</span>
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* Modern Fleet List */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mb-8">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
          <div>
             <h3 className="font-black text-slate-900 dark:text-white text-lg lg:text-xl uppercase tracking-widest">การจัดการกองยานพาหนะ</h3>
             <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">สถานะและการมอบหมายงาน</p>
          </div>
          <button onClick={onViewTracking} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all">
            เข้าสู่มุมมองสด
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">
                <th className="px-8 py-5">ข้อมูลยานพาหนะ</th>
                <th className="px-8 py-5">สถานะการดำเนินงาน</th>
                <th className="px-8 py-5">ข้อมูลเรียลไทม์</th>
                <th className="px-8 py-5">ผู้ขับขี่ที่ได้รับมอบหมาย</th>
                <th className="px-8 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-all group cursor-pointer" onClick={() => onSelectVehicle(v)}>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-[1.25rem] flex items-center justify-center text-slate-600 dark:text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <Truck size={24} />
                      </div>
                      <div>
                        <div className="font-black text-slate-900 dark:text-white text-base tracking-tight">{v.plate}</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{v.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                      v.status === VehicleStatus.IN_TRANSIT ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600' :
                      v.status === VehicleStatus.MAINTENANCE ? 'bg-rose-100 dark:bg-rose-900/20 text-rose-600' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
                          <Gauge size={14} className="text-blue-500" /> {v.speed} <span className="text-[9px] text-slate-400">KMH</span>
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
                          <Fuel size={14} className={v.fuelLevel < 30 ? 'text-rose-500 animate-pulse' : 'text-amber-500'} /> {v.fuelLevel.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-xs font-black text-slate-900 dark:text-slate-200 uppercase tracking-tight">{v.driverName}</div>
                    <div className="text-[9px] text-slate-400 font-bold uppercase mt-1">รหัสพนักงาน-0{Math.floor(Math.random()*900)}</div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="p-3 rounded-xl text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-all opacity-0 group-hover:opacity-100 inline-flex">
                      <ChevronRight size={20} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
