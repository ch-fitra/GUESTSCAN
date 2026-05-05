import React, { useState, useEffect } from 'react';
import { 
    Users, 
    UserCheck, 
    CalendarDays, 
    Loader2, 
    ArrowRight, 
    QrCode, 
    UserPlus, 
    ClipboardList,
    Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';

const Dashboard = () => {
    const [stats, setStats] = useState({
        total_guests: 0,
        total_present: 0,
        present_today: 0
    });
    const [recentScans, setRecentScans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, scansRes] = await Promise.all([
                api.get('/dashboard'),
                api.get('/scans')
            ]);
            setStats(statsRes.data);
            setRecentScans(scansRes.data.slice(0, 5));
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <Loader2 className="animate-spin text-primary-600" size={40} />
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div>
                <h2 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">Overview Dashboard</h2>
                <p className="text-[#64748B] mt-1 text-lg">Ringkasan aktivitas dan kehadiran tamu hari ini.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: 'Total Tamu', value: stats.total_guests, icon: Users, color: 'bg-blue-600', shadow: 'shadow-blue-200', link: '/guests' },
                    { title: 'Tamu Hadir', value: stats.total_present, icon: UserCheck, color: 'bg-emerald-600', shadow: 'shadow-emerald-200', link: '/scans' },
                    { title: 'Hadir Hari Ini', value: stats.present_today, icon: CalendarDays, color: 'bg-violet-600', shadow: 'shadow-violet-200', link: '/scans' },
                ].map((card, index) => (
                    <motion.div 
                        whileHover={{ y: -5 }}
                        key={index} 
                        className="bg-white rounded-[24px] p-8 border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] relative overflow-hidden group"
                    >
                        <div className="relative z-10 flex flex-col h-full">
                            <div className={`${card.color} text-white w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${card.shadow}`}>
                                <card.icon size={28} />
                            </div>
                            <p className="text-[#64748B] text-sm font-bold uppercase tracking-widest">{card.title}</p>
                            <h3 className="text-4xl font-black text-[#0F172A] mt-2">{card.value}</h3>
                            <Link to={card.link} className="mt-6 flex items-center gap-2 text-primary-600 font-bold text-sm">
                                <span>Detail</span>
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                        {/* Background Decoration */}
                        <div className={`absolute top-[-20px] right-[-20px] w-32 h-32 ${card.color} opacity-[0.03] rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <h3 className="text-xl font-bold text-[#0F172A]">Aksi Cepat</h3>
                    <div className="grid grid-cols-1 gap-4">
                        <QuickActionLink to="/scan" icon={QrCode} title="Scan Tamu" color="bg-primary-600" />
                        <QuickActionLink to="/guests" icon={UserPlus} title="Tambah Tamu" color="bg-slate-900" />
                        <QuickActionLink to="/attendance" icon={ClipboardList} title="Daftar Hadir" color="bg-white text-slate-900 border" />
                    </div>
                </div>

                {/* Recent Scans */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-[#0F172A]">Scan Terbaru</h3>
                        <Link to="/attendance" className="text-primary-600 font-bold text-sm hover:underline">Lihat Semua</Link>
                    </div>
                    <div className="bg-white rounded-[24px] border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 border-b border-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black text-[#64748B] uppercase tracking-[0.2em]">Tamu</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-[#64748B] uppercase tracking-[0.2em]">Waktu</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-[#64748B] uppercase tracking-[0.2em] text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentScans.length === 0 ? (
                                    <tr><td colSpan="3" className="px-6 py-8 text-center text-slate-400">Belum ada scan masuk</td></tr>
                                ) : (
                                    recentScans.map((scan) => (
                                        <tr key={scan.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-[#0F172A]">{scan.guest?.name}</div>
                                                <div className="text-xs text-[#64748B]">{scan.guest?.institution}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-[#64748B] font-medium flex items-center gap-2">
                                                <Clock size={14} />
                                                {new Date(scan.scanned_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-100">Hadir</span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const QuickActionLink = ({ to, icon: Icon, title, color }) => (
    <Link to={to} className={`${color} p-5 rounded-2xl flex items-center justify-between font-bold group shadow-sm transition-all hover:shadow-md hover:scale-[1.02]`}>
        <div className="flex items-center gap-4">
            <Icon size={24} />
            <span>{title}</span>
        </div>
        <ArrowRight size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
);

export default Dashboard;
