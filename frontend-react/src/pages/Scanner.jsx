import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
    Camera, 
    RefreshCw, 
    X, 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    ShieldCheck,
    MapPin,
    Phone,
    Briefcase,
    Info,
    UserCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Scanner = () => {
    const [scanResult, setScanResult] = useState(null);
    const [scanning, setScanning] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const scannerRef = useRef(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner('reader', {
            qrbox: { width: 280, height: 280 },
            fps: 10,
        });

        scanner.render(onScanSuccess, onScanError);
        scannerRef.current = scanner;

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(err => console.error(err));
            }
        };
    }, []);

    async function onScanSuccess(decodedText) {
        if (loading) return;
        
        setLoading(true);
        setScanning(false);
        setError(null);

        try {
            const response = await api.post('/scan', { qr_value: decodedText });
            setScanResult(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memproses QR Code');
            if (err.response?.status === 409) {
                setScanResult(err.response.data);
            }
        } finally {
            setLoading(false);
        }
    }

    function onScanError(err) { }

    const resetScanner = () => {
        setScanResult(null);
        setError(null);
        setScanning(true);
        // We need to wait for the DOM element to be ready before re-rendering
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner('reader', {
                qrbox: { width: 280, height: 280 },
                fps: 10,
            });
            scanner.render(onScanSuccess, onScanError);
            scannerRef.current = scanner;
        }, 100);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-['Outfit']">
            <div className="text-center md:text-left">
                <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Scan Attendance</h2>
                <p className="text-[#64748B] text-lg">Arahkan kamera ke QR Code tamu untuk verifikasi cepat.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Scanner Area */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-[32px] p-4 border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] overflow-hidden relative">
                        {scanning ? (
                            <div className="relative rounded-[24px] overflow-hidden">
                                <div id="reader" className="w-full border-none"></div>
                                {/* Scanning Overlay Overlay */}
                                <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] border-2 border-primary-500 rounded-2xl shadow-[0_0_0_1000px_rgba(0,0,0,0.4)]">
                                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-400 -translate-x-1 -translate-y-1"></div>
                                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-400 translate-x-1 -translate-y-1"></div>
                                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-400 -translate-x-1 translate-y-1"></div>
                                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-400 translate-x-1 translate-y-1"></div>
                                    {/* Scanning Line Animation */}
                                    <motion.div 
                                        animate={{ top: ['0%', '100%', '0%'] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                        className="absolute left-0 right-0 h-0.5 bg-primary-400 shadow-[0_0_15px_rgba(59,130,246,0.8)]"
                                    ></motion.div>
                                </div>
                                <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                    Live Scanner
                                </div>
                            </div>
                        ) : (
                            <div className="py-24 px-8 flex flex-col items-center text-center">
                                <AnimatePresence mode="wait">
                                    {loading ? (
                                        <motion.div 
                                            key="loading"
                                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                            className="flex flex-col items-center"
                                        >
                                            <Loader2 className="animate-spin text-primary-600 mb-6" size={64} />
                                            <p className="text-xl font-bold text-[#0F172A]">Memverifikasi Tamu...</p>
                                        </motion.div>
                                    ) : (
                                        <div className="w-full">
                                            {/* Results handled by the sidebar/modal concept */}
                                            <p className="text-slate-500 italic">Pemeriksaan Selesai</p>
                                        </div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status/Result Sidebar */}
                <div className="lg:col-span-2">
                    <AnimatePresence mode="wait">
                        {!scanning && scanResult ? (
                            <motion.div 
                                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                                className={`bg-white rounded-[32px] p-8 border shadow-xl flex flex-col h-full ${error ? 'border-orange-100' : 'border-emerald-100'}`}
                            >
                                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-8 ${error ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                    {error ? <AlertCircle size={40} /> : <ShieldCheck size={40} />}
                                </div>
                                
                                <h3 className={`text-3xl font-black mb-2 ${error ? 'text-orange-600' : 'text-emerald-600'}`}>
                                    {error ? 'Sudah Tercatat' : 'Verifikasi Berhasil'}
                                </h3>
                                <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                                    {error ? 'Tamu ini sudah melakukan scan kehadiran sebelumnya.' : 'Data kehadiran tamu telah berhasil direkam ke dalam sistem.'}
                                </p>

                                <div className="space-y-6 flex-1">
                                    <ScanInfo label="Nama Lengkap" value={scanResult.guest?.name} icon={UserCircle} />
                                    <ScanInfo label="Instansi" value={scanResult.guest?.institution} icon={Briefcase} />
                                    <ScanInfo label="Nomor Telepon" value={scanResult.guest?.phone} icon={Phone} />
                                    <ScanInfo label="Waktu Scan" value={scanResult.scanned_at} icon={RefreshCw} />
                                </div>

                                <button 
                                    onClick={resetScanner}
                                    className="mt-10 w-full py-5 bg-[#0F172A] text-white rounded-[20px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                                >
                                    <RefreshCw size={20} />
                                    <span>SCAN BERIKUTNYA</span>
                                </button>
                            </motion.div>
                        ) : (
                            <div className="bg-slate-100/50 rounded-[32px] border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center text-center h-full">
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-6 shadow-sm">
                                    <Info size={32} />
                                </div>
                                <p className="text-slate-400 font-bold text-sm uppercase tracking-widest px-8">
                                    Menunggu Scan Masuk
                                </p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="bg-primary-50 p-6 rounded-[24px] border border-primary-100 flex items-center gap-6">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-primary-200">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-primary-900">Validasi Otomatis</h4>
                    <p className="text-sm text-primary-700/80">Sistem melakukan pengecekan data ganda secara real-time untuk memastikan akurasi kehadiran.</p>
                </div>
            </div>
        </div>
    );
};

const ScanInfo = ({ label, value, icon: Icon }) => (
    <div className="flex gap-4">
        <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0">
            <Icon size={18} />
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5">{label}</p>
            <p className="text-[#0F172A] font-bold">{value || '-'}</p>
        </div>
    </div>
);

export default Scanner;
