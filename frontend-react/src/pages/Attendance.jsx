import React, { useState, useEffect } from 'react';
import { 
    Download, 
    Search, 
    Loader2, 
    Calendar,
    FileSpreadsheet,
    Clock,
    User,
    ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const Attendance = () => {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [exportLoading, setExportLoading] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchScans();
    }, []);

    const fetchScans = async () => {
        setLoading(true);
        try {
            const response = await api.get('/scans');
            setScans(response.data);
        } catch (err) {
            console.error('Error fetching scans:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        setExportLoading(true);
        try {
            const response = await api.get('/export-scans', {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attendance_report_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Gagal mendownload laporan Excel. Pastikan ekstensi GD dan ZIP aktif di server.');
        } finally {
            setExportLoading(false);
        }
    };

    const filteredScans = scans.filter(scan => 
        scan.guest?.name.toLowerCase().includes(search.toLowerCase()) ||
        scan.guest?.institution.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="space-y-8 font-['Outfit']"
        >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Daftar Kehadiran</h2>
                    <p className="text-[#64748B] text-lg">Pantau riwayat tamu yang hadir secara real-time.</p>
                </div>
                <button 
                    onClick={handleExport}
                    disabled={exportLoading}
                    className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 disabled:opacity-70 group"
                >
                    {exportLoading ? <Loader2 className="animate-spin" size={20} /> : <FileSpreadsheet size={20} className="group-hover:scale-110 transition-transform" />}
                    <span>Export Laporan Excel</span>
                </button>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Cari nama tamu atau instansi..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all font-medium text-[#0F172A]"
                    />
                </div>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/50 border-b border-slate-50">
                            <tr>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Waktu Kunjungan</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Data Tamu</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em]">Tujuan</th>
                                <th className="px-8 py-6 text-[11px] font-black text-[#64748B] uppercase tracking-[0.2em] text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center">
                                        <Loader2 className="animate-spin text-primary-600 mx-auto" size={40} />
                                    </td>
                                </tr>
                            ) : filteredScans.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 text-slate-300">
                                            <Calendar size={80} strokeWidth={1.5} />
                                            <div>
                                                <p className="text-[#0F172A] font-black text-xl tracking-tight">Belum ada tamu yang tercatat hadir</p>
                                                <p className="text-slate-400 font-medium">Data akan muncul otomatis setelah scan dilakukan.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredScans.map((scan) => (
                                    <tr key={scan.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-primary-600 font-black">
                                                    <Clock size={16} />
                                                    {new Date(scan.scanned_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-[#64748B] font-bold uppercase tracking-wider">
                                                    <Calendar size={14} />
                                                    {new Date(scan.scanned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center shrink-0">
                                                    <User size={20} />
                                                </div>
                                                <div>
                                                    <div className="font-black text-[#0F172A] text-lg">{scan.guest?.name}</div>
                                                    <div className="text-sm font-bold text-[#64748B]">{scan.guest?.institution}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="max-w-[240px]">
                                                <p className="text-sm text-[#0F172A] font-medium leading-relaxed italic">
                                                    "{scan.guest?.purpose || 'Kunjungan Umum'}"
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border border-emerald-100 shadow-sm shadow-emerald-50">
                                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                                Terverifikasi
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
};

export default Attendance;
