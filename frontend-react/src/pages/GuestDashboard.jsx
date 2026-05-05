import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    User, 
    History, 
    Calendar, 
    Clock, 
    LogOut, 
    QrCode, 
    ArrowRight,
    MapPin,
    ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const GuestDashboard = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const guestInfo = JSON.parse(localStorage.getItem('guest_info'));
    const navigate = useNavigate();

    useEffect(() => {
        if (!guestInfo) {
            navigate('/guest/login');
            return;
        }
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await api.get(`/guests/history/${guestInfo.id}`);
            setHistory(response.data);
        } catch (err) {
            console.error('Error fetching history:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('guest_info');
        localStorage.removeItem('token');
        navigate('/guest/login');
    };

    if (!guestInfo) return null;

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-['Outfit'] pb-20">
            {/* Header */}
            <div className="bg-white border-b border-slate-100 p-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-primary-200">
                        {guestInfo.name.charAt(0)}
                    </div>
                    <div>
                        <p className="font-black text-[#0F172A] text-lg leading-tight">{guestInfo.name}</p>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{guestInfo.institution}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="text-red-500 p-3 hover:bg-red-50 rounded-2xl transition-all">
                    <LogOut size={24} />
                </button>
            </div>

            <div className="p-6 max-w-2xl mx-auto space-y-8 mt-4">
                {/* Hero / Instructions */}
                <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-[#0F172A] rounded-[32px] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-200"
                >
                    <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-primary-500/20 rounded-full blur-3xl"></div>
                    <div className="relative z-10">
                        <h2 className="text-2xl font-black mb-2">Halo, {guestInfo.name}!</h2>
                        <p className="text-slate-300 font-medium mb-8 leading-relaxed">
                            Silakan tunjukkan QR Code Anda atau scan QR Code di meja resepsionis untuk mencatat kehadiran Anda hari ini.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button 
                                onClick={() => navigate('/guest/scan')}
                                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                            >
                                <QrCode size={20} />
                                <span>Buka Kamera Scan</span>
                            </button>
                            <div className="bg-white/10 px-6 py-4 rounded-2xl flex items-center gap-3 border border-white/10">
                                <ShieldCheck className="text-emerald-400" size={20} />
                                <span className="font-bold text-sm">Akun Terverifikasi</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats / Status */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Kunjungan</p>
                        <p className="text-3xl font-black text-[#0F172A]">{history.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kunjungan Terakhir</p>
                        <p className="text-sm font-black text-primary-600">
                            {history.length > 0 ? new Date(history[0].scanned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
                        </p>
                    </div>
                </div>

                {/* Recent History */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black text-[#0F172A]">Riwayat Kunjungan</h3>
                        <History size={20} className="text-slate-300" />
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="py-10 text-center"><Loader2 className="animate-spin text-primary-600 mx-auto" size={32} /></div>
                        ) : history.length === 0 ? (
                            <div className="bg-white p-12 rounded-[32px] border border-dashed border-slate-200 text-center text-slate-400">
                                Belum ada riwayat kunjungan.
                            </div>
                        ) : (
                            history.map((scan) => (
                                <motion.div 
                                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                    key={scan.id} 
                                    className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-primary-100 transition-all"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center group-hover:bg-primary-50 group-hover:text-primary-500 transition-all">
                                            <Calendar size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#0F172A]">{new Date(scan.scanned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                            <div className="flex items-center gap-2 text-xs text-[#64748B] font-bold">
                                                <Clock size={12} />
                                                <span>{new Date(scan.scanned_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">Hadir</span>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Nav Simulation for Guest */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 flex items-center justify-around z-30">
                <button onClick={() => navigate('/guest/dashboard')} className="flex flex-col items-center gap-1 text-primary-600">
                    <LayoutDashboard size={20} />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Beranda</span>
                </button>
                <button onClick={() => navigate('/guest/scan')} className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-200 -mt-10 border-4 border-[#F8FAFC]">
                    <QrCode size={24} />
                </button>
                <button onClick={() => navigate('/guest/dashboard')} className="flex flex-col items-center gap-1 text-slate-300">
                    <User size={20} />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Profil</span>
                </button>
            </div>
        </div>
    );
};

// Simplified icon import for this file
import { LayoutDashboard, Loader2 } from 'lucide-react';

export default GuestDashboard;
