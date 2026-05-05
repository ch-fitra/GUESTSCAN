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
    ArrowRight,
    Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const CheckIn = () => {
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [status, setStatus] = useState(null);
    const [history, setHistory] = useState([]);
    const [purpose, setPurpose] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [guestInfo, setGuestInfo] = useState(JSON.parse(localStorage.getItem('guest_info')));
    const navigate = useNavigate();
    const masterToken = searchParams.get('token');

    useEffect(() => {
        if (!masterToken) {
            navigate('/register');
            return;
        }

        if (guestInfo) {
            setShowForm(true);
            setLoading(false);
            fetchHistory();
        } else {
            // Redirect to login if no guest info
            navigate(`/guest/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        }
    }, [masterToken, guestInfo]);

    const handleCheckInSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await api.post('/self-scan', { 
                guest_id: guestInfo.id,
                master_token: masterToken,
                purpose: purpose 
            });
            setStatus({ type: 'success', message: response.data.message });
            setShowForm(false);
            fetchHistory();
        } catch (err) {
            if (err.response?.status === 409) {
                setStatus({ type: 'info', message: err.response.data.message });
                setShowForm(false);
            } else {
                setStatus({ type: 'error', message: err.response?.data?.message || 'Gagal melakukan absen.' });
            }
            fetchHistory();
        } finally {
            setSubmitting(false);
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

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
                <Loader2 className="animate-spin text-primary-600" size={48} />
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
                        onClick={() => { localStorage.removeItem('guest_info'); navigate('/guest/login'); }}
                        className="text-red-500 p-2 hover:bg-red-50 rounded-xl"
                    >
                        <LogOut size={20} />
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {showForm ? (
                        <motion.div 
                            key="form"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[32px] p-10 border border-slate-100 shadow-xl"
                        >
                            <div className="mb-8">
                                <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Form Kehadiran</h2>
                                <p className="text-slate-500 font-medium">Satu langkah lagi untuk mencatat kunjungan Anda.</p>
                            </div>

                            <form onSubmit={handleCheckInSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-black text-[#0F172A] uppercase tracking-[0.2em] mb-3 px-1">Keperluan Kunjungan Hari Ini</label>
                                    <div className="relative group">
                                        <Briefcase className="absolute left-4 top-4 text-slate-400 group-focus-within:text-primary-600" size={18} />
                                        <textarea 
                                            required value={purpose}
                                            onChange={(e) => setPurpose(e.target.value)}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-bold text-[#0F172A]"
                                            rows="3" placeholder="Contoh: Meeting Proyek, Koordinasi Teknis, dll"
                                        ></textarea>
                                    </div>
                                </div>

                                <button 
                                    type="submit" disabled={submitting}
                                    className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all flex items-center justify-center gap-3"
                                >
                                    {submitting ? <Loader2 className="animate-spin" size={24} /> : (
                                        <>
                                            <span>Konfirmasi Kehadiran</span>
                                            <CheckCircle2 size={20} />
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    ) : status && (
                        <motion.div 
                            key="status"
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className={`rounded-[32px] p-10 border shadow-2xl flex flex-col items-center text-center bg-white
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
                            <p className="text-slate-500 font-medium">{status.message}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* History Section */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <History className="text-[#0F172A]" size={24} />
                        <h3 className="text-xl font-black text-[#0F172A]">Riwayat Kunjungan</h3>
                    </div>

                    <div className="space-y-4">
                        {history.length === 0 ? (
                            <div className="bg-white p-12 rounded-[32px] border border-dashed border-slate-200 text-center text-slate-400">
                                Belum ada riwayat kunjungan.
                            </div>
                        ) : (
                            history.map((scan) => (
                                <div key={scan.id} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center">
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
                                    <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">Hadir</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckIn;
