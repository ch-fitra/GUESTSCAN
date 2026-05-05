import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    History, 
    Calendar, 
    Clock, 
    User, 
    LogOut,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const CheckIn = () => {
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState(null);
    const [history, setHistory] = useState([]);
    const [guestInfo, setGuestInfo] = useState(JSON.parse(localStorage.getItem('guest_info')));
    const navigate = useNavigate();
    const masterToken = searchParams.get('token');

    useEffect(() => {
        if (!masterToken) {
            navigate('/register');
            return;
        }

        if (guestInfo) {
            processCheckIn();
            fetchHistory();
        } else {
            setLoading(false);
        }
    }, [masterToken]);

    const processCheckIn = async () => {
        setLoading(true);
        try {
            const response = await api.post('/self-scan', { 
                guest_id: guestInfo.id,
                master_token: masterToken 
            });
            setStatus({ type: 'success', message: response.data.message });
            fetchHistory();
        } catch (err) {
            if (err.response?.status === 409) {
                setStatus({ type: 'info', message: err.response.data.message });
            } else {
                setStatus({ type: 'error', message: err.response?.data?.message || 'Gagal melakukan absen.' });
            }
            fetchHistory();
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await api.get(`/guests/history/${guestInfo.id}`);
            setHistory(response.data);
        } catch (err) {
            console.error('Error fetching history:', err);
        }
    };

    const handleLogin = (e) => {
        e.preventDefault();
        // For simplicity, we redirect to register if no info
        // In a real app, we'd have a login by phone number
        navigate('/register');
    };

    if (!guestInfo) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-['Outfit']">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white w-full max-w-md rounded-[32px] shadow-2xl border border-slate-100 p-10 text-center"
                >
                    <div className="w-20 h-20 bg-primary-50 text-primary-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <User size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-4">Identifikasi Diri</h2>
                    <p className="text-slate-500 mb-8 font-medium">Silakan mendaftar atau login terlebih dahulu untuk melakukan absen otomatis.</p>
                    <button 
                        onClick={() => navigate('/register')}
                        className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all flex items-center justify-center gap-3"
                    >
                        <span>Daftar / Login Tamu</span>
                        <ArrowRight size={20} />
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-['Outfit'] p-6">
            <div className="max-w-xl mx-auto space-y-8 pb-10">
                {/* Header Profile */}
                <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center font-black">
                            {guestInfo.name.charAt(0)}
                        </div>
                        <div>
                            <p className="font-black text-[#0F172A] text-lg leading-tight">{guestInfo.name}</p>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{guestInfo.institution}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => { localStorage.removeItem('guest_info'); window.location.reload(); }}
                        className="text-red-500 p-2 hover:bg-red-50 rounded-xl"
                    >
                        <LogOut size={20} />
                    </button>
                </div>

                {/* Status Card (The Popup-like Result) */}
                <AnimatePresence>
                    {loading ? (
                        <div className="bg-white rounded-[32px] p-12 border border-slate-100 shadow-xl flex flex-col items-center text-center">
                            <Loader2 className="animate-spin text-primary-600 mb-6" size={48} />
                            <h3 className="text-xl font-bold text-[#0F172A]">Memproses Absen Anda...</h3>
                        </div>
                    ) : status && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                            className={`rounded-[32px] p-10 border shadow-2xl flex flex-col items-center text-center relative overflow-hidden bg-white
                                ${status.type === 'success' ? 'border-emerald-100' : status.type === 'info' ? 'border-blue-100' : 'border-red-100'}
                            `}
                        >
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg
                                ${status.type === 'success' ? 'bg-emerald-500 text-white shadow-emerald-200' : status.type === 'info' ? 'bg-blue-500 text-white shadow-blue-200' : 'bg-red-500 text-white shadow-red-200'}
                            `}>
                                {status.type === 'success' ? <CheckCircle2 size={40} /> : status.type === 'info' ? <Calendar size={40} /> : <AlertCircle size={40} />}
                            </div>
                            <h3 className="text-3xl font-black text-[#0F172A] mb-2">
                                {status.type === 'success' ? 'Absen Berhasil!' : status.type === 'info' ? 'Sudah Absen' : 'Terjadi Kesalahan'}
                            </h3>
                            <p className="text-slate-500 font-medium mb-0">{status.message}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Attendance History */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <History className="text-[#0F172A]" size={24} />
                        <h3 className="text-xl font-black text-[#0F172A]">Riwayat Absensi Anda</h3>
                    </div>

                    <div className="space-y-4">
                        {history.length === 0 && !loading ? (
                            <div className="bg-white p-12 rounded-[32px] border border-dashed border-slate-200 text-center text-slate-400">
                                Belum ada riwayat kehadiran.
                            </div>
                        ) : (
                            history.map((scan, index) => (
                                <motion.div 
                                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    key={scan.id}
                                    className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center">
                                            <Calendar size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#0F172A]">{new Date(scan.scanned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                            <div className="flex items-center gap-1.5 text-xs text-[#64748B] font-bold">
                                                <Clock size={12} />
                                                <span>Jam {new Date(scan.scanned_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">Hadir</span>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckIn;
