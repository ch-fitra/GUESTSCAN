import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Copy, CheckCircle2, Share2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import QRCodeCard from '../../components/QRCodeCard';

const MyQR = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const cardRef = useRef(null);
    const [downloading, setDownloading] = useState(false);
    const [copied, setCopied] = useState(false);
    const navigate = useNavigate();

    // The QR value for the user's master code
    const qrValue = user.qr_code || '';

    const handleDownload = async () => {
        if (cardRef.current === null) return;
        
        setDownloading(true);
        try {
            const dataUrl = await toPng(cardRef.current, {
                cacheBust: true,
                pixelRatio: 3, // High resolution
                backgroundColor: '#F8FAFC',
            });
            
            const link = document.createElement('a');
            link.download = `attendance-qr-${(user.name || 'user').toLowerCase().replace(/\s+/g, '-')}.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error('Failed to download QR card:', err);
            alert('Gagal mendownload gambar QR.');
        } finally {
            setDownloading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(qrValue);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 font-['Outfit'] pb-20">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate(-1)}
                    className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-500 hover:text-primary-600 transition-all hover:shadow-md"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">QR Kehadiran Saya</h2>
                    <p className="text-slate-500 font-medium">Gunakan QR ini untuk check-in mandiri di lokasi event.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                {/* Left Side - Preview Section */}
                <div className="flex flex-col items-center">
                    <div className="relative group">
                        {/* Glow Effect Background */}
                        <div className="absolute inset-0 bg-primary-600/20 rounded-[48px] blur-3xl group-hover:bg-primary-600/30 transition-all duration-500"></div>
                        
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative"
                        >
                            <div className="scale-[0.8] md:scale-100 origin-top">
                                <QRCodeCard user={user} qrValue={qrValue} cardRef={cardRef} />
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Right Side - Actions & Instructions */}
                <div className="space-y-8 pt-4">
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
                        <h3 className="text-xl font-black text-[#0F172A]">Opsi Unduhan</h3>
                        
                        <div className="space-y-4">
                            <button 
                                onClick={handleDownload}
                                disabled={downloading}
                                className="w-full flex items-center justify-center gap-3 py-5 bg-[#0F172A] text-white rounded-3xl font-black shadow-2xl shadow-slate-900/20 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-70"
                            >
                                {downloading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        <span>Menyiapkan File...</span>
                                    </>
                                ) : (
                                    <>
                                        <Download size={24} />
                                        <span>Download PNG Premium</span>
                                    </>
                                )}
                            </button>

                            <button 
                                onClick={handleCopy}
                                className="w-full flex items-center justify-center gap-3 py-5 bg-white border-2 border-slate-100 text-slate-600 rounded-3xl font-black hover:bg-slate-50 transition-all active:scale-95"
                            >
                                {copied ? <CheckCircle2 className="text-emerald-500" size={24} /> : <Copy size={24} />}
                                <span>{copied ? 'Berhasil Disalin!' : 'Salin Kode QR'}</span>
                            </button>
                        </div>

                        <div className="pt-6 border-t border-slate-50">
                            <p className="text-sm font-medium text-slate-400 leading-relaxed">
                                Klik tombol download untuk mendapatkan kartu QR dengan resolusi tinggi (HD). Cocok untuk dicetak sebagai kartu fisik atau disimpan di HP.
                            </p>
                        </div>
                    </div>

                    {/* Instruction Card */}
                    <div className="bg-primary-50 p-8 rounded-[40px] border border-primary-100 relative overflow-hidden">
                        <div className="absolute top-[-10px] right-[-10px] w-24 h-24 bg-primary-600/5 rounded-full blur-2xl"></div>
                        <h4 className="text-primary-900 font-black mb-4 flex items-center gap-2">
                            <Share2 size={20} />
                            Cara Menggunakan
                        </h4>
                        <ul className="space-y-4">
                            {[
                                'Tunjukkan kartu QR ini kepada petugas di lokasi.',
                                'Pastikan tingkat kecerahan layar HP Anda cukup.',
                                'Atau print kartu ini dalam ukuran A6 untuk penggunaan fisik.',
                                'Satu QR berlaku untuk seluruh event yang Anda ikuti.'
                            ].map((text, i) => (
                                <li key={i} className="flex gap-3 text-sm font-bold text-primary-800/70">
                                    <div className="w-6 h-6 bg-primary-600 text-white rounded-lg flex items-center justify-center text-[10px] shrink-0">{i+1}</div>
                                    {text}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyQR;
