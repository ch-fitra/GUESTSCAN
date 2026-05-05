import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Users, 
    QrCode, 
    History, 
    LogOut, 
    User, 
    ShieldCheck,
    ScanLine
} from 'lucide-react';

const Layout = ({ role }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const adminLinks = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Event', path: '/admin/events', icon: QrCode },
        { name: 'Data User', path: '/admin/users', icon: Users },
        { name: 'Riwayat Hadir', path: '/admin/attendance', icon: History },
    ];

    const userLinks = [
        { name: 'Dashboard', path: '/user/dashboard', icon: LayoutDashboard },
        { name: 'Riwayat Saya', path: '/user/my-attendance', icon: History },
        { name: 'Profil', path: '/user/profile', icon: User },
    ];

    const links = role === 'admin' ? adminLinks : userLinks;

    return (
        <div className="flex min-h-screen bg-[#F8FAFC]">
            {/* Sidebar */}
            <div className="w-64 bg-[#0F172A] text-white hidden md:flex flex-col">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                            <ShieldCheck size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className="font-black text-xl tracking-tight">GUEST<span className="text-primary-400">SCAN</span></h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">System v2.0</p>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {links.map((link) => {
                            const Icon = link.icon;
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                        isActive 
                                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' 
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                                    }`}
                                >
                                    <Icon size={18} />
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto p-6">
                    <button 
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-red-400 hover:bg-red-400/10 transition-all w-full"
                    >
                        <LogOut size={18} />
                        Keluar Sistem
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* Top Header */}
                <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
                    <div>
                        <h2 className="text-slate-400 font-bold text-xs uppercase tracking-widest">Selamat Datang</h2>
                        <p className="text-[#0F172A] font-black">{user.name || 'User'}</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-[#0F172A] font-bold text-sm">{user.email}</p>
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-black uppercase">{user.role}</span>
                        </div>
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                            <User size={20} className="text-slate-400" />
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
                    <Outlet />
                </main>
            </div>

            {/* Mobile Nav */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex items-center justify-between z-50">
                {links.slice(0, 4).map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                        <Link key={link.path} to={link.path} className={`flex flex-col items-center gap-1 ${isActive ? 'text-primary-600' : 'text-slate-300'}`}>
                            <Icon size={20} />
                            <span className="text-[10px] font-black uppercase tracking-tighter">{link.name.split(' ')[0]}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default Layout;
