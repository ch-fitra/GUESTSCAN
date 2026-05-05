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
        // Check if user is already logged in
        const token = localStorage.getItem('token');
        if (token) {
            setIsLoggedIn(true);
        }
        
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
            setTimeout(() => {
                navigate('/user/dashboard');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal melakukan check-in.');
        } finally {
            setAuthLoading(false);
        }
    };

    const handleLoginAndCheckin = async (e) => {
        e.preventDefault();
        setAuthLoading(true);
        setError('');
        
        try {
            // 1. Login first
            const { data: loginData } = await api.post('/login', { email, password });
            localStorage.setItem('token', loginData.token);
            localStorage.setItem('user', JSON.stringify(loginData.user));
            api.defaults.headers.common['Authorization'] = `Bearer ${loginData.token}`;
            
            setIsLoggedIn(true);
            
            // 2. Then checkin
            if (event) {
                await performCheckin(event.id);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login gagal. Periksa kembali email dan password Anda.');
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
                        <div>
                            <div className="text-center mb-6">
                                <h2 className="text-xl font-black text-slate-900">Login untuk Hadir</h2>
                                <p className="text-slate-500 text-sm mt-1">Silakan masuk ke akun Anda untuk memverifikasi kehadiran.</p>
                            </div>
                            
                            {error && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold mb-6 border border-red-100">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleLoginAndCheckin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                                    <input 
                                        type="email" 
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                        placeholder="Masukkan email Anda"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                                    <input 
                                        type="password" 
                                        required
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                        placeholder="••••••••"
                                    />
                                </div>
                                <button 
                                    type="submit"
                                    className="w-full py-4 mt-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                                >
                                    Login & Check-in
                                </button>
                            </form>
                            
                            <p className="text-center text-sm text-slate-500 mt-6 font-medium">
                                Belum punya akun? <Link to={`/register?event=${qrCode}`} className="text-primary-600 font-bold hover:underline">Daftar sekarang</Link>
                            </p>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default CheckinPage;
