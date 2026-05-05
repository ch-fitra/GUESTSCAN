import React, { useState, useEffect } from 'react';
import { 
    Plus, 
    Search, 
    Pencil, 
    Trash2, 
    Loader2, 
    X,
    UserPlus,
    Save,
    MoreHorizontal,
    QrCode,
    Phone,
    Building2,
    Calendar,
    ChevronRight,
    ChevronLeft,
    Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Guests = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingGuest, setEditingGuest] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        institution: '',
        purpose: '',
        guest_code: ''
    });

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/guests?search=${search}`);
            setGuests(response.data);
        } catch (err) {
            console.error('Error fetching guests:', err);
        } finally {
            setLoading(false);
        }
    };

    const openModal = (guest = null) => {
        if (guest) {
            setEditingGuest(guest);
            setFormData({
                name: guest.name,
                phone: guest.phone,
                institution: guest.institution,
                purpose: guest.purpose || '',
                guest_code: guest.guest_code
            });
        } else {
            setEditingGuest(null);
            setFormData({
                name: '',
                phone: '',
                institution: '',
                purpose: '',
                guest_code: 'GST-' + Math.random().toString(36).substr(2, 6).toUpperCase()
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingGuest) {
                await api.put(`/guests/${editingGuest.id}`, formData);
            } else {
                await api.post('/guests', formData);
            }
            setShowModal(false);
            fetchGuests();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyimpan data');
        } finally {
            setLoading(false);
        }
    };

    const deleteGuest = async (id) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus data tamu ini?')) {
            try {
                await api.delete(`/guests/${id}`);
                fetchGuests();
            } catch (err) {
                alert('Gagal menghapus tamu');
            }
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="space-y-8 font-['Outfit']"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Database Tamu</h2>
                    <p className="text-[#64748B] text-lg">Kelola daftar tamu dan generate kode QR otomatis.</p>
                </div>
                <button 
                    onClick={() => openModal()}
                    className="flex items-center gap-2 bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-primary-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>Registrasi Tamu Baru</span>
                </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Cari berdasarkan nama, instansi, atau kode tamu..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && fetchGuests()}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-medium text-[#0F172A]"
                    />
                </div>
                <button 
                    onClick={fetchGuests}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                >
                    Cari Data
                </button>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 border-b border-slate-50">
                            <tr>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Kode & Info Utama</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Kontak & Instansi</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Kunjungan</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em] text-right">Manajemen</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="animate-spin text-primary-600" size={40} />
                                            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Menarik Data...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : guests.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4 text-slate-300">
                                            <Users size={64} />
                                            <p className="text-slate-400 font-bold text-lg tracking-tight">Tidak ada tamu ditemukan</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                guests.map((guest) => (
                                    <tr key={guest.id} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center font-black text-xs shrink-0 border border-primary-100 shadow-sm">
                                                    {guest.guest_code.split('-')[1] || 'GST'}
                                                </div>
                                                <div>
                                                    <div className="font-black text-[#0F172A] text-lg">{guest.name}</div>
                                                    <div className="flex items-center gap-1.5 text-[#64748B] font-bold text-xs uppercase tracking-wider">
                                                        <QrCode size={12} />
                                                        {guest.guest_code}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2 text-sm text-[#0F172A] font-bold">
                                                    <Phone size={14} className="text-slate-400" />
                                                    {guest.phone}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-[#64748B] font-medium">
                                                    <Building2 size={14} className="text-slate-400" />
                                                    {guest.institution}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="max-w-[200px]">
                                                <p className="text-sm text-[#64748B] font-medium line-clamp-1 italic">"{guest.purpose || 'Kunjungan Umum'}"</p>
                                                <div className="flex items-center gap-2 mt-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                                    <Calendar size={12} />
                                                    Terdaftar {new Date(guest.created_at).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => openModal(guest)}
                                                    className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => deleteGuest(guest.id)}
                                                    className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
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
                {/* Pagination Placeholder */}
                <div className="px-8 py-6 border-t border-slate-50 flex items-center justify-between">
                    <p className="text-sm font-bold text-[#64748B]">Menampilkan {guests.length} tamu</p>
                    <div className="flex gap-2">
                        <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 cursor-not-allowed transition-all"><ChevronLeft size={20} /></button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-100 text-[#0F172A] hover:bg-slate-50 transition-all"><ChevronRight size={20} /></button>
                    </div>
                </div>
            </div>

            {/* Premium Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-md"
                        ></motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white w-full max-w-2xl rounded-[32px] shadow-[0_30px_100px_rgba(0,0,0,0.2)] overflow-hidden relative z-10 border border-white/20"
                        >
                            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
                                        {editingGuest ? <Pencil size={24} /> : <UserPlus size={24} />}
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-[#0F172A] tracking-tight">
                                            {editingGuest ? 'Edit Informasi Tamu' : 'Registrasi Tamu Baru'}
                                        </h3>
                                        <p className="text-[#64748B] font-medium text-sm">Lengkapi data tamu secara akurat.</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowModal(false)} className="w-12 h-12 flex items-center justify-center bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-[#0F172A] shadow-sm transition-all">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="col-span-2">
                                        <div className="bg-primary-50/50 border border-primary-100 p-4 rounded-2xl flex items-center justify-between">
                                            <span className="text-xs font-black text-primary-600 uppercase tracking-widest">Auto-Generated Guest Code</span>
                                            <span className="text-primary-900 font-black tracking-tighter text-xl">{formData.guest_code}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-black text-[#0F172A] uppercase tracking-wider mb-2 px-1">Nama Lengkap</label>
                                        <input 
                                            type="text" required value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                            placeholder="Ex: John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-black text-[#0F172A] uppercase tracking-wider mb-2 px-1">Nomor Handphone</label>
                                        <input 
                                            type="text" required value={formData.phone}
                                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                            placeholder="0812..."
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-black text-[#0F172A] uppercase tracking-wider mb-2 px-1">Instansi / Perusahaan</label>
                                        <input 
                                            type="text" required value={formData.institution}
                                            onChange={(e) => setFormData({...formData, institution: e.target.value})}
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                            placeholder="Nama organisasi tamu"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-black text-[#0F172A] uppercase tracking-wider mb-2 px-1">Tujuan Kunjungan</label>
                                        <textarea 
                                            value={formData.purpose}
                                            onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                            rows="3" placeholder="Deskripsikan keperluan kunjungan..."
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="mt-10 flex gap-4">
                                    <button 
                                        type="button" onClick={() => setShowModal(false)}
                                        className="flex-1 py-5 bg-slate-100 text-slate-700 rounded-[20px] font-black hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
                                    >
                                        Batal
                                    </button>
                                    <button 
                                        type="submit" disabled={loading}
                                        className="flex-[2] py-5 bg-primary-600 text-white rounded-[20px] font-black hover:bg-primary-700 shadow-xl shadow-primary-200 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                                    >
                                        {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                        <span>Simpan Data</span>
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Guests;
