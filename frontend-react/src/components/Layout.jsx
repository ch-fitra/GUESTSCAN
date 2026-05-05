import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
    LayoutDashboard, 
    QrCode, 
    Users, 
    ClipboardList, 
    LogOut, 
    Menu, 
    X,
    UserCircle,
    Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const menuItems = [
        { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { path: '/master-qr', name: 'Master QR', icon: QrCode },
        { path: '/scan', name: 'Admin Scan', icon: QrCode },
        { path: '/guests', name: 'Data Tamu', icon: Users },
        { path: '/attendance', name: 'Daftar Hadir', icon: ClipboardList },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="min-h-screen flex bg-[#F8FAFC] font-['Outfit']">
            {/* Sidebar */}
            <aside className={`
                ${isSidebarOpen ? 'w-72' : 'w-24'} 
                bg-white border-r border-slate-100 transition-all duration-500 ease-in-out flex flex-col fixed h-full z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)]
            `}>
                <div className="p-8 flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-600/20 shrink-0">
                        <QrCode size={24} />
                    </div>
                    {isSidebarOpen && (
                        <motion.span 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="font-black text-xl text-[#0F172A] tracking-tighter"
                        >
                            GUESTSCAN
                        </motion.span>
                    )}
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-6">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`
                                    group flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300
                                    ${isActive 
                                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20 font-bold' 
                                        : 'text-[#64748B] hover:bg-slate-50 hover:text-primary-600'}
                                `}
                            >
                                <item.icon size={22} className={`${isActive ? 'text-white' : 'group-hover:scale-110 transition-transform'}`} />
                                {isSidebarOpen && (
                                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                        {item.name}
                                    </motion.span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 border-t border-slate-50">
                    <div className={`flex items-center gap-4 p-3 rounded-2xl bg-slate-50/50 ${isSidebarOpen ? '' : 'justify-center'}`}>
                        <div className="w-10 h-10 rounded-xl bg-white text-primary-600 flex items-center justify-center shadow-sm border border-slate-100 shrink-0">
                            <UserCircle size={24} />
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1 overflow-hidden">
                                <p className="font-bold text-sm text-[#0F172A] truncate">{user.name || 'Admin'}</p>
                                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Petugas Scan</p>
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={handleLogout}
                        className={`
                            mt-4 w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold
                            ${isSidebarOpen ? '' : 'justify-center'}
                        `}
                    >
                        <LogOut size={22} />
                        {isSidebarOpen && <span>Keluar</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className={`flex-1 ${isSidebarOpen ? 'ml-72' : 'ml-24'} transition-all duration-500 ease-in-out`}>
                <header className="sticky top-0 z-20 bg-[#F8FAFC]/80 backdrop-blur-xl border-b border-slate-100/50 px-8 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-[#64748B] hover:text-primary-600 shadow-sm transition-all"
                        >
                            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <div className="hidden sm:block">
                            <span className="text-sm font-bold text-[#64748B] uppercase tracking-[0.2em]">
                                {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-[#64748B] relative hover:bg-slate-50 transition-all">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                    </div>
                </header>

                <main className="p-10 max-w-[1400px] mx-auto">
                    <Outlet />
                </main>
            </div>

            {/* Mobile Navigation (Floating) */}
            <div className="lg:hidden fixed bottom-6 left-6 right-6 z-40 bg-white/80 backdrop-blur-2xl border border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[24px] p-2 flex items-center justify-around">
                {menuItems.map((item) => (
                    <Link 
                        key={item.path} 
                        to={item.path} 
                        className={`p-4 rounded-2xl transition-all ${location.pathname === item.path ? 'bg-primary-600 text-white' : 'text-slate-400'}`}
                    >
                        <item.icon size={24} />
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Layout;
