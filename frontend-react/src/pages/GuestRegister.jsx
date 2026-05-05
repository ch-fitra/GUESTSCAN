import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Phone, Building2, Briefcase, Loader2, QrCode, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { motion } from 'framer-motion';

const GuestRegister = () => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        institution: '',
        purpose: ''
    });
    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/guests/register', formData);
            if (response.data.success) {
                setSuccessData(response.data.guest);
                // Save guest info for "login" simulation
                localStorage.setItem('guest_info', JSON.stringify(response.data.guest));
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    if (successData) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit']">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="bg-white w-full max-w-md rounded-[32px] shadow-xl border border-emerald-100 p-10 text-center"
                >
                    <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
                        <QrCode size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-2">Berhasil Terdaftar!</h2>
                    <p className="text-slate-500 mb-8 font-medium">Selamat datang, {successData.name}. Gunakan aplikasi untuk scan QR di meja resepsionis.</p>
                    
                    <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Kode Akses Anda</p>
                        <p className="text-2xl font-black text-primary-600 tracking-tighter">{successData.guest_code}</p>
                    </div>

                    <button 
                        onClick={() => navigate('/guest/scan')}
                        className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all flex items-center justify-center gap-3"
                    >
                        <span>Mulai Scan Kehadiran</span>
                        <ArrowLeft size={20} className="rotate-180" />
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit'] relative overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[120px]"></div>
            
            <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white w-full max-w-xl rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
                <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
                            <UserPlus size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Pendaftaran Tamu</h1>
                            <p className="text-slate-500 font-medium text-sm">Silakan isi data diri Anda.</p>
                        </div>
                    </div>
                    <Link to="/login" className="text-slate-400 hover:text-primary-600 font-bold text-sm">Panel Admin</Link>
                </div>

                <form onSubmit={handleSubmit} className="p-10 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Nama Lengkap</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <input 
                                    type="text" required value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    placeholder="Nama Anda"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Nomor Handphone</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <input 
                                    type="text" required value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    placeholder="0812..."
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Instansi</label>
                            <div className="relative group">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <input 
                                    type="text" required value={formData.institution}
                                    onChange={(e) => setFormData({...formData, institution: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    placeholder="Nama Perusahaan"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Tujuan Kunjungan</label>
                            <div className="relative group">
                                <Briefcase className="absolute left-4 top-4 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <textarea 
                                    value={formData.purpose}
                                    onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    rows="3" placeholder="Contoh: Meeting Proyek, Interview, dll"
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    <button 
                        type="submit" disabled={loading}
                        className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-600/20 hover:bg-primary-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-lg"
                    >
                        {loading ? <Loader2 className="animate-spin" size={24} /> : (
                            <>
                                <span>Daftar Sekarang</span>
                                <ArrowLeft size={20} className="rotate-180" />
                            </>
                        )}
                    </button>
                </form>
                
                <div className="p-8 bg-slate-50 text-center">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Guest Attendance Management System</p>
                </div>
            </motion.div>
        </div>
    );
};

export default GuestRegister;
