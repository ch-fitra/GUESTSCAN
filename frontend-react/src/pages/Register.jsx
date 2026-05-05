import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    User, 
    Mail, 
    Lock, 
    Phone, 
    Building, 
    ShieldCheck, 
    ArrowRight,
    Loader2,
    QrCode
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        phone: '',
        institution: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/register', formData);
            if (response.data.success) {
                const { token, user } = response.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                
                // Check if there's an event to auto-checkin
                const searchParams = new URLSearchParams(window.location.search);
                const eventCode = searchParams.get('event');
                
                if (eventCode) {
                    try {
                        // Get event details first
                        const { data: eventData } = await api.get(`/events/qr/${eventCode}`);
                        // Perform checkin
                        await api.post(`/user/events/${eventData.id}/checkin`);
                    } catch (checkinErr) {
                        console.error('Auto-checkin failed:', checkinErr);
                    }
                }

                setSuccess(true);
                setTimeout(() => navigate('/user/my-attendance'), 2000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registrasi gagal. Silakan cek data Anda.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit']">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-md w-full bg-white rounded-[32px] p-10 text-center shadow-2xl shadow-primary-100 border border-slate-50">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-[#0F172A] mb-2">Registrasi Berhasil!</h2>
                    <p className="text-slate-500 font-medium leading-relaxed mb-8">
                        Akun Anda telah dibuat. QR Code kehadiran Anda otomatis dihasilkan dan bisa dilihat di Dashboard nanti.
                    </p>
                    <div className="flex items-center justify-center gap-2 text-primary-600 font-bold">
                        <span>Masuk ke Riwayat Kehadiran</span>
                        <Loader2 className="animate-spin" size={18} />
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit']">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-w-xl w-full bg-white rounded-[40px] p-10 md:p-12 shadow-2xl shadow-slate-200/50 border border-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary-50 rounded-full blur-3xl -mr-20 -mt-20 opacity-50"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white">
                            <QrCode size={24} />
                        </div>
                        <h1 className="font-black text-2xl tracking-tight text-[#0F172A]">GUEST<span className="text-primary-600">SCAN</span></h1>
                    </div>

                    <h2 className="text-3xl font-black text-[#0F172A] mb-2">Buat Akun Baru</h2>
                    <p className="text-slate-400 font-medium mb-10">Lengkapi data untuk mendapatkan QR Code kehadiran Anda.</p>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="janes@email.com"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Konfirmasi Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="password" required value={formData.password_confirmation} onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nomor HP</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="0812..."
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Instansi</label>
                                <div className="relative group">
                                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                                    <input 
                                        type="text" value={formData.institution} onChange={(e) => setFormData({...formData, institution: e.target.value})}
                                        className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 transition-all font-bold text-[#0F172A]"
                                        placeholder="PT / Instansi"
                                    />
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-200 transition-all flex items-center justify-center gap-3 mt-4 disabled:opacity-70 active:scale-[0.98]"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={24} />
                            ) : (
                                <>
                                    <span>Daftar Sekarang</span>
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center mt-8 text-slate-500 font-bold text-sm">
                        Sudah punya akun? <Link to="/login" className="text-primary-600 hover:underline">Masuk di sini</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
