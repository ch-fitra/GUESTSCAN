import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
    CalendarDays,
    Clock,
    Users,
    Download,
    ArrowLeft,
    Building2,
    Phone,
    Mail,
    Loader2
} from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { toPng } from 'html-to-image';
import QRCodeCard from '../../components/QRCodeCard';
import api from '../../services/api';

const EventDetails = () => {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const cardRef = useRef(null);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        fetchEventDetails();
    }, [id]);

    const fetchEventDetails = async () => {
        try {
            const { data } = await api.get(`/admin/events/${id}`);
            setEvent(data);
        } catch (error) {
            console.error('Failed to fetch event details:', error);
        } finally {
            setLoading(false);
        }
    };

    const downloadQR = async () => {
        if (!cardRef.current) return;
        setDownloading(true);
        try {
            const dataUrl = await toPng(cardRef.current, {
                cacheBust: true,
                pixelRatio: 3,
                backgroundColor: '#F8FAFC',
            });
            const link = document.createElement('a');
            link.download = `event-qr-${(event?.name || 'event').toLowerCase().replace(/\s+/g, '-')}.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error('Failed to download QR card:', err);
            alert('Gagal mendownload gambar QR.');
        } finally {
            setDownloading(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get(`/admin/events/${id}/export`, {
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attendance_${event.name.replace(/\s+/g, '_')}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error('Export failed:', err);
            alert('Gagal mengekspor data.');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!event) return <div className="text-center py-20 text-slate-500 font-bold">Event tidak ditemukan.</div>;

    // URL that guests will scan
    const rawBaseUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
    // Ensure no double /guest, but guarantee /guest is present for React Router basename
    const baseUrl = rawBaseUrl.replace(/\/$/, '').replace(/\/guest$/, '');
    const checkinUrl = `${baseUrl}/guest/checkin/${event.qr_code}`;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Hidden Card for Download */}
            <div className="fixed left-[-9999px] top-[-9999px]">
                <QRCodeCard
                    event={event}
                    qrValue={checkinUrl}
                    cardRef={cardRef}
                    type="event"
                />
            </div>

            <div className="flex items-center gap-4 mb-2">
                <Link to="/admin/events" className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-500 hover:text-primary-600 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">{event.name}</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* QR Code Section */}
                <div className="lg:col-span-1 space-y-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center text-center"
                    >
                        <div className="w-full max-w-[240px] aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-4 mb-6 relative group">
                            <QRCodeCanvas
                                id="event-qr-canvas"
                                value={checkinUrl}
                                size={256}
                                style={{ width: '100%', height: '100%' }}
                                level="H"
                                fgColor="#0F172A"
                                bgColor="#FFFFFF"
                            />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Scan untuk Hadir</h3>
                        <p className="text-sm text-slate-500 font-medium mb-6">Tamu akan diarahkan ke halaman login dan otomatis tercatat hadir setelah login.</p>

                        <div className="grid grid-cols-1 w-full gap-3">
                            <button
                                onClick={downloadQR}
                                disabled={downloading}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 disabled:opacity-70"
                            >
                                {downloading ? <Loader2 className="animate-spin w-5 h-5" /> : <Download className="w-5 h-5" />}
                                {downloading ? 'Processing...' : 'Download Gambar QR'}
                            </button>
                            <div className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 break-all font-mono">
                                {checkinUrl}
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
                    >
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Detail Waktu</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
                                    <CalendarDays className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500 font-medium">Tanggal</p>
                                    <p className="font-bold text-slate-900">{event.event_date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500 font-medium">Waktu Verifikasi</p>
                                    <p className="font-bold text-slate-900">{event.start_time?.slice(0, 5)} - {event.end_time?.slice(0, 5)}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Attendees List Section */}
                <div className="lg:col-span-2">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-full flex flex-col"
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Daftar Kehadiran</h2>
                                    <p className="text-slate-500 font-medium text-sm">{event.attendance_logs?.length || 0} Tamu terverifikasi</p>
                                </div>
                            </div>
                            <button
                                onClick={handleExport}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
                            >
                                <Download className="w-5 h-5" />
                                Export Kehadiran (CSV)
                            </button>
                        </div>

                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-slate-100">
                                        <th className="py-4 px-4 font-bold text-slate-400 text-sm uppercase tracking-wider">Tamu</th>
                                        <th className="py-4 px-4 font-bold text-slate-400 text-sm uppercase tracking-wider">Kontak</th>
                                        <th className="py-4 px-4 font-bold text-slate-400 text-sm uppercase tracking-wider text-right">Waktu Scan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {event.attendance_logs?.length > 0 ? (
                                        event.attendance_logs.map((log) => (
                                            <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                                <td className="py-4 px-4">
                                                    <div className="font-bold text-slate-900">{log.user?.name}</div>
                                                    <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                                                        <Building2 className="w-3 h-3" />
                                                        {log.user?.institution || '-'}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-1 text-sm text-slate-700 font-medium">
                                                        <Mail className="w-3 h-3 text-slate-400" />
                                                        {log.user?.email}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                                                        <Phone className="w-3 h-3 text-slate-400" />
                                                        {log.user?.phone || '-'}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 text-right">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600">
                                                        {new Date(log.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="py-12 text-center text-slate-500 font-medium">
                                                Belum ada tamu yang memindai QR Code ini.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
