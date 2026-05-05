import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
    QrCode, 
    Loader2, 
    CheckCircle2, 
    AlertCircle, 
    RefreshCw, 
    ArrowLeft,
    User,
    Building2,
    Calendar,
    Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

const AdminScanner = () => {
    const [scanning, setScanning] = useState(true);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const scannerRef = useRef(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner('admin-reader', {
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
            // Admin scanning guest's QR
            const response = await api.post('/admin/scan-guest', { 
                qr_code: decodedText 
            });
            setResult(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memverifikasi tamu.');
        } finally {
            setLoading(false);
        }
    }

    function onScanError(err) { }

    const resetScanner = () => {
        setResult(null);
        setError(null);
        setScanning(true);
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner('admin-reader', {
                qrbox: { width: 280, height: 280 },
                fps: 10,
            });
            scanner.render(onScanSuccess, onScanError);
            scannerRef.current = scanner;
        }, 100);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 pb-20">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate(-1)}
                    className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-500 hover:text-primary-600 transition-all"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Scanner Petugas</h2>
                    <p className="text-slate-500 font-medium">Scan QR Code Tamu untuk verifikasi kehadiran.</p>
                </div>
            </div>

            <div className="bg-white rounded-[40px] p-4 border border-slate-100 shadow-xl overflow-hidden relative">
                {scanning ? (
                    <div className="relative rounded-[32px] overflow-hidden">
                        <div id="admin-reader" className="w-full border-none"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] border-2 border-primary-500 rounded-3xl shadow-[0_0_0_1000px_rgba(0,0,0,0.5)] z-10 pointer-events-none">
                            <motion.div 
                                animate={{ top: ['0%', '100%', '0%'] }}
                                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                                className="absolute left-0 right-0 h-1 bg-primary-400 shadow-[0_0_20px_rgba(59,130,246,1)]"
                            ></motion.div>
                        </div>
                    </div>
                ) : (
                    <div className="py-12 px-8 flex flex-col items-center text-center">
                        {loading ? (
                            <div className="space-y-6">
                                <div className="relative">
                                    <div className="w-24 h-24 border-4 border-slate-100 border-t-primary-600 rounded-full animate-spin mx-auto"></div>
                                    <QrCode className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-600" size={32} />
                                </div>
                                <p className="text-xl font-black text-[#0F172A]">Memverifikasi Tamu...</p>
                            </div>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }} 
                                animate={{ opacity: 1, scale: 1 }}
                                className="w-full"
                            >
                                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-lg ${error ? 'bg-red-50 text-red-600 shadow-red-100' : 'bg-emerald-50 text-emerald-600 shadow-emerald-100'}`}>
                                    {error ? <AlertCircle size={48} /> : <CheckCircle2 size={48} />}
                                </div>
                                
                                <h3 className={`text-3xl font-black mb-3 ${error ? 'text-red-600' : 'text-emerald-600'}`}>
                                    {error ? 'Verifikasi Gagal' : 'Berhasil Terverifikasi!'}
                                </h3>
                                <p className="text-slate-500 font-bold mb-10 text-lg leading-relaxed max-w-md mx-auto">
                                    {error || 'Data tamu telah berhasil divalidasi dan tercatat dalam sistem.'}
                                </p>

                                {result && (
                                    <div className="bg-slate-50 rounded-[32px] p-8 mb-10 text-left border border-slate-100 space-y-6">
                                        <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
                                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary-600 shadow-sm border border-slate-100">
                                                <User size={28} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Nama Tamu</p>
                                                <p className="text-xl font-black text-[#0F172A]">{result.user?.name}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Instansi</p>
                                                <div className="flex items-center gap-2 font-bold text-slate-700">
                                                    <Building2 size={16} className="text-slate-400" />
                                                    <span>{result.user?.institution || '-'}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Waktu Scan</p>
                                                <div className="flex items-center gap-2 font-bold text-slate-700">
                                                    <Clock size={16} className="text-slate-400" />
                                                    <span>{new Date(result.verified_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button 
                                    onClick={resetScanner}
                                    className="w-full py-5 bg-[#0F172A] text-white rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                                >
                                    <RefreshCw size={20} />
                                    <span>SCAN TAMU LAIN</span>
                                </button>
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminScanner;
