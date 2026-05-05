import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight, UserCircle } from 'lucide-react';
import api from '../services/api';
import { motion } from 'framer-motion';

const GuestLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const redirect = searchParams.get('redirect') || '/guest/dashboard';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/guests/login', formData);
            if (response.data.success) {
                localStorage.setItem('guest_info', JSON.stringify(response.data.guest));
                localStorage.setItem('token', response.data.token);
                navigate(redirect);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Login gagal.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit'] relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[120px]"></div>
            
            <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white w-full max-w-md rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
                <div className="p-10 text-center bg-slate-50/50">
                    <div className="w-20 h-20 bg-primary-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-200">
                        <UserCircle size={40} />
                    </div>
                    <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Login Tamu</h1>
                    <p className="text-slate-500 font-medium mt-2">Masuk untuk mencatat kehadiran Anda.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-10 space-y-6">
                    <div className="space-y-4">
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
                    </div>

                    <button 
                        type="submit" disabled={loading}
                        className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all flex items-center justify-center gap-3 text-lg"
                    >
                        {loading ? <Loader2 className="animate-spin" size={24} /> : (
                            <>
                                <span>Masuk Sekarang</span>
                                <ArrowRight size={20} />
                            </>
                        )}
                    </button>

                    <p className="text-center text-slate-500 font-medium">
                        Belum punya akun? <Link to="/register" className="text-primary-600 font-black hover:underline">Daftar di sini</Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
};

export default GuestLogin;
