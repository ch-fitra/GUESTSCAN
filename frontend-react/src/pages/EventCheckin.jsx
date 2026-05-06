import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

const CheckinPage = () => {
    const { qrCode } = useParams();
    const navigate = useNavigate();
    
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [authLoading, setAuthLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        // Save QR code for pending checkin after login/register
        if (qrCode) {
            localStorage.setItem('pending_checkin_qr', qrCode);
        }

        // Check if user is already logged in
        const token = localStorage.getItem('token');
        if (!token) {
            // Redirect to login immediately
            navigate('/login');
            return;
        }
        
        setIsLoggedIn(true);
        fetchEventInfo();
    }, [qrCode]);

    const fetchEventInfo = async () => {
        try {
            const { data } = await api.get(`/events/qr/${qrCode}`);
            setEvent(data);
            
            // If already logged in, try to auto-checkin
            if (localStorage.getItem('token')) {
                performCheckin(data.id);
            }
        } catch (err) {
            setError('Event tidak ditemukan atau QR Code tidak valid.');
        } finally {
            setLoading(false);
        }
    };

    const performCheckin = async (eventId) => {
        setAuthLoading(true);
        try {
            const { data } = await api.post(`/user/events/${eventId}/checkin`);
            setSuccessMsg(data.message || 'Kehadiran berhasil dicatat!');
            localStorage.removeItem('pending_checkin_qr');
            setTimeout(() => {
                navigate('/user/my-attendance');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal melakukan check-in.');
        } finally {
            setAuthLoading(false);
        }
    };



    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-[32px] shadow-xl border border-slate-100 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="text-4xl">⚠️</span>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">QR Tidak Valid</h2>
                    <p className="text-slate-500">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-['Outfit']">
            <div className="max-w-md w-full">
                {/* Event Card Info */}
                <div className="bg-primary-600 rounded-[32px] p-8 text-white mb-6 relative overflow-hidden shadow-xl shadow-primary-600/20">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm font-bold backdrop-blur-md mb-6">
                            <MapPin className="w-4 h-4" />
                            Check-in Event
                        </div>
                        <h1 className="text-3xl font-black mb-4 leading-tight">{event.name}</h1>
                        <div className="space-y-3 opacity-90">
                            <div className="flex items-center gap-3 font-medium">
                                <CalendarDays className="w-5 h-5" />
                                {event.event_date}
                            </div>
                            <div className="flex items-center gap-3 font-medium">
                                <Clock className="w-5 h-5" />
                                {event.start_time?.slice(0,5)} - {event.end_time?.slice(0,5)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status or Action Area */}
                <div className="bg-white rounded-[32px] p-8 shadow-xl border border-slate-100">
                    {successMsg ? (
                        <div className="text-center py-6">
                            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900 mb-2">Berhasil!</h2>
                            <p className="text-emerald-600 font-bold">{successMsg}</p>
                            <p className="text-slate-500 mt-4 text-sm font-medium">Mengarahkan ke dashboard...</p>
                        </div>
                    ) : error && isLoggedIn ? (
                        <div className="text-center py-6">
                            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">⚠️</span>
                            </div>
                            <h2 className="text-xl font-black text-slate-900 mb-2">Check-in Gagal</h2>
                            <p className="text-red-600 font-bold">{error}</p>
                            <button 
                                onClick={() => navigate('/user/dashboard')}
                                className="mt-6 w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
                            >
                                Kembali ke Dashboard
                            </button>
                        </div>
                    ) : authLoading ? (
                        <div className="text-center py-10">
                            <Loader2 className="w-10 h-10 text-primary-600 animate-spin mx-auto mb-4" />
                            <p className="text-slate-500 font-bold animate-pulse">Memproses check-in...</p>
                        </div>
                    ) : !isLoggedIn ? (
                        <div className="text-center py-10">
                            <p className="text-slate-500 font-medium">Sedang memverifikasi data...</p>
                            <Link to="/login" className="mt-4 inline-block text-primary-600 font-bold text-sm hover:underline">Masuk secara manual</Link>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default CheckinPage;
