import React, { useState, useEffect } from 'react';
import { 
    History, 
    Calendar, 
    Clock, 
    CheckCircle2, 
    Loader2,
    Info,
    MapPin
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const MyAttendance = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyLogs();
    }, []);

    const fetchMyLogs = async () => {
        try {
            const response = await api.get('/user/my-attendance');
            setLogs(response.data);
        } catch (err) {
            console.error('Error fetching my attendance:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-1">Riwayat Kehadiran</h2>
                    <p className="text-slate-400 font-medium">Daftar lengkap kunjungan Anda yang telah terverifikasi.</p>
                </div>
                <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center">
                    <History size={30} />
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center">
                    <Loader2 className="animate-spin text-primary-600 mx-auto" size={40} />
                </div>
            ) : logs.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-20 rounded-[40px] border border-dashed border-slate-200 text-center"
                >
                    <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <Calendar size={40} />
                    </div>
                    <h3 className="text-xl font-black text-[#0F172A] mb-2">Belum Ada Riwayat</h3>
                    <p className="text-slate-400 font-medium max-w-xs mx-auto">
                        Anda belum pernah melakukan verifikasi kehadiran menggunakan QR Code.
                    </p>
                </motion.div>
            ) : (
                <div className="space-y-4">
                    {logs.map((log, index) => (
                        <motion.div 
                            key={log.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-primary-100 transition-all"
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-[24px] flex items-center justify-center group-hover:bg-primary-50 group-hover:text-primary-600 transition-all">
                                    <Calendar size={28} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Event</p>
                                    <p className="text-xl font-black text-[#0F172A]">
                                        {log.event?.name || 'Event'}
                                    </p>
                                    <p className="text-sm font-bold text-slate-500 mt-1">
                                        {new Date(log.verified_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 md:gap-12">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Waktu</p>
                                    <div className="flex items-center gap-2 text-primary-600 font-black">
                                        <Clock size={16} />
                                        <span>{new Date(log.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                                    </div>
                                </div>
                                
                                <div className="bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl flex items-center gap-3 border border-emerald-100 shadow-sm shadow-emerald-100/20">
                                    <CheckCircle2 size={18} />
                                    <span className="font-black text-xs uppercase tracking-widest">VERIFIED</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <div className="bg-[#0F172A] p-8 rounded-[32px] text-white flex flex-col md:flex-row gap-8 items-center justify-between">
                <div className="flex gap-5 items-center">
                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
                        <Info size={28} className="text-primary-400" />
                    </div>
                    <div>
                        <p className="font-black text-lg">Butuh Bantuan?</p>
                        <p className="text-slate-400 text-sm font-medium">Jika terdapat ketidaksesuaian data, silakan hubungi petugas.</p>
                    </div>
                </div>
                <button className="bg-primary-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-primary-700 transition-all">
                    HUBUNGI ADMIN
                </button>
            </div>
        </div>
    );
};

export default MyAttendance;
