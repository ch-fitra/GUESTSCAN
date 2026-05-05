import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Calendar, 
    Clock, 
    QrCode, 
    History, 
    CheckCircle2, 
    XCircle,
    ArrowRight,
    Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const UserDashboard = () => {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasAttendedToday, setHasAttendedToday] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/user/my-attendance');
                setAttendance(response.data);
                
                // Check if attended today
                const today = new Date().toISOString().split('T')[0];
                const attended = response.data.some(log => log.verified_at.startsWith(today));
                setHasAttendedToday(attended);
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin text-primary-600" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-4xl">
            {/* Today's Status Hero */}
            <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`rounded-[32px] p-8 text-white relative overflow-hidden shadow-2xl ${
                    hasAttendedToday ? 'bg-emerald-600 shadow-emerald-200/50' : 'bg-[#0F172A] shadow-slate-200'
                }`}
            >
                <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                
                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h2 className="text-3xl font-black mb-2">Halo, {user.name}!</h2>
                            <p className="text-white/70 font-medium mb-6 leading-relaxed max-w-md">
                                {hasAttendedToday 
                                    ? 'Anda sudah tercatat hadir hari ini. Terima kasih atas kunjungan Anda!' 
                                    : 'Anda belum mencatat kehadiran hari ini. Silakan tunjukkan QR Code Anda kepada petugas.'}
                            </p>
                            
                            <div className="flex flex-wrap gap-4">
                                <div className="bg-white/10 px-4 py-2 rounded-xl flex items-center gap-2 border border-white/10">
                                    {hasAttendedToday ? <CheckCircle2 size={18} className="text-emerald-300" /> : <XCircle size={18} className="text-slate-400" />}
                                    <span className="font-bold text-sm">Status Hari Ini</span>
                                </div>
                                <div className="bg-white/10 px-4 py-2 rounded-xl flex items-center gap-2 border border-white/10">
                                    <Calendar size={18} className="text-white/60" />
                                    <span className="font-bold text-sm">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[28px] border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Kehadiran</p>
                        <p className="text-4xl font-black text-[#0F172A]">{attendance.length}</p>
                    </div>
                    <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center">
                        <History size={32} />
                    </div>
                </div>
                
                <div className="bg-white p-8 rounded-[28px] border border-slate-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-primary-100 transition-all" onClick={() => navigate('/user/my-attendance')}>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Terakhir Berkunjung</p>
                        <p className="text-xl font-black text-[#0F172A]">
                            {attendance.length > 0 ? new Date(attendance[0].verified_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
                        </p>
                        <p className="text-xs text-primary-600 font-bold flex items-center gap-1 mt-1 group-hover:gap-2 transition-all">
                            Lihat semua riwayat <ArrowRight size={14} />
                        </p>
                    </div>
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                        <Clock size={32} />
                    </div>
                </div>
            </div>

            {/* Recent Attendance Preview */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-black text-[#0F172A]">Kehadiran Terbaru</h3>
                    <History size={20} className="text-slate-300" />
                </div>

                <div className="space-y-3">
                    {attendance.length === 0 ? (
                        <div className="bg-white p-12 rounded-[32px] border border-dashed border-slate-200 text-center text-slate-400">
                            Belum ada riwayat kehadiran.
                        </div>
                    ) : (
                        attendance.slice(0, 3).map((log) => (
                            <motion.div 
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                key={log.id} 
                                className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex items-center justify-between group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center group-hover:bg-primary-50 group-hover:text-primary-500 transition-all">
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-[#0F172A]">{log.event ? log.event.name : 'Event'}</p>
                                        <div className="flex items-center gap-2 text-xs text-[#64748B] font-bold">
                                            <span>{new Date(log.verified_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                            <Clock size={12} />
                                            <span>{new Date(log.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                </div>
                                <span className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">TERVERIFIKASI</span>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
