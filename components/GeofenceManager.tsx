
import React, { useState } from 'react';
import { Geofence, Vehicle } from '../types';
import { ShieldAlert, Plus, Trash2, MapPin, Loader2, Map, Truck } from 'lucide-react';

interface GeofenceManagerProps {
  geofences: Geofence[];
  vehicles: Vehicle[];
  onSave: (fence: Geofence) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const GeofenceManager: React.FC<GeofenceManagerProps> = ({ geofences, vehicles, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<Partial<Geofence>>({
    name: '', 
    lat: 13.7367, 
    lng: 100.5231, 
    radius: 500, 
    type: 'SAFE',
    shapeType: 'CIRCLE',
    province: '',
    district: '',
    subDistrict: '',
    assignedVehicleIds: []
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `G-${Date.now()}`;
    await onSave({ ...form, id } as Geofence);
    setIsAdding(false);
    // Reset form
    setForm({
      name: '', 
      lat: 13.7367, 
      lng: 100.5231, 
      radius: 500, 
      type: 'SAFE',
      shapeType: 'CIRCLE',
      province: '',
      district: '',
      subDistrict: '',
      assignedVehicleIds: []
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-2">
          <ShieldAlert className="text-rose-500" /> พื้นที่ควบคุม (Geofencing)
        </h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
        >
          <Plus size={16} /> เพิ่มพื้นที่ใหม่
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {geofences.map(gf => (
          <div key={gf.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between group hover:border-blue-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${gf.type === 'SAFE' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                {gf.shapeType === 'ADMIN_AREA' ? <Map size={24} /> : <ShieldAlert size={24} />}
              </div>
              <div>
                <h4 className="font-black text-slate-900 dark:text-white">{gf.name}</h4>
                {gf.shapeType === 'ADMIN_AREA' ? (
                  <p className="text-[10px] font-bold text-slate-400">
                    {gf.subDistrict} {gf.district} {gf.province}
                  </p>
                ) : (
                  <p className="text-[10px] font-bold text-slate-400">Radius: {gf.radius}m | {gf.lat.toFixed(4)}, {gf.lng.toFixed(4)}</p>
                )}
                {gf.assignedVehicleIds && gf.assignedVehicleIds.length > 0 && (
                  <div className="mt-1 flex items-center gap-1.5 text-blue-500">
                    <Truck size={12} />
                    <span className="text-[9px] font-black uppercase tracking-wide">{gf.assignedVehicleIds.length} Vehicles Allowed</span>
                  </div>
                )}
              </div>
            </div>
            <button onClick={() => onDelete(gf.id)} className="p-3 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all opacity-0 group-hover:opacity-100">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {geofences.length === 0 && !isAdding && (
          <div className="col-span-full py-20 text-center text-slate-400 italic">ยังไม่มีพื้นที่ควบคุมในระบบ</div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 space-y-4 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-xl font-black mb-4 text-slate-900 dark:text-white">กำหนดพื้นที่ควบคุม</h3>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">ชื่อพื้นที่</label>
              <input 
                required
                className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                placeholder="เช่น เขตห้ามเข้า, พื้นที่ปลอดภัย"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">รูปแบบพื้นที่</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({...form, shapeType: 'CIRCLE'})}
                  className={`p-3 rounded-xl text-xs font-black uppercase transition-all ${form.shapeType === 'CIRCLE' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                >
                  วงกลม (Circle)
                </button>
                <button
                  type="button"
                  onClick={() => setForm({...form, shapeType: 'ADMIN_AREA'})}
                  className={`p-3 rounded-xl text-xs font-black uppercase transition-all ${form.shapeType === 'ADMIN_AREA' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                >
                  เขตปกครอง (Admin Area)
                </button>
              </div>
            </div>

            {form.shapeType === 'CIRCLE' ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latitude</label>
                    <input type="number" step="any" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500" value={form.lat} onChange={e => setForm({...form, lat: parseFloat(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Longitude</label>
                    <input type="number" step="any" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500" value={form.lng} onChange={e => setForm({...form, lng: parseFloat(e.target.value)})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">รัศมี (เมตร)</label>
                  <input type="number" required className="w-full p-4 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500" value={form.radius} onChange={e => setForm({...form, radius: parseInt(e.target.value)})} />
                </div>
              </>
            ) : (
              <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">จังหวัด (Province)</label>
                  <input 
                    className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl outline-none font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500"
                    value={form.province}
                    onChange={e => setForm({...form, province: e.target.value})}
                    placeholder="เช่น กรุงเทพมหานคร"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">อำเภอ/เขต (District)</label>
                  <input 
                    className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl outline-none font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500"
                    value={form.district}
                    onChange={e => setForm({...form, district: e.target.value})}
                    placeholder="เช่น จตุจักร"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">ตำบล/แขวง (Sub-district)</label>
                  <input 
                    className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl outline-none font-bold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500"
                    value={form.subDistrict}
                    onChange={e => setForm({...form, subDistrict: e.target.value})}
                    placeholder="เช่น จอมพล"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">ยานพาหนะที่ได้รับอนุญาต</label>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 custom-scrollbar">
                {vehicles.map(v => (
                  <label key={v.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-700 cursor-pointer transition-colors">
                    <input 
                      type="checkbox"
                      checked={form.assignedVehicleIds?.includes(v.id) || false}
                      onChange={(e) => {
                        const current = form.assignedVehicleIds || [];
                        if (e.target.checked) {
                          setForm({...form, assignedVehicleIds: [...current, v.id]});
                        } else {
                          setForm({...form, assignedVehicleIds: current.filter(id => id !== v.id)});
                        }
                      }}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{v.plate}</span>
                  </label>
                ))}
                {vehicles.length === 0 && <p className="col-span-2 text-center text-[10px] text-slate-400 py-2">ไม่มียานพาหนะในระบบ</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 font-black uppercase text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">ยกเลิก</button>
              <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-xl font-black uppercase text-xs hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">บันทึก</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default GeofenceManager;
