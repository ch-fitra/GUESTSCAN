import React, { useState, useEffect } from 'react';
import { 
    History, 
    Search, 
    Calendar, 
    Download, 
    Filter,
    Loader2,
    CheckCircle2,
    Monitor,
    Globe,
    Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const AttendanceLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [date, setDate] = useState('');

    useEffect(() => {
        fetchLogs();
    }, [date]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = {};
            if (date) params.date = date;
            const response = await api.get('/admin/attendance-logs', { params });
            setLogs(response.data);
        } catch (err) {
            console.error('Error fetching logs:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter(log => 
        log.user?.name?.toLowerCase().includes(search.toLowerCase()) || 
        log.user?.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] mb-1">Riwayat Kehadiran</h2>
                    <p className="text-slate-400 font-medium">Log lengkap kedatangan tamu yang terverifikasi.</p>
                </div>
                <button className="bg-[#0F172A] text-white px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95">
                    <Download size={20} />
                    EXPORT DATA
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                    <input 
                        type="text" 
                        placeholder="Cari nama atau email user..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A] shadow-sm border"
                    />
                </div>
                <div className="relative group">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                    <input 
                        type="date" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-white border-slate-100 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 font-bold text-sm text-[#0F172A] shadow-sm border"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User & Instansi</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu Verifikasi</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Event</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan="4" className="py-20 text-center"><Loader2 className="animate-spin text-primary-600 mx-auto" size={40} /></td></tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr><td colSpan="4" className="py-20 text-center text-slate-400 italic">Tidak ada data kehadiran ditemukan.</td></tr>
                            ) : (
                                filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/30 transition-all">
                                        <td className="px-8 py-6">
                                            <div>
                                                <p className="text-[#0F172A] font-black text-sm">{log.user?.name || 'Unknown User'}</p>
                                                <p className="text-slate-400 text-xs font-bold uppercase tracking-tighter">{log.user?.institution || 'Umum'}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-[#0F172A] font-bold text-sm">{new Date(log.verified_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                                <div className="flex items-center gap-1.5 text-primary-600">
                                                    <Clock size={12} />
                                                    <span className="text-xs font-black">{new Date(log.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-slate-700">
                                                    <Calendar size={14} className="text-slate-400" />
                                                    <span className="text-sm font-bold truncate max-w-[200px]">{log.event?.name || 'Event'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full border border-emerald-100 shadow-sm shadow-emerald-100/20">
                                                <CheckCircle2 size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">VERIFIED</span>
                                            </div>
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

export default AttendanceLogs;
