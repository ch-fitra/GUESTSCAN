import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner'; // Still keep admin-side scan for flexibility
import Guests from './pages/Guests';
import Attendance from './pages/Attendance';
import MasterQR from './pages/MasterQR';
import GuestRegister from './pages/GuestRegister';
import GuestScan from './pages/GuestScan';
import CheckIn from './pages/CheckIn';

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

const PublicRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (token) {
        return <Navigate to="/dashboard" replace />;
    }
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
    return (
        <ErrorBoundary>
            <Router>
                <Routes>
                {/* Public Routes */}
                <Route path="/login" element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                } />
                <Route path="/register" element={<GuestRegister />} />
                <Route path="/guest/scan" element={<GuestScan />} />
                <Route path="/checkin" element={<CheckIn />} />
                
                {/* Protected Routes */}
                <Route path="/" element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="scan" element={<Scanner />} />
                    <Route path="master-qr" element={<MasterQR />} />
                    <Route path="guests" element={<Guests />} />
                    <Route path="attendance" element={<Attendance />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            </Router>
        </ErrorBoundary>
    );
}

export default App;
