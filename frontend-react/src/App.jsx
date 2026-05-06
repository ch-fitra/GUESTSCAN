import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import EventCheckin from './pages/EventCheckin';
import Layout from './components/Layout';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminEvents from './pages/admin/Events';
import AdminEventDetails from './pages/admin/EventDetails';
import AdminAttendance from './pages/admin/AttendanceLogs';
import AdminScanner from './pages/admin/Scanner';

// User Pages
import UserDashboard from './pages/user/Dashboard';
import UserMyAttendance from './pages/user/MyAttendance';
import UserProfile from './pages/user/Profile';


const ProtectedRoute = ({ children, role }) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) return <Navigate to="/login" replace />;
    if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} replace />;
    
    return children;
};

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50 font-['Outfit'] p-6 text-center">
                    <div className="bg-white p-10 rounded-[32px] shadow-xl border border-slate-100 max-w-md">
                        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">⚠️</span>
                        </div>
                        <h2 className="text-2xl font-black text-[#0F172A] mb-4">Terjadi Kesalahan Tampilan</h2>
                        <p className="text-slate-500 mb-8 font-medium">Mohon maaf, sistem mengalami kendala saat merender halaman. Silakan refresh browser Anda.</p>
                        <button 
                            onClick={() => window.location.reload()}
                            className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold shadow-lg shadow-primary-600/20 hover:bg-primary-700 transition-all"
                        >
                            Refresh Halaman
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function App() {
    const basename = import.meta.env.BASE_URL;
    return (
        <ErrorBoundary>
            <Router basename={basename}>
                <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/checkin/:qrCode" element={<EventCheckin />} />
                
                {/* Admin Routes */}
                <Route path="/admin" element={<ProtectedRoute role="admin"><Layout role="admin" /></ProtectedRoute>}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="events" element={<AdminEvents />} />
                    <Route path="events/:id" element={<AdminEventDetails />} />
                    <Route path="attendance" element={<AdminAttendance />} />
                    <Route path="scan" element={<AdminScanner />} />
                </Route>

                {/* User Routes */}
                <Route path="/user" element={<ProtectedRoute role="user"><Layout role="user" /></ProtectedRoute>}>
                    <Route path="dashboard" element={<UserDashboard />} />

                    <Route path="my-attendance" element={<UserMyAttendance />} />
                    <Route path="profile" element={<UserProfile />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
            </Router>
        </ErrorBoundary>
    );
}

export default App;
