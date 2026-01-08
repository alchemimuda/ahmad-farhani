
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  PlusCircle, 
  Settings, 
  AlertTriangle, 
  CheckCircle, 
  Wrench, 
  ShieldCheck,
  BrainCircuit,
  Menu,
  X,
  Search,
  Filter,
  Calendar,
  MapPin,
  Clock,
  RefreshCw,
  Edit2,
  Trash2,
  Save,
  Plus,
  FileSpreadsheet,
  ExternalLink,
  ChevronRight,
  Download,
  Package,
  Layers,
  Upload,
  Check,
  History,
  FileText,
  Camera,
  Image as ImageIcon,
  Eye,
  Bell,
  AlertCircle,
  Truck,
  List,
  Info,
  User as UserIcon,
  LogOut,
  Lock,
  UserPlus,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { InspectionCategory, InspectionStatus, InspectionRecord, InspectionPeriod, MasterAsset, User, UserRole } from './types';
import { MOCK_INSPECTIONS, INITIAL_DISTRICTS, MASTER_ASSETS, INITIAL_EQUIPMENT_TYPES, INITIAL_USERS } from './constants';
import { getAIHealthSummary } from './geminiService';

// --- Utilities ---

const getPeriodDays = (period: InspectionPeriod): number => {
  switch (period) {
    case InspectionPeriod.BULANAN: return 30;
    case InspectionPeriod.TRIWULAN: return 90;
    case InspectionPeriod.EMPAT_BULAN: return 120;
    case InspectionPeriod.ENAM_BULAN: return 180;
    case InspectionPeriod.TAHUNAN: return 365;
    default: return 30;
  }
};

const checkIfOverdue = (lastInspected: string | undefined, period: InspectionPeriod): boolean => {
  if (!lastInspected) return true;
  const lastDate = new Date(lastInspected);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > getPeriodDays(period);
};

// --- Sub-components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon: Icon, colorClass, trend }: { label: string, value: string | number, icon: any, colorClass: string, trend?: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {trend && <p className="text-xs text-green-500 mt-1 font-semibold">{trend}</p>}
      </div>
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status, compact = false }: { status: InspectionStatus, compact?: boolean }) => {
  const styles = {
    [InspectionStatus.SAFE]: 'bg-green-100 text-green-700 border-green-200',
    [InspectionStatus.MINOR_ISSUE]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    [InspectionStatus.CRITICAL]: 'bg-red-100 text-red-700 border-red-200',
    [InspectionStatus.MAINTENANCE]: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  const Icons = {
    [InspectionStatus.SAFE]: ShieldCheck,
    [InspectionStatus.MINOR_ISSUE]: AlertTriangle,
    [InspectionStatus.CRITICAL]: AlertTriangle,
    [InspectionStatus.MAINTENANCE]: Wrench,
  };

  const Icon = Icons[status];

  if (compact) {
    const dotColors = {
      [InspectionStatus.SAFE]: 'bg-green-500',
      [InspectionStatus.MINOR_ISSUE]: 'bg-yellow-500',
      [InspectionStatus.CRITICAL]: 'bg-red-500',
      [InspectionStatus.MAINTENANCE]: 'bg-blue-500',
    };
    return (
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${dotColors[status]}`} />
        <span className="text-[10px] font-bold text-slate-600 uppercase">{status}</span>
      </div>
    );
  }

  return (
    <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${styles[status]}`}>
      <Icon size={10} />
      {status}
    </span>
  );
};

// --- Pages & Main Content ---

const LoginPage = ({ onLogin, onRegister, users }: { onLogin: (user: User) => void, onRegister: (userData: Omit<User, 'id'>) => void, users: User[] }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('Username atau password salah.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Check if username exists
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      setError('Username sudah digunakan.');
      return;
    }

    onRegister({
      username: username.toLowerCase(),
      fullName,
      role: UserRole.INSPECTOR,
      password: '123456' // Default password as requested
    });

    setSuccess('Pendaftaran berhasil! Silakan login dengan password default: 123456');
    setMode('login');
    setUsername('');
    setFullName('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-8 bg-orange-600 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">CoalMine Inspect Pro</h1>
          <p className="text-orange-100 text-sm mt-1">{mode === 'login' ? 'Masuk ke Sistem Monitoring' : 'Pendaftaran Inspektur Baru'}</p>
        </div>

        <div className="p-8">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-bold border border-red-100 flex items-center gap-2 mb-4 animate-shake"><AlertCircle size={14} /> {error}</div>}
          {success && <div className="bg-green-50 text-green-600 p-3 rounded-lg text-xs font-bold border border-green-100 flex items-center gap-2 mb-4"><CheckCircle size={14} /> {success}</div>}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all" placeholder="ID Pengguna" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all" placeholder="Kata Sandi" />
                </div>
              </div>
              <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2">
                Masuk <ArrowRight size={18} />
              </button>
              <div className="text-center mt-6">
                <button type="button" onClick={() => { setMode('register'); setError(''); setSuccess(''); }} className="text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline">
                  Belum punya akun? Daftar Sekarang
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all" placeholder="Nama Sesuai ID Card" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Username Pilihan</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input required type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all" placeholder="ID untuk Login" />
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Username akan digunakan untuk akses selamanya.</p>
              </div>
              <button type="submit" className="w-full py-3 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                Daftar Akun Baru
              </button>
              <div className="text-center mt-6">
                <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess(''); }} className="text-xs font-bold text-slate-500 hover:text-slate-700 hover:underline">
                  Sudah memiliki akun? Login di sini
                </button>
              </div>
            </form>
          )}
        </div>
        
        <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
          <p className="text-[10px] text-slate-400 font-medium">© 2024 CoalMine Operations Tech.</p>
        </div>
      </div>
    </div>
  );
};

