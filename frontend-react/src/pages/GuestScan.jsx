import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
    QrCode, 
    Loader2, 
    CheckCircle2, 
    AlertCircle, 
    RefreshCw, 
    User,
    LogOut,
    ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const GuestScan = () => {
    const [scanning, setScanning] = useState(true);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const guestInfo = JSON.parse(localStorage.getItem('guest_info'));
    const navigate = useNavigate();
    const scannerRef = useRef(null);

    useEffect(() => {
        if (!guestInfo) {
            navigate('/register');
            return;
        }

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
            const response = await api.post('/self-scan', { 
                guest_id: guestInfo.id,
                master_token: decodedText 
            });
            setResult(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal melakukan scan.');
            if (err.response?.status === 409) {
                setResult(err.response.data);
            }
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
            const scanner = new Html5QrcodeScanner('reader', {
                qrbox: { width: 280, height: 280 },
                fps: 10,
            });
            scanner.render(onScanSuccess, onScanError);
            scannerRef.current = scanner;
        }, 100);
    };

    const handleExit = () => {
        localStorage.removeItem('guest_info');
        navigate('/register');
    };

    if (!guestInfo) return null;

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-['Outfit'] pb-20">
            {/* Header */}
            <div className="bg-white border-b border-slate-100 p-6 flex items-center justify-between sticky top-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center font-black shadow-sm">
                        {guestInfo.name.charAt(0)}
                    </div>
                    <div>
                        <p className="font-black text-[#0F172A] leading-tight">{guestInfo.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{guestInfo.guest_code}</p>
                    </div>
                </div>
                <button onClick={handleExit} className="text-red-500 p-2 hover:bg-red-50 rounded-xl transition-all">
                    <LogOut size={20} />
                </button>
            </div>

            <div className="p-6 max-w-lg mx-auto mt-6">
                <div className="mb-8">
                    <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">Scan QR Kehadiran</h2>
                    <p className="text-slate-500 font-medium">Arahkan kamera ke QR Code yang disediakan Admin.</p>
                </div>

                <div className="bg-white rounded-[32px] p-4 border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] overflow-hidden relative">
                    {scanning ? (
                        <div className="relative rounded-[24px] overflow-hidden">
                            <div id="reader" className="w-full border-none"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] border-2 border-primary-500 rounded-2xl shadow-[0_0_0_1000px_rgba(0,0,0,0.4)]">
                                <motion.div 
                                    animate={{ top: ['0%', '100%', '0%'] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                    className="absolute left-0 right-0 h-0.5 bg-primary-400 shadow-[0_0_15px_rgba(59,130,246,0.8)]"
                                ></motion.div>
                            </div>
                        </div>
                    ) : (
                        <div className="py-16 px-8 flex flex-col items-center text-center">
                            {loading ? (
                                <div className="flex flex-col items-center">
                                    <Loader2 className="animate-spin text-primary-600 mb-6" size={64} />
                                    <p className="text-xl font-bold text-[#0F172A]">Memproses Kehadiran...</p>
                                </div>
                            ) : (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    className="w-full"
                                >
                                    <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 ${error ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                        {error ? <AlertCircle size={40} /> : <CheckCircle2 size={40} />}
                                    </div>
                                    <h3 className={`text-2xl font-black mb-2 ${error ? 'text-orange-600' : 'text-emerald-600'}`}>
                                        {error ? 'Status Kehadiran' : 'Berhasil Hadir!'}
                                    </h3>
                                    <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                                        {error || 'Data kehadiran Anda telah tercatat. Selamat beraktivitas!'}
                                    </p>

                                    {result && (
                                        <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left border border-slate-100">
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu Scan</span>
                                                <span className="font-bold text-[#0F172A]">{new Date(result.scanned_at).toLocaleTimeString()}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lokasi</span>
                                                <span className="font-bold text-[#0F172A]">Resepsionis Utama</span>
                                            </div>
                                        </div>
                                    )}

                                    <button 
                                        onClick={resetScanner}
                                        className="w-full py-5 bg-[#0F172A] text-white rounded-[20px] font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl"
                                    >
                                        <RefreshCw size={20} />
                                        <span>ULANGI SCAN</span>
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Floating Info */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-100 z-10 flex items-center justify-center gap-6">
                <div className="flex flex-col items-center">
                    <QrCode size={20} className="text-primary-600 mb-1" />
                    <span className="text-[10px] font-black text-[#0F172A] uppercase tracking-tighter">Scan QR</span>
                </div>
                <div className="w-px h-8 bg-slate-100"></div>
                <div className="flex flex-col items-center opacity-40">
                    <User size={20} className="text-slate-400 mb-1" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Profil</span>
                </div>
            </div>
        </div>
    );
};

export default GuestScan;
