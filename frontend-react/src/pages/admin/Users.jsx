import React, { useState, useEffect } from 'react';
import { 
    Users as UsersIcon, 
    Search, 
    Plus, 
    Edit2, 
    Trash2, 
    MoreVertical,
    Loader2,
    Building,
    Mail,
    Phone,
    Shield,
    CheckCircle,
    XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    
    // UI States
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        institution: '',
        status: 'active'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (err) {
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingUser) {
                await api.put(`/admin/users/${editingUser.id}`, formData);
            } else {
                await api.post('/admin/users', formData);
            }
            setShowModal(false);
            fetchUsers();
            resetForm();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyimpan user');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus user ini?')) return;
        try {
            await api.delete(`/admin/users/${id}`);
            fetchUsers();
        } catch (err) {
            alert('Gagal menghapus user');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            phone: '',
            institution: '',
            status: 'active'
        });
        setEditingUser(null);
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.institution && u.institution.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-1">Data User</h2>
                    <p className="text-slate-400 font-medium">Kelola data tamu dan admin dalam sistem.</p>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="bg-primary-600 text-white px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all active:scale-95"
                >
                    <Plus size={20} />
                    TAMBAH USER
                </button>
            </div>

            {/* Filter & Search */}
            <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex items-center gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                    <input 
                        type="text" 
                        placeholder="Cari nama, email, atau instansi..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identitas User</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kontak & Instansi</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan="4" className="py-20 text-center"><Loader2 className="animate-spin text-primary-600 mx-auto" size={40} /></td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan="4" className="py-20 text-center text-slate-400 italic">Tidak ada user ditemukan.</td></tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-slate-50/30 transition-all group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center font-black text-lg">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-[#0F172A] font-black text-sm">{user.name}</p>
                                                    <div className="flex items-center gap-1.5 text-slate-400">
                                                        <Mail size={12} />
                                                        <span className="text-xs font-medium">{user.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-slate-600">
                                                    <Building size={14} className="text-slate-300" />
                                                    <span className="text-sm font-bold">{user.institution || '-'}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-slate-400">
                                                    <Phone size={14} className="text-slate-300" />
                                                    <span className="text-xs font-medium">{user.phone || '-'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                                user.status === 'active' 
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                                : 'bg-slate-100 text-slate-400 border-slate-200'
                                            }`}>
                                                {user.status === 'active' ? 'AKTIF' : 'NONAKTIF'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => { setEditingUser(user); setFormData(user); setShowModal(true); }}
                                                    className="p-3 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(user.id)}
                                                    className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal - Unified for Add/Edit */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
                        ></motion.div>
                        
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl relative z-10 overflow-hidden"
                        >
                            <div className="p-10">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-2xl font-black text-[#0F172A]">{editingUser ? 'Edit Data User' : 'Tambah User Baru'}</h3>
                                        <p className="text-slate-400 font-medium">Lengkapi informasi profil user di bawah.</p>
                                    </div>
                                    <button onClick={() => setShowModal(false)} className="text-slate-300 hover:text-slate-500"><XCircle size={32} /></button>
                                </div>

                                <form onSubmit={handleSave} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                                            <input 
                                                type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                                            <input 
                                                type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instansi</label>
                                            <input 
                                                type="text" value={formData.institution} onChange={(e) => setFormData({...formData, institution: e.target.value})}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">No. HP</label>
                                            <input 
                                                type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                            />
                                        </div>
                                    </div>

                                    {!editingUser && (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                                            <input 
                                                type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status Akun</label>
                                        <select 
                                            value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A] appearance-none"
                                        >
                                            <option value="active">Aktif</option>
                                            <option value="inactive">Nonaktif</option>
                                        </select>
                                    </div>

                                    <button 
                                        type="submit" disabled={loading}
                                        className="w-full bg-primary-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-primary-200 transition-all flex items-center justify-center gap-3 disabled:opacity-70 mt-4"
                                    >
                                        {loading ? <Loader2 className="animate-spin" /> : 'SIMPAN DATA USER'}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminUsers;