const UserManagement = ({ 
  users, 
  onAdd, 
  onUpdate, 
  onDelete, 
  onBulkAdd 
}: { 
  users: User[], 
  onAdd: (user: Omit<User, 'id'>) => void,
  onUpdate: (id: string, updated: Omit<User, 'id'>) => void,
  onDelete: (id: string) => void,
  onBulkAdd: (users: Omit<User, 'id'>[]) => void
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    role: UserRole.INSPECTOR,
    password: '123456'
  });

  const handleOpenAdd = () => {
    setFormData({ username: '', fullName: '', role: UserRole.INSPECTOR, password: '123456' });
    setIsAdding(true);
    setEditingId(null);
  };

  const handleOpenEdit = (user: User) => {
    setFormData({ username: user.username, fullName: user.fullName, role: user.role, password: user.password || '123456' });
    setEditingId(user.id);
    setIsAdding(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate(editingId, formData);
    } else {
      onAdd(formData);
    }
    setIsAdding(false);
    setEditingId(null);
  };

  const handleExportUsers = () => {
    const headers = ['ID', 'Username', 'Nama Lengkap', 'Role', 'Password'];
    const rows = users.map(u => [u.id, u.username, u.fullName, u.role, u.password || '123456']);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `daftar_pengguna_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkImport = () => {
    const text = prompt("Paste data user (Format: Username, Nama Lengkap, Role, Password - Opsional):");
    if (!text) return;

    const rows = text.trim().split('\n');
    const newUsers: Omit<User, 'id'>[] = [];
    rows.forEach(row => {
      const cols = row.split(/\t|,|;/);
      if (cols.length >= 2) {
        const username = cols[0].trim();
        const fullName = cols[1].trim();
        const rawRole = cols[2]?.trim().toLowerCase();
        const password = cols[3]?.trim() || '123456';
        const role = rawRole === 'admin' ? UserRole.ADMIN : UserRole.INSPECTOR;
        if (username && fullName) {
          newUsers.push({ username, fullName, role, password });
        }
      }
    });

    if (newUsers.length > 0) {
      onBulkAdd(newUsers);
      alert(`${newUsers.length} pengguna berhasil diimpor!`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <UserIcon size={20} className="text-orange-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-800">Manajemen Pengguna</h3>
              <p className="text-xs text-slate-500">Daftarkan dan kelola akses inspektur lapangan.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleExportUsers} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all"><Download size={16} /> Export CSV</button>
            <button onClick={handleBulkImport} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-all"><FileSpreadsheet size={16} /> Import User</button>
            <button onClick={handleOpenAdd} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700 transition-all"><UserPlus size={16} /> Tambah User</button>
          </div>
        </div>

        {(isAdding || editingId) && (
          <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-8 space-y-4 shadow-inner animate-in fade-in slide-in-from-top-2">
            <h4 className="font-bold text-slate-700">{editingId ? 'Edit Pengguna' : 'Daftarkan Pengguna Baru'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Username</label>
                <input required type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="e.g. andiwijaya" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
                <input required type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="e.g. Andi Wijaya" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Peran (Role)</label>
                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}>
                  {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                <input required type="text" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 text-slate-600 text-sm font-semibold hover:bg-slate-200 rounded-lg">Batal</button>
              <button type="submit" className="bg-orange-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-orange-700 transition-all shadow-md">Simpan Pengguna</button>
            </div>
          </form>
        )}

        <div className="overflow-hidden border border-slate-100 rounded-lg shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-6 py-4">Nama & Username</th>
                <th className="px-6 py-4">Peran</th>
                <th className="px-6 py-4">Kredensial Login</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-slate-700">{user.fullName}</div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">@{user.username} • {user.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${user.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">
                    <div className="flex flex-col gap-1">
                      <span>User: {user.username}</span>
                      <span>Pass: <span className="bg-slate-200 px-1 rounded text-slate-700 font-bold">{user.password}</span></span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleOpenEdit(user)} className="p-1.5 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded transition-all"><Edit2 size={16} /></button>
                      <button onClick={() => onDelete(user.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"><Trash2 size={16} /></button>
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

const Dashboard = ({ 
  records, 
  districts, 
  assets,
  onInspectAsset 
}: { 
  records: InspectionRecord[], 
  districts: string[],
  assets: MasterAsset[],
  onInspectAsset: (asset: MasterAsset) => void
}) => {
  const [selectedDistrict, setSelectedDistrict] = useState('Semua Distrik');
  const [period, setPeriod] = useState('2024');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  const [assetSearch, setAssetSearch] = useState('');
  const [assetFilter, setAssetFilter] = useState<string>('All');

  const stats = useMemo(() => {
    const total = records.length;
    const critical = records.filter(r => r.status === InspectionStatus.CRITICAL).length;
    const maintenance = records.filter(r => r.status === InspectionStatus.MAINTENANCE).length;
    const safe = records.filter(r => r.status === InspectionStatus.SAFE).length;
    const safetyScore = total > 0 ? Math.round(((safe + records.filter(r => r.status === InspectionStatus.MINOR_ISSUE).length * 0.5) / total) * 100) : 0;
    
    return { total, critical, maintenance, safetyScore };
  }, [records]);

  const chartData = useMemo(() => {
    const categories = Object.values(InspectionCategory);
    return categories.map(cat => ({
      name: cat,
      count: records.filter(r => r.category === cat).length
    }));
  }, [records]);

  const overdueAssets = useMemo(() => {
    return assets.filter(a => checkIfOverdue(a.lastInspected, a.inspectionPeriod));
  }, [assets]);

  const filteredAssets = useMemo(() => {
    return assets.filter(a => {
      const matchesSearch = a.name.toLowerCase().includes(assetSearch.toLowerCase()) || 
                            a.location.toLowerCase().includes(assetSearch.toLowerCase()) ||
                            (a.equipmentType && a.equipmentType.toLowerCase().includes(assetSearch.toLowerCase()));
      const matchesCategory = assetFilter === 'All' || a.category === assetFilter;
      return matchesSearch && matchesCategory;
    });
  }, [assetSearch, assetFilter, assets]);

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const handleGenerateAiReport = async () => {
    setLoadingAi(true);
    const summary = await getAIHealthSummary(records);
    setAiAnalysis(summary);
    setLoadingAi(false);
  };

  const handleRefresh = () => {
    setLastUpdated(new Date());
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Item', 'Kategori', 'Tipe', 'Lokasi', 'Inspektur', 'Status', 'Catatan'];
    const rows = records.map(r => [r.id, r.timestamp, r.itemName, r.category, r.equipmentType || '-', r.location, r.inspector, r.status, r.notes]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `inspeksi_batubara_${new Date().toISOString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            Ringkasan Operasional
          </h3>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
              <MapPin size={14} className="text-orange-600" />
              Distrik: <span className="font-semibold text-slate-700">{selectedDistrict}</span>
            </span>
            <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
              <Calendar size={14} className="text-orange-600" />
              Periode: <span className="font-semibold text-slate-700">Tahun {period}</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs">
              <Clock size={14} className="text-slate-400" />
              Update: <span className="text-slate-600">{lastUpdated.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-all shadow-sm">
            <FileSpreadsheet size={16} /> Export Sheets
          </button>
          <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-lg text-sm px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none">
            <option>Semua Distrik</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <button onClick={handleRefresh} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-orange-600 transition-colors">
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Inspeksi" value={stats.total} icon={ClipboardList} colorClass="bg-blue-600" trend="+12% bulan ini" />
        <StatCard label="Isu Kritikal" value={stats.critical} icon={AlertTriangle} colorClass="bg-red-500" />
        <StatCard label="Pemeliharaan" value={stats.maintenance} icon={Wrench} colorClass="bg-orange-500" />
        <StatCard label="Skor Keselamatan" value={`${stats.safetyScore}%`} icon={ShieldCheck} colorClass="bg-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {overdueAssets.length > 0 && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4">
              <h4 className="text-red-800 font-bold text-sm flex items-center gap-2 mb-3">
                <AlertCircle size={18} /> Perhatian: Jadwal Inspeksi Terlewat ({overdueAssets.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {overdueAssets.slice(0, 4).map(asset => (
                  <div key={asset.id} className="bg-white p-3 rounded-lg border border-red-200 flex items-center justify-between shadow-sm">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{asset.name}</div>
                      <div className="text-[10px] text-red-500 font-medium">Terakhir: {asset.lastInspected ? new Date(asset.lastInspected).toLocaleDateString() : 'Never'}</div>
                    </div>
                    <button onClick={() => onInspectAsset(asset)} className="p-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors">
                      <PlusCircle size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div><h3 className="text-md font-bold text-slate-800">Daftar Aset & Sarana</h3><p className="text-[10px] text-slate-500">Monitor status aset operasional terkini.</p></div>
              <div className="flex gap-2">
                 <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input type="text" placeholder="Cari..." value={assetSearch} onChange={(e) => setAssetSearch(e.target.value)} className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 w-full sm:w-36" />
                </div>
                <select className="bg-slate-50 border border-slate-200 rounded-lg text-[10px] px-2 py-1.5 font-bold text-slate-600" value={assetFilter} onChange={(e) => setAssetFilter(e.target.value)}>
                  <option value="All">Semua</option>
                  {Object.values(InspectionCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>
            
            <div className="overflow-y-auto max-h-[360px] scrollbar-thin scrollbar-thumb-slate-200 divide-y divide-slate-100">
              {filteredAssets.length > 0 ? filteredAssets.map(asset => {
                const isOverdue = checkIfOverdue(asset.lastInspected, asset.inspectionPeriod);
                return (
                  <div key={asset.id} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50/80 transition-all group">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-700 truncate">{asset.name}</span>
                        {isOverdue && <span className="flex-shrink-0 w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Terlambat Inspeksi" />}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] text-slate-400 font-medium uppercase tracking-tight truncate">{asset.location}</span>
                        <span className="text-[9px] text-slate-300">•</span>
                        <span className="text-[9px] text-slate-400 font-medium uppercase tracking-tight truncate">{asset.category}{asset.equipmentType ? `: ${asset.equipmentType}` : ''}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="hidden sm:block text-right">
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">Update</div>
                        <div className="text-[10px] text-slate-600 font-medium">{asset.lastInspected ? new Date(asset.lastInspected).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) : 'Never'}</div>
                      </div>
                      <div className="w-24 flex justify-end">
                        {asset.currentStatus ? <StatusBadge status={asset.currentStatus} compact /> : <span className="text-[9px] text-slate-300 italic">No Data</span>}
                      </div>
                      <button onClick={() => onInspectAsset(asset)} className="p-1.5 text-orange-600 hover:bg-orange-600 hover:text-white rounded-lg transition-all border border-orange-100 lg:opacity-0 lg:group-hover:opacity-100"><PlusCircle size={16} /></button>
                    </div>
                  </div>
                );
              }) : <div className="px-6 py-12 text-center text-xs text-slate-400 italic">Tidak ada aset ditemukan.</div>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><BrainCircuit className="text-orange-600" size={20} /> AI Insights</h3>
            {!aiAnalysis ? (
              <div className="flex flex-col items-center justify-center text-center p-4 bg-slate-50 rounded-lg min-h-[200px]">
                <p className="text-slate-500 text-xs mb-4">Analisis data terbaru untuk mendeteksi tren keselamatan.</p>
                <button onClick={handleGenerateAiReport} disabled={loadingAi} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all disabled:opacity-50">{loadingAi ? 'Menganalisis...' : 'Generate AI Summary'}</button>
              </div>
            ) : <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 max-h-[250px] overflow-auto"><p className="text-slate-700 text-xs leading-relaxed italic">{aiAnalysis}</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

const InspectionList = ({ records }: { records: InspectionRecord[] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.itemName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (r.equipmentType && r.equipmentType.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          r.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || r.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-800">Riwayat Inspeksi</h3>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Cari item, tipe, lokasi, ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 w-full md:w-64" />
          </div>
          <select className="bg-slate-50 border border-slate-200 rounded-lg text-sm px-4 py-2" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="All">Semua Kategori</option>
            {Object.values(InspectionCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
            <tr><th className="px-6 py-4">Item & Info</th><th className="px-6 py-4">Lokasi</th><th className="px-6 py-4">Inspektur</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Detail</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredRecords.map((record) => (
              <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4"><div className="flex items-center gap-3">
                    {record.photoUrl ? <div className="w-10 h-10 rounded bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200"><img src={record.photoUrl} alt="Inspection" className="w-full h-full object-cover" /></div> : <div className="w-10 h-10 rounded bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100 flex-shrink-0"><ImageIcon size={16} /></div>}
                    <div><div className="font-semibold text-slate-700">{record.itemName}{record.equipmentType && <span className="ml-2 text-[9px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold uppercase">{record.equipmentType}</span>}</div><div className="text-[10px] text-slate-400 font-mono">{record.id} • {new Date(record.timestamp).toLocaleDateString()}</div></div>
                </div></td>
                <td className="px-6 py-4 text-slate-600">{record.location}</td>
                <td className="px-6 py-4 text-slate-700">{record.inspector}</td>
                <td className="px-6 py-4"><StatusBadge status={record.status} /></td>
                <td className="px-6 py-4 text-right"><button className="text-orange-600 font-bold hover:underline flex items-center gap-1 justify-end ml-auto"><Eye size={14} /> Detail</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const NewInspectionForm = ({ onAdd, prefill, equipmentTypes, assets, inspectorName }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    itemName: prefill?.itemName || '',
    category: prefill?.category || InspectionCategory.SARANA,
    period: prefill?.period || InspectionPeriod.BULANAN,
    location: prefill?.location || '',
    inspector: inspectorName || '',
    status: InspectionStatus.SAFE,
    notes: '',
    equipmentType: prefill?.equipmentType || ''
  });

  const availableAssets = useMemo(() => {
    return assets.filter(a => {
      const matchesCategory = a.category === formData.category;
      if (formData.category === InspectionCategory.PERALATAN && formData.equipmentType) {
        return matchesCategory && a.equipmentType === formData.equipmentType;
      }
      return matchesCategory;
    });
  }, [assets, formData.category, formData.equipmentType]);

  useEffect(() => { if (prefill) setFormData(prev => ({ ...prev, ...prefill })); }, [prefill]);

  const handleAssetSelect = (assetName: string) => {
    const selectedAsset = assets.find(a => a.name === assetName);
    if (selectedAsset) {
      setFormData({ ...formData, itemName: selectedAsset.name, location: selectedAsset.location, period: selectedAsset.inspectionPeriod });
    } else {
      setFormData({ ...formData, itemName: assetName });
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: InspectionRecord = { id: `INS-${Math.floor(1000 + Math.random() * 9000)}`, timestamp: new Date().toISOString(), ...formData, photoUrl: photoPreview || undefined };
    onAdd(newRecord);
    alert('Inspeksi berhasil disimpan!');
    setPhotoPreview(null);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 bg-slate-800 text-white"><h3 className="text-lg font-bold flex items-center gap-2"><History size={20} /> Input Inspeksi Baru</h3><p className="text-slate-400 text-sm">Update status sarana prasarana aktual lapangan.</p></div>
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Kategori</label>
            <select className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value as InspectionCategory, equipmentType: '', itemName: '', location: ''})}>
              {Object.values(InspectionCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          {formData.category === InspectionCategory.PERALATAN && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Truck size={16} className="text-orange-600" /> Sub-Kategori</label>
              <select required className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-orange-50/30" value={formData.equipmentType} onChange={(e) => setFormData({...formData, equipmentType: e.target.value, itemName: '', location: ''})}>
                <option value="">-- Pilih Tipe --</option>
                {equipmentTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Package size={16} className="text-orange-600" /> Nama Item / Aset</label>
            {availableAssets.length > 0 ? (
              <select required className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white font-medium" value={formData.itemName} onChange={(e) => handleAssetSelect(e.target.value)}>
                <option value="">-- Pilih Aset --</option>
                {availableAssets.map(asset => <option key={asset.id} value={asset.name}>{asset.name} ({asset.id})</option>)}
              </select>
            ) : <input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" value={formData.itemName} onChange={(e) => setFormData({...formData, itemName: e.target.value})} placeholder="Input manual..." />}
          </div>
          <div className="space-y-2"><label className="text-sm font-semibold text-slate-700">Lokasi</label><input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-slate-50" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} /></div>
          <div className="space-y-2"><label className="text-sm font-semibold text-slate-700">Inspektur</label><input required readOnly type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 outline-none cursor-not-allowed" value={formData.inspector} /></div>
          <div className="space-y-2"><label className="text-sm font-semibold text-slate-700">Status</label><select className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as InspectionStatus})}>{Object.values(InspectionStatus).map(st => <option key={st} value={st}>{st}</option>)}</select></div>
        </div>
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700">Lampiran Foto</label>
          <div className="flex flex-wrap gap-4 items-start">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-slate-300 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all text-slate-400 hover:text-orange-600 group"><Camera size={28} className="mb-2 group-hover:scale-110" /><span className="text-[10px] font-bold uppercase">Ambil Foto</span><input type="file" ref={fileInputRef} accept="image/*" capture="environment" className="hidden" onChange={handlePhotoChange} /></button>
            {photoPreview && <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-slate-200 shadow-sm"><img src={photoPreview} alt="Preview" className="w-full h-full object-cover" /><button type="button" onClick={() => setPhotoPreview(null)} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full"><X size={14} /></button></div>}
          </div>
        </div>
        <div className="space-y-2"><label className="text-sm font-semibold text-slate-700">Catatan</label><textarea rows={3} className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Temuan..." /></div>
        <div className="flex justify-end pt-4"><button type="submit" className="px-8 py-2.5 bg-orange-600 text-white font-bold rounded-lg shadow-lg hover:bg-orange-700 transition-all flex items-center gap-2"><Save size={18} /> Simpan Laporan</button></div>
      </form>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'new' | 'settings' | 'manage_assets' | 'manage_users'>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [records, setRecords] = useState<InspectionRecord[]>(MOCK_INSPECTIONS);
  const [districts, setDistricts] = useState<string[]>(INITIAL_DISTRICTS);
  const [assets, setAssets] = useState<MasterAsset[]>(MASTER_ASSETS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>(INITIAL_EQUIPMENT_TYPES);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formPrefill, setFormPrefill] = useState<Partial<InspectionRecord> | undefined>(undefined);
  const [showNotifications, setShowNotifications] = useState(false);

  const overdueAssets = useMemo(() => assets.filter(a => checkIfOverdue(a.lastInspected, a.inspectionPeriod)), [assets]);

  const navigateTo = (tab: any) => {
    setActiveTab(tab);
    if (window.innerWidth <= 1024) setSidebarOpen(false);
  };

  const handleLogin = (user: User) => setCurrentUser(user);
  
  // Fungsi logout yang diperbarui sesuai permintaan
  const handleLogout = () => { 
    if (confirm('Anda yakin ingin keluar?')) {
      // 1. Bersihkan session user
      setCurrentUser(null);
      // 2. Reset tab kembali ke dashboard untuk login berikutnya
      setActiveTab('dashboard');
      // 3. Pastikan sidebar tertutup pada mobile
      setSidebarOpen(false);
    } 
  };

  const addNewRecord = (record: InspectionRecord) => {
    setRecords([record, ...records]);
    setAssets(prev => prev.map(a => a.name.toLowerCase() === record.itemName.toLowerCase() ? { ...a, lastInspected: record.timestamp, currentStatus: record.status } : a));
    navigateTo('history');
  };

  // Handlers for User Management
  const handleAddUser = (userData: Omit<User, 'id'>) => setUsers([...users, { id: `USR-${Math.floor(1000 + Math.random() * 9000)}`, ...userData }]);
  const handleUpdateUser = (id: string, updated: Omit<User, 'id'>) => setUsers(users.map(u => u.id === id ? { ...u, ...updated } : u));
  const handleDeleteUser = (id: string) => { if (confirm('Hapus pengguna ini?')) setUsers(users.filter(u => u.id !== id)); };
  const handleBulkAddUsers = (data: Omit<User, 'id'>[]) => {
    const news: User[] = data.map(d => ({ id: `USR-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substr(2, 4)}`, ...d }));
    setUsers([...users, ...news]);
  };

  if (!currentUser) return <LoginPage onLogin={handleLogin} onRegister={handleAddUser} users={users} />;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 overflow-x-hidden">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 transition-transform duration-300 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center justify-between px-4 py-6 mb-8 lg:justify-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white shadow-xl shadow-orange-900/20"><ShieldCheck size={24} /></div>
              <div><h1 className="text-white font-bold leading-none tracking-tight">CoalMine</h1><p className="text-orange-500 text-[10px] font-bold uppercase mt-1">Inspect Pro</p></div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-white"><X size={20} /></button>
          </div>
          <nav className="flex-1 space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => navigateTo('dashboard')} />
            <SidebarItem icon={ClipboardList} label="Riwayat" active={activeTab === 'history'} onClick={() => navigateTo('history')} />
            <SidebarItem icon={PlusCircle} label="Input Inspeksi" active={activeTab === 'new'} onClick={() => { setFormPrefill(undefined); navigateTo('new'); }} />
            <div className="pt-4 pb-2 px-4"><span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Master Data</span></div>
            <SidebarItem icon={Package} label="Kelola Aset" active={activeTab === 'manage_assets'} onClick={() => navigateTo('manage_assets')} />
            {currentUser.role === UserRole.ADMIN && <SidebarItem icon={UserIcon} label="Manajemen User" active={activeTab === 'manage_users'} onClick={() => navigateTo('manage_users')} />}
            <SidebarItem icon={Settings} label="Konfigurasi" active={activeTab === 'settings'} onClick={() => navigateTo('settings')} />
          </nav>
          <div className="mt-auto p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-orange-500 font-bold text-xs">{currentUser.fullName[0]}</div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-white truncate">{currentUser.fullName}</p>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{currentUser.role}</p>
              </div>
            </div>
            {/* Tombol Logout */}
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg text-xs font-bold transition-all shadow-sm"><LogOut size={14} /> Keluar Aplikasi</button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"><Menu size={20} /></button>
            <h2 className="text-lg md:text-xl font-bold text-slate-800 capitalize truncate">{activeTab.replace('_', ' ')}</h2>
          </div>
          <div className="flex items-center gap-2 md:gap-4 relative">
            <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 hover:bg-slate-100 rounded-full relative text-slate-600 transition-colors">
              <Bell size={20} />{overdueAssets.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-600 border-2 border-white rounded-full animate-pulse" />}
            </button>
            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-72 md:w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 animate-in fade-in zoom-in duration-200 origin-top-right overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between"><h4 className="font-bold text-slate-800 text-sm">Notifikasi</h4><button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button></div>
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-50">
                  {overdueAssets.length === 0 ? <div className="p-8 text-center text-slate-400 text-xs italic">Tidak ada notifikasi</div> : overdueAssets.map(asset => (
                    <div key={asset.id} className="p-4 hover:bg-slate-50 flex gap-3 items-start"><div className="p-2 bg-red-100 text-red-600 rounded-lg"><AlertTriangle size={16} /></div><div className="flex-1"><p className="text-xs text-slate-800"><b>{asset.name}</b> perlu diinspeksi.</p><button onClick={() => { setFormPrefill({ itemName: asset.name, category: asset.category, location: asset.location, equipmentType: asset.equipmentType }); navigateTo('new'); setShowNotifications(false); }} className="mt-2 text-[10px] text-orange-600 font-bold hover:underline">Inspeksi Sekarang</button></div></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <Dashboard records={records} districts={districts} assets={assets} onInspectAsset={(asset) => { setFormPrefill({ itemName: asset.name, category: asset.category, location: asset.location, equipmentType: asset.equipmentType }); navigateTo('new'); }} />}
            {activeTab === 'history' && <InspectionList records={records} />}
            {activeTab === 'new' && <NewInspectionForm onAdd={addNewRecord} prefill={formPrefill} equipmentTypes={equipmentTypes} assets={assets} inspectorName={currentUser.fullName} />}
            {activeTab === 'manage_assets' && (
              <AssetManagement 
                assets={assets} onAdd={(a:any) => setAssets([...assets, { id: `AST-${Math.floor(1000 + Math.random() * 9000)}`, ...a }])} 
                onUpdate={(id, up) => setAssets(assets.map(a => a.id === id ? { ...a, ...up } : a))} 
                onDelete={(id) => { if (confirm('Hapus?')) setAssets(assets.filter(a => a.id !== id)); }} 
                onBulkAdd={(data:any) => setAssets([...assets, ...data.map((d:any) => ({ id: `AST-${Math.floor(Math.random() * 100000)}`, ...d }))])} 
                equipmentTypes={equipmentTypes} 
              />
            )}
            {activeTab === 'manage_users' && currentUser.role === UserRole.ADMIN && (
              <UserManagement users={users} onAdd={handleAddUser} onUpdate={handleUpdateUser} onDelete={handleDeleteUser} onBulkAdd={handleBulkAddUsers} />
            )}
            {activeTab === 'settings' && (
              <SettingsManagement districts={districts} onAddDistrict={(d:any) => setDistricts([...districts, d])} onUpdateDistrict={(o, n) => setDistricts(districts.map(d => d === o ? n : d))} onDeleteDistrict={(d) => setDistricts(districts.filter(x => x !== d))} equipmentTypes={equipmentTypes} onAddEquipmentType={(t:any) => setEquipmentTypes([...equipmentTypes, t])} onUpdateEquipmentType={(o, n) => setEquipmentTypes(equipmentTypes.map(t => t === o ? n : t))} onDeleteEquipmentType={(t) => setEquipmentTypes(equipmentTypes.filter(x => x !== t))} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const AssetManagement = ({ 
  assets, 
  onAdd, 
  onUpdate, 
  onDelete,
  onBulkAdd,
  equipmentTypes
}: any) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [formData, setFormData] = useState({ name: '', category: InspectionCategory.SARANA, location: '', inspectionPeriod: InspectionPeriod.BULANAN, equipmentType: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) onUpdate(editingId, formData);
    else onAdd(formData);
    setIsAdding(false);
    setEditingId(null);
  };

  const filteredAssets = assets.filter((a:any) => filterCategory === 'All' || a.category === filterCategory);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3"><Package size={20} className="text-orange-600" /><h3 className="text-lg font-bold text-slate-800">Master Aset</h3></div>
          <div className="flex gap-2">
            <select className="bg-slate-50 border border-slate-200 rounded-lg text-xs px-3 py-2" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}><option value="All">Semua Kategori</option>{Object.values(InspectionCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}</select>
            <button onClick={() => { setIsAdding(true); setEditingId(null); setFormData({ name: '', category: InspectionCategory.SARANA, location: '', inspectionPeriod: InspectionPeriod.BULANAN, equipmentType: '' }); }} className="bg-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-orange-700"><Plus size={16} /> Tambah</button>
          </div>
        </div>
        {(isAdding || editingId) && (
          <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-8 space-y-4 shadow-inner animate-in fade-in slide-in-from-top-2">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <input required type="text" placeholder="Nama Aset" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="px-3 py-2 border rounded-lg text-sm" />
              <select className="px-3 py-2 border rounded-lg text-sm" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value as any})}>{Object.values(InspectionCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}</select>
              <input required type="text" placeholder="Lokasi" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="px-3 py-2 border rounded-lg text-sm" />
              <select className="px-3 py-2 border rounded-lg text-sm" value={formData.inspectionPeriod} onChange={(e) => setFormData({...formData, inspectionPeriod: e.target.value as any})}>{Object.values(InspectionPeriod).map(p => <option key={p} value={p}>{p}</option>)}</select>
            </div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 text-sm font-bold">Batal</button><button type="submit" className="bg-orange-600 text-white px-6 py-2 rounded-lg font-bold text-sm">Simpan</button></div>
          </form>
        )}
        <div className="overflow-hidden border border-slate-100 rounded-lg shadow-sm"><table className="w-full text-left"><thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500"><tr><th className="px-6 py-4">Nama</th><th className="px-6 py-4">Kategori</th><th className="px-6 py-4">Lokasi</th><th className="px-6 py-4 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-slate-100">
          {filteredAssets.map((a:any) => (<tr key={a.id} className="hover:bg-slate-50 text-sm"><td className="px-6 py-4"><b>{a.name}</b><div className="text-[10px] text-slate-400 font-mono">{a.id}</div></td><td className="px-6 py-4">{a.category}</td><td className="px-6 py-4">{a.location}</td><td className="px-6 py-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => { setEditingId(a.id); setFormData({ ...a }); }} className="p-1.5 text-slate-400 hover:text-orange-600"><Edit2 size={16} /></button><button onClick={() => onDelete(a.id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button></div></td></tr>))}
        </tbody></table></div>
      </div>
    </div>
  );
};

const SettingsManagement = ({ districts, onAddDistrict, onUpdateDistrict, onDeleteDistrict, equipmentTypes, onAddEquipmentType, onUpdateEquipmentType, onDeleteEquipmentType }: any) => {
  const [activeSubTab, setActiveSubTab] = useState<'districts' | 'equipment'>('districts');
  const ManagementList = ({ title, items, onAdd, onUpdate, onDelete, placeholder, icon: Icon }: any) => {
    const [val, setVal] = useState('');
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Icon size={20} className="text-orange-600" /> {title}</h3>
        <div className="flex gap-2 mb-6"><input type="text" placeholder={placeholder} value={val} onChange={(e) => setVal(e.target.value)} className="flex-1 px-4 py-2 bg-slate-50 border rounded-lg text-sm" /><button onClick={() => { onAdd(val); setVal(''); }} className="bg-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2"><Plus size={18} /> Tambah</button></div>
        <div className="overflow-hidden border border-slate-100 rounded-lg"><table className="w-full text-left text-sm"><tbody className="divide-y divide-slate-100">{items.map((item: any) => (<tr key={item} className="hover:bg-slate-50"><td className="px-6 py-3">{item}</td><td className="px-6 py-3 text-right"><button onClick={() => onDelete(item)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={18} /></button></td></tr>))}</tbody></table></div>
      </div>
    );
  };
  return (
    <div className="space-y-6">
      <div className="flex border-b border-slate-200 gap-6 mb-2"><button onClick={() => setActiveSubTab('districts')} className={`pb-3 text-sm font-bold border-b-2 ${activeSubTab === 'districts' ? 'border-orange-600 text-orange-600' : 'border-transparent text-slate-400'}`}>Distrik</button><button onClick={() => setActiveSubTab('equipment')} className={`pb-3 text-sm font-bold border-b-2 ${activeSubTab === 'equipment' ? 'border-orange-600 text-orange-600' : 'border-transparent text-slate-400'}`}>Tipe Peralatan</button></div>
      {activeSubTab === 'districts' ? <ManagementList title="Kelola Distrik" items={districts} onAdd={onAddDistrict} onDelete={onDeleteDistrict} placeholder="Distrik baru..." icon={MapPin} /> : <ManagementList title="Kelola Sub-Kategori Peralatan" items={equipmentTypes} onAdd={onAddEquipmentType} onDelete={onDeleteEquipmentType} placeholder="Tipe peralatan baru..." icon={Truck} />}
    </div>
  );
};
