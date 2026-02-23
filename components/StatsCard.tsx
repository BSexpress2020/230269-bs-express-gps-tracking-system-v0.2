
import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  colorClass: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon: Icon, trend, trendUp, colorClass }) => {
  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800/50 flex flex-col justify-between hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-black/50 transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 dark:bg-white/5 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-110" />
      
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div className={`${colorClass} p-4 rounded-2xl shadow-xl shadow-inherit/20`}>
          <Icon size={28} className="text-white" />
        </div>
        {trend && (
           <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase ${
             trendUp ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/20 text-rose-600'
           }`}>
             {trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
             {trend}
           </div>
        )}
      </div>

      <div className="relative z-10">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</p>
        <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{value}</h3>
      </div>
    </div>
  );
};

export default StatsCard;
