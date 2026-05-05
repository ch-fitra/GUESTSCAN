import React, { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, RefreshCw, Loader2, Calendar, Clock, ShieldCheck, Monitor, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const MasterQR = () => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        fetchToken();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchToken = async () => {
        setLoading(true);
        try {
            const response = await api.get('/master-qr');
            setToken(response.data.token);
        } catch (err) {
            console.error('Error fetching master QR:', err);
        } finally {
            setLoading(false);
        }
    };

    const downloadQR = () => {
        const canvas = document.getElementById('master-qr-canvas');
        if (canvas) {
            const url = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = url;
            link.download = `MasterQR_${new Date().toISOString().split('T')[0]}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-['Outfit']">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Master QR Display</h2>
                    <p className="text-[#64748B] text-lg">Tampilkan QR Code ini di meja resepsionis untuk di-scan tamu.</p>
                </div>
                <button 
                    onClick={fetchToken}
                    className="flex items-center gap-2 bg-white border border-slate-200 px-6 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh QR</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* QR Display Card */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-[0_40px_100px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center text-center relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-2 bg-primary-600"></div>
                    
                    <div className="mb-10 flex flex-col items-center">
                        <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                            <Monitor size={32} />
                        </div>
                        <h3 className="text-xl font-black text-[#0F172A]">Resepsionis Utama</h3>
                        <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">
                            <Clock size={14} />
                            <span>Update Otomatis Hari Ini</span>
                        </div>
                    </div>

                    <div className="p-6 bg-white border-[12px] border-slate-50 rounded-[48px] shadow-inner mb-10 relative">
                        {loading ? (
                            <div className="w-[280px] h-[280px] flex items-center justify-center">
                                <Loader2 className="animate-spin text-primary-600" size={48} />
                            </div>
                        ) : (
                            <div className="relative group">
                                <QRCodeCanvas 
                                    id="master-qr-canvas"
                                    value={`${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/checkin?token=${token}`} 
                                    size={280} 
                                    level="H"
                                    fgColor="#0F172A"
                                    bgColor="#FFFFFF"
                                />
                                {/* Scanning line effect for the display */}
                                <motion.div 
                                    animate={{ top: ['0%', '100%', '0%'] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                    className="absolute left-0 right-0 h-1 bg-primary-500/20 blur-sm pointer-events-none"
                                ></motion.div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col w-full gap-3">
                        <p className="text-sm font-bold text-[#64748B] uppercase tracking-widest bg-slate-50 px-6 py-2 rounded-full">
                            Scan QR ini di HP Anda
                        </p>
                        <button 
                            onClick={downloadQR}
                            className="flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10"
                        >
                            <Download size={20} />
                            Cetak / Download QR
                        </button>
                    </div>
                </motion.div>

                {/* Info Card */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm space-y-6">
                        <h4 className="text-xl font-black text-[#0F172A]">Waktu Sistem</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-6 rounded-2xl">
                                <Calendar className="text-primary-600 mb-2" size={20} />
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tanggal</p>
                                <p className="text-lg font-black text-[#0F172A]">{currentTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-2xl">
                                <Clock className="text-primary-600 mb-2" size={20} />
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Jam</p>
                                <p className="text-lg font-black text-[#0F172A]">{currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#0F172A] rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl shadow-slate-200">
                        <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                        <ShieldCheck className="text-emerald-400 mb-4" size={32} />
                        <h4 className="text-xl font-bold mb-2">Instruksi Petugas</h4>
                        <ul className="space-y-3 text-slate-300 text-sm font-medium">
                            <li className="flex gap-3">
                                <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] shrink-0">1</span>
                                <span>Arahkan tamu untuk mendaftar mandiri di HP mereka.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] shrink-0">2</span>
                                <span>Tamu menggunakan kamera di HP mereka untuk men-scan QR ini.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-[10px] shrink-0">3</span>
                                <span>Data kehadiran akan otomatis muncul di Dashboard Anda.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MasterQR;
