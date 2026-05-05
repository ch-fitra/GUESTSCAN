import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Clock, Users, Plus, Download, Trash2, X, ChevronRight, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Events = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        event_date: '',
        start_time: '',
        end_time: ''
    });
    const [submitLoading, setSubmitLoading] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const { data } = await api.get('/admin/events');
            setEvents(data);
        } catch (error) {
            console.error('Failed to fetch events:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        try {
            await api.post('/admin/events', formData);
            setIsModalOpen(false);
            setFormData({ name: '', event_date: '', start_time: '', end_time: '' });
            fetchEvents();
        } catch (error) {
            console.error('Failed to create event:', error);
            alert(error.response?.data?.message || 'Gagal membuat event');
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus event ini? Semua data kehadiran untuk event ini juga akan terhapus.')) return;
        try {
            await api.delete(`/admin/events/${id}`);
            fetchEvents();
        } catch (error) {
            // silently fail for non-critical operations
        }
    };

    const handleExport = async (eventId, eventName) => {
        try {
            const response = await api.get(`/admin/events/${eventId}/export`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attendance_${(eventName || 'event').replace(/\s+/g, '_')}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            alert('Gagal mengekspor data.');
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manajemen Event</h1>
                    <p className="text-slate-500 font-medium mt-1">Buat event dan kelola kehadiran tamu</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                >
                    <Plus className="w-5 h-5" />
                    Buat Event Baru
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={event.id}
                            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-primary-50 text-primary-600 rounded-2xl">
                                    <CalendarDays className="w-6 h-6" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleExport(event.id, event.name)}
                                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                                        title="Download Excel (CSV)"
                                    >
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(event.id)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                        title="Hapus Event"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            
                            <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{event.name}</h3>
                            
                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                                        <CalendarDays className="w-4 h-4 text-slate-400" />
                                    </div>
                                    {event.event_date}
                                </div>
                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                                        <Clock className="w-4 h-4 text-slate-400" />
                                    </div>
                                    {event.start_time?.slice(0,5)} - {event.end_time?.slice(0,5)}
                                </div>
                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                                        <Users className="w-4 h-4 text-slate-400" />
                                    </div>
                                    <span className="text-primary-600 font-bold">{event.attendance_logs_count}</span> Tamu Hadir
                                </div>
                            </div>

                            <Link 
                                to={`/admin/events/${event.id}`}
                                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-slate-50 text-slate-700 font-bold rounded-xl group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors"
                            >
                                <Eye className="w-5 h-5" />
                                Lihat Detail & Barcode
                            </Link>
                        </motion.div>
                    ))}
                    
                    {events.length === 0 && (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CalendarDays className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">Belum Ada Event</h3>
                            <p className="text-slate-500 mt-2">Buat event pertama Anda untuk mulai mencatat kehadiran tamu.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Modal Create Event */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-slate-900">Buat Event Baru</h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleCreate} className="p-6 space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Nama Event</label>
                                    <input 
                                        type="text" 
                                        required 
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                        placeholder="Contoh: Pameran Hari ke-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Tanggal Event</label>
                                    <input 
                                        type="date" 
                                        required 
                                        value={formData.event_date}
                                        onChange={e => setFormData({...formData, event_date: e.target.value})}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Jam Mulai</label>
                                        <input 
                                            type="time" 
                                            required 
                                            value={formData.start_time}
                                            onChange={e => setFormData({...formData, start_time: e.target.value})}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Jam Selesai</label>
                                        <input 
                                            type="time" 
                                            required 
                                            value={formData.end_time}
                                            onChange={e => setFormData({...formData, end_time: e.target.value})}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="pt-4">
                                    <button 
                                        type="submit" 
                                        disabled={submitLoading}
                                        className="w-full py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20 disabled:opacity-70"
                                    >
                                        {submitLoading ? 'Menyimpan...' : 'Simpan Event'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Events;
