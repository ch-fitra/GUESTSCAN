import React, { useState } from 'react';
import { 
    User, 
    Mail, 
    Phone, 
    Building, 
    Shield, 
    Lock,
    Loader2,
    CheckCircle2,
    Camera
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const Profile = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    
    const [formData, setFormData] = useState({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        institution: user.institution || '',
    });

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccess(false);
        try {
            const response = await api.put('/user/profile', formData);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            alert('Gagal memperbarui profil');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h2 className="text-3xl font-black text-[#0F172A] mb-1">Profil Saya</h2>
                <p className="text-slate-400 font-medium">Kelola informasi pribadi dan pengaturan akun Anda.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Side - Avatar & Summary */}
                <div className="space-y-6">
                    <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-primary-600"></div>
                        <div className="relative inline-block mb-6">
                            <div className="w-32 h-32 bg-slate-50 rounded-[40px] flex items-center justify-center text-primary-600 font-black text-4xl border-4 border-white shadow-xl">
                                {user.name?.charAt(0)}
                            </div>
                            <button className="absolute bottom-[-10px] right-[-10px] w-12 h-12 bg-white text-slate-400 rounded-2xl flex items-center justify-center shadow-lg border border-slate-50 hover:text-primary-600 transition-all">
                                <Camera size={20} />
                            </button>
                        </div>
                        <h3 className="text-xl font-black text-[#0F172A] mb-1">{user.name}</h3>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-6">{user.role}</p>
                        
                        <div className="pt-6 border-t border-slate-50 flex items-center justify-center gap-2 text-emerald-500 font-black text-xs uppercase tracking-widest">
                            <Shield size={14} />
                            <span>Akun Terverifikasi</span>
                        </div>
                    </div>

                    <div className="bg-[#0F172A] p-8 rounded-[40px] text-white">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Informasi Tambahan</p>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400 font-medium">Terdaftar Sejak</span>
                                <span className="font-bold">{new Date(user.created_at).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400 font-medium">ID QR</span>
                                <span className="font-bold text-primary-400 uppercase tracking-tighter">{user.qr_code?.split('-').pop()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="md:col-span-2">
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm"
                    >
                        <h4 className="text-[#0F172A] font-black text-xl mb-8 flex items-center gap-3">
                            <User className="text-primary-600" />
                            Informasi Personal
                        </h4>

                        <form onSubmit={handleUpdate} className="space-y-6">
                            {success && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                                    className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-2xl flex items-center gap-3 font-bold text-sm mb-6"
                                >
                                    <CheckCircle2 size={20} />
                                    Profil berhasil diperbarui!
                                </motion.div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                                        <input 
                                            type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Alamat Email</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                                        <input 
                                            type="email" value={formData.email} readOnly
                                            className="w-full bg-slate-100 border-none rounded-2xl py-4 pl-12 pr-4 font-bold text-sm text-slate-400 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instansi / Perusahaan</label>
                                    <div className="relative group">
                                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                                        <input 
                                            type="text" value={formData.institution} onChange={(e) => setFormData({...formData, institution: e.target.value})}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nomor Handphone</label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                                        <input 
                                            type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-50 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                                    <Lock size={14} />
                                    <span>Untuk mengubah password, hubungi administrator.</span>
                                </div>
                                <button 
                                    type="submit" disabled={loading}
                                    className="bg-primary-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-70 flex items-center gap-3"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : 'SIMPAN PERUBAHAN'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
