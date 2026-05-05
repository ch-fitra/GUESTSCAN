import React, { useState, useEffect } from 'react';
import { 
    Users, 
    UserCheck, 
    Calendar, 
    History, 
    ArrowUpRight, 
    ArrowDownRight,
    Loader2,
    Search,
    QrCode
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const AdminDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const response = await api.get('/admin/dashboard');
                setSummary(response.data);
            } catch (err) {
                console.error('Error fetching admin summary:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin text-primary-600" size={32} />
            </div>
        );
    }

    const stats = [
        { title: 'Total Event', value: summary?.total_events || 0, icon: Calendar, color: 'primary' },
        { title: 'Total User', value: summary?.total_users || 0, icon: Users, color: 'emerald' },
        { title: 'Total Kehadiran', value: summary?.total_attendance || 0, icon: History, color: 'blue' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-1">Admin Dashboard</h2>
                    <p className="text-slate-400 font-medium">Pantau statistik kehadiran tamu secara real-time.</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                    <Link 
                        to="/admin/scan"
                        className="flex items-center gap-3 px-6 py-3 bg-primary-600 text-white rounded-2xl font-black shadow-lg shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95"
                    >
                        <QrCode size={20} />
                        <span>Buka Kamera Scan</span>
                    </Link>
                    <div className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                        <Calendar size={20} className="text-primary-600" />
                        <span className="font-black text-slate-700">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-50 rounded-full blur-3xl -mr-12 -mt-12 transition-all group-hover:scale-150`}></div>
                            
                            <div className="relative z-10">
                                <div className={`w-14 h-14 bg-${stat.color}-50 text-${stat.color}-600 rounded-2xl flex items-center justify-center mb-6`}>
                                    <Icon size={28} />
                                </div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{stat.title}</p>
                                <p className="text-4xl font-black text-[#0F172A]">{stat.value}</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Recent Table */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="text-xl font-black text-[#0F172A]">Kehadiran Terbaru</h3>
                    <button className="text-primary-600 font-bold text-sm hover:underline">Lihat Semua</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Instansi</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu Hadir</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {summary?.recent_attendance?.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-10 text-center text-slate-400 font-medium italic">Belum ada data kehadiran hari ini.</td>
                                </tr>
                            ) : (
                                summary?.recent_attendance?.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/30 transition-all">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-black text-sm uppercase">
                                                    {log.user?.name ? log.user.name.charAt(0) : '?'}
                                                </div>
                                                <div>
                                                    <p className="text-[#0F172A] font-bold text-sm">{log.user?.name || 'Unknown User'}</p>
                                                    <p className="text-slate-400 text-xs font-medium">{log.user?.email || '-'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <p className="text-slate-600 font-bold text-sm">{log.user?.institution || '-'}</p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-slate-900 font-bold text-sm">{new Date(log.verified_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                                                <span className="text-slate-400 text-xs font-medium">{new Date(log.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">TERVERIFIKASI</span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
