import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, ShieldCheck, MapPin, Calendar, Clock, Building, User, Mail } from 'lucide-react';

const QRCodeCard = ({ user, event, qrValue, cardRef, type = 'user' }) => {
    const today = new Date().toLocaleDateString('id-ID', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    });

    const isUser = type === 'user';
    const displayData = isUser ? user : event;

    return (
        <div 
            ref={cardRef}
            className="w-[450px] bg-[#F8FAFC] p-8 font-['Outfit'] shadow-2xl relative overflow-hidden"
            style={{ minHeight: '650px' }}
        >
            {/* Background Ornaments */}
            <div className="absolute top-[-100px] right-[-100px] w-64 h-64 bg-primary-600/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-100px] left-[-100px] w-64 h-64 bg-primary-600/5 rounded-full blur-3xl"></div>
            
            {/* Card Content */}
            <div className="bg-white rounded-[40px] h-full shadow-sm border border-slate-100 flex flex-col p-8 relative z-10">
                {/* Header */}
                <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-12 h-12 bg-[#0F172A] text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-slate-900/20">
                        <QrCode size={24} />
                    </div>
                    <h1 className="text-2xl font-black text-[#0F172A] uppercase tracking-[0.2em]">{isUser ? 'Attendance QR' : 'Event QR Pass'}</h1>
                    <p className="text-[#64748B] text-xs font-bold uppercase tracking-widest mt-1">
                        {isUser ? 'Scan QR untuk verifikasi kehadiran' : 'Scan QR untuk bergabung ke event'}
                    </p>
                </div>

                {/* QR Section */}
                <div className="flex-1 flex flex-col items-center justify-center py-4">
                    <div className="relative p-6 bg-white rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-slate-50 group">
                        {/* Scanner Ornaments */}
                        <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-[#0F172A] rounded-tl-xl"></div>
                        <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-[#0F172A] rounded-tr-xl"></div>
                        <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-[#0F172A] rounded-bl-xl"></div>
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-[#0F172A] rounded-br-xl"></div>
                        
                        <div className="p-2 border-2 border-dashed border-slate-100 rounded-3xl">
                            <QRCodeCanvas
                                value={qrValue}
                                size={220}
                                level="H"
                                fgColor="#0F172A"
                                bgColor="#FFFFFF"
                            />
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center">
                        <h2 className="text-xl font-black text-[#0F172A] tracking-[0.3em] mb-2 uppercase">
                            {isUser ? 'Scan Me' : 'Scan to Join'}
                        </h2>
                        <div className="flex items-center gap-2 text-emerald-500 font-bold text-[10px] uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                            <ShieldCheck size={14} />
                            {isUser ? 'Verified Identity' : 'Official Event Pass'}
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
                            {isUser ? <User size={18} /> : <MapPin size={18} />}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                                {isUser ? 'Nama Lengkap' : 'Nama Event'}
                            </p>
                            <p className="text-sm font-black text-[#0F172A] truncate">{displayData?.name}</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                                {isUser ? <Building size={14} /> : <Calendar size={14} />}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                                    {isUser ? 'Instansi' : 'Tanggal'}
                                </p>
                                <p className="text-[11px] font-bold text-[#0F172A] truncate">
                                    {isUser ? (displayData?.institution || '-') : displayData?.event_date}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                                {isUser ? <Calendar size={14} /> : <Clock size={14} />}
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                                    {isUser ? 'Tanggal Cetak' : 'Waktu'}
                                </p>
                                <p className="text-[11px] font-bold text-[#0F172A]">
                                    {isUser ? today : `${displayData?.start_time?.slice(0,5)} - ${displayData?.end_time?.slice(0,5)}`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-dashed border-slate-200 text-center">
                    <p className="text-[10px] font-medium text-slate-400">
                        QR ini digunakan untuk verifikasi kehadiran.<br/>
                        Powered by <span className="font-black text-[#0F172A]">Guest Scanner System</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default QRCodeCard;
