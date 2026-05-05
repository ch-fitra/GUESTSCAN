import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Phone, Building2, Mail, Lock, Loader2, QrCode, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { motion } from 'framer-motion';

const GuestRegister = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        institution: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/guests/register', formData);
            if (response.data.success) {
                const { token, user } = response.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                navigate('/user/dashboard');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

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
                            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Buat Akun Tamu</h1>
                            <p className="text-slate-500 font-medium text-sm">Daftar untuk mulai melakukan absen mandiri.</p>
                        </div>
                    </div>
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
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <input 
                                    type="email" required value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    placeholder="email@anda.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-2 px-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                <input 
                                    type="password" required value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                    placeholder="••••••••"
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
                    </div>

                    <button 
                        type="submit" disabled={loading}
                        className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all flex items-center justify-center gap-3 text-lg"
                    >
                        {loading ? <Loader2 className="animate-spin" size={24} /> : (
                            <>
                                <span>Daftar Sekarang</span>
                                <ArrowLeft size={20} className="rotate-180" />
                            </>
                        )}
                    </button>

                    <p className="text-center text-slate-500 font-medium">
                        Sudah punya akun? <Link to="/guest/login" className="text-primary-600 font-black hover:underline">Login di sini</Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
};

export default GuestRegister;
