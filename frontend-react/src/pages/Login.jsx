import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Loader2, QrCode, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/login', { email, password });
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                const pendingQr = localStorage.getItem('pending_checkin_qr');
                if (pendingQr) {
                    navigate(`/checkin/${pendingQr}`);
                } else {
                    navigate('/user/dashboard');
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login gagal. Periksa kembali email dan password Anda.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit']">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-w-md w-full bg-white rounded-[40px] p-10 md:p-12 shadow-2xl shadow-slate-200/50 border border-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary-50 rounded-full blur-3xl -mr-20 -mt-20 opacity-50"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white">
                            <ShieldCheck size={24} />
                        </div>
                        <h1 className="font-black text-2xl tracking-tight text-[#0F172A]">GUEST<span className="text-primary-600">SCAN</span></h1>
                    </div>

                    <h2 className="text-3xl font-black text-[#0F172A] mb-2">Masuk Sistem</h2>
                    <p className="text-slate-400 font-medium mb-10">Gunakan akun Anda untuk mengakses dashboard.</p>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                <input 
                                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                    placeholder="email@perusahaan.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                <input 
                                    type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-200 transition-all flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <span>Masuk Sekarang</span>
                                    <LogIn size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-relaxed text-center">
                            ⚠️ LOGIN INI TIDAK MENCATAT KEHADIRAN. UNTUK ABSENSI, SILAKAN SCAN QR ANDA PADA PETUGAS.
                        </p>
                    </div>

                    <p className="text-center mt-8 text-slate-500 font-bold text-sm">
                        Belum punya akun? <Link to="/register" className="text-primary-600 hover:underline">Daftar di sini</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
