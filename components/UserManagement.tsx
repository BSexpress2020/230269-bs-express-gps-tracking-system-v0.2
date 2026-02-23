
import React, { useState, useMemo } from 'react';
import { User, UserRole } from '../types';
import { 
  Search, 
  Plus, 
  X, 
  User as UserIcon, 
  ShieldCheck,
  Smartphone,
  Trash2,
  Pencil,
  Key,
  ChevronDown,
  AlertTriangle
} from 'lucide-react';

interface UserManagementProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ 
  users, 
  onAddUser, 
  onUpdateUser, 
  onDeleteUser 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Delete Confirmation State
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string, name: string } | null>(null);

  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    role: UserRole.ADMIN as UserRole
  });

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
      (u.username || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ name: '', username: '', password: '', role: UserRole.ADMIN });
    setIsModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setEditingId(u.id);
    setForm({
      name: u.name,
      username: u.username || '',
      password: u.password || '',
      role: u.role
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      const existing = users.find(u => u.id === editingId);
      if (existing) {
        onUpdateUser({
          ...existing,
          name: form.name,
          username: form.username,
          password: form.password,
          role: form.role
        });
      }
    } else {
      const id = `U-${Date.now().toString().slice(-6)}`;
      onAddUser({
        id,
        name: form.name,
        username: form.username,
        password: form.password,
        role: form.role
      });
    }
    
    setIsModalOpen(false);
  };

  const initiateDelete = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      onDeleteUser(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center bg-white dark:bg-slate-900 p-4 lg:p-5 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อ หรือ Username..."
            className="w-full pl-14 pr-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button 
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-wider shadow-xl shadow-blue-900/10 hover:bg-blue-700 transition-all active:scale-95 whitespace-nowrap"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">เพิ่มผู้ใช้งาน</span>
          <span className="sm:hidden">เพิ่ม</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.length > 0 ? (
          filteredUsers.map(u => (
            <div key={u.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm p-6 lg:p-8 flex flex-col gap-4 group relative hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-black/50 transition-all">
              <div className="absolute top-6 right-6 flex items-center gap-1 z-10">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(u);
                    }}
                    className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation();
                      initiateDelete(u.id, u.name);
                    }}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

              <div className="flex items-center gap-4 relative">
                <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg ${u.role === UserRole.ADMIN ? 'bg-indigo-600 shadow-indigo-200 dark:shadow-indigo-900/30' : 'bg-emerald-500 shadow-emerald-200 dark:shadow-emerald-900/30'}`}>
                  {u.role === UserRole.ADMIN ? <ShieldCheck size={32} /> : <Smartphone size={32} />}
                </div>
                {/* Online Status Badge */}
                <div className={`absolute -top-1 left-12 flex items-center justify-center w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 ${
                  u.isOnline ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}>
                    <div className={`w-2 h-2 rounded-full bg-white ${u.isOnline ? 'animate-pulse' : ''}`} />
                </div>
                
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-lg">{u.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                      u.role === UserRole.ADMIN ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {u.role}
                    </span>
                    <span className={`text-[9px] font-bold ${u.isOnline ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'}`}>
                      {u.isOnline ? '• Online' : '• Offline'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                  <UserIcon size={16} className="text-slate-400 dark:text-slate-500" />
                  <div>
                    <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Username</p>
                    <p className="text-xs font-bold dark:text-slate-300">{u.username || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                  <Key size={16} className="text-slate-400 dark:text-slate-500" />
                  <div>
                    <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Password</p>
                    <p className="text-xs font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500">••••••••</p>
                  </div>
                </div>
                {u.lastActive && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                     <p className="text-[9px] text-slate-400 dark:text-slate-500 text-center italic">Active: {u.lastActive}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">ยังไม่มีผู้ใช้งานในระบบ</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 dark:border-slate-800 animate-in fade-in zoom-in duration-300">
            <div className="p-8 lg:p-12">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {editingId ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งาน'}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">System Access Control</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-500 rounded-full transition-all text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ชื่อที่แสดง (Display Name)</label>
                  <input 
                    required
                    type="text" 
                    placeholder="เช่น Admin Main, สมชาย ใจดี"
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-700 dark:text-white placeholder:text-slate-400"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                    <input 
                      required
                      type="text" 
                      placeholder="UserLogin"
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-700 dark:text-white placeholder:text-slate-400"
                      value={form.username}
                      onChange={(e) => setForm({...form, username: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                    <input 
                      required
                      type="text" 
                      placeholder="Password"
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-700 dark:text-white placeholder:text-slate-400"
                      value={form.password}
                      onChange={(e) => setForm({...form, password: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">บทบาท (Role)</label>
                  <div className="relative">
                    <select 
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-slate-700 dark:text-white appearance-none cursor-pointer"
                      value={form.role}
                      onChange={(e) => setForm({...form, role: e.target.value as UserRole})}
                    >
                      <option value={UserRole.ADMIN}>ADMIN (ผู้ดูแลระบบ)</option>
                      <option value={UserRole.DRIVER}>DRIVER (คนขับรถ)</option>
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="submit"
                    className="w-full py-5 bg-blue-600 text-white font-black uppercase tracking-widest text-[11px] rounded-2xl hover:bg-blue-700 shadow-2xl shadow-blue-900/20 transition-all active:scale-95"
                  >
                    {editingId ? 'บันทึกการเปลี่ยนแปลง' : 'สร้างผู้ใช้งาน'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[150] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xs rounded-[2rem] p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-rose-100 dark:border-rose-900/30">
              <AlertTriangle size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">ยืนยันการลบข้อมูล</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6 leading-relaxed">
              คุณแน่ใจหรือไม่ที่จะลบผู้ใช้งาน
              <br/>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {deleteConfirm.name}
              </span>?
              <br/>
              การกระทำนี้ไม่สามารถย้อนกลับได้
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-xs"
              >
                ยกเลิก
              </button>
              <button 
                onClick={confirmDelete}
                className="py-3 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-lg shadow-rose-500/30 text-xs"
              >
                ยืนยันลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
