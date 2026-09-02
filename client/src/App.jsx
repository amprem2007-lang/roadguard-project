import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { CitizenDashboard } from './components/CitizenDashboard';
import { OfficerDashboard } from './components/OfficerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

import { AuthPortal } from './pages/AuthPortal';
import { CitizenLogin } from './pages/CitizenLogin';
import { CitizenRegister } from './pages/CitizenRegister';
import { OfficerLogin } from './pages/OfficerLogin';
import { AdminLogin } from './pages/AdminLogin';
import { AccessDenied } from './pages/AccessDenied';

import { fetchComplaints, fetchDashboardStats } from './services/api';
import { Shield } from 'lucide-react';
import { useTranslation } from './i18n/LanguageContext';

export function App() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // Global complaints and dashboard telemetry
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [compRes, statsRes] = await Promise.all([
        fetchComplaints(),
        fetchDashboardStats()
      ]);
      setComplaints(compRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto-refresh telemetry every 30 seconds for live civic updates
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Determine active tab for navbar styling based on current path
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.startsWith('/citizen')) return 'citizen';
    if (path.startsWith('/officer')) return 'officer';
    if (path.startsWith('/admin')) return 'admin';
    return 'overview';
  };

  const handleGetStarted = (role) => {
    navigate(`/${role}`);
  };

  const handleInspectFromMap = (complaint) => {
    navigate('/officer');
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950 font-sans">
      
      {/* Main Civic Navigation Header */}
      <Navbar
        activeTab={getActiveTab()}
        stats={stats}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {isLoading && complaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <p className="font-mono text-sm text-slate-400">Loading Road Guard AI civic telemetry...</p>
          </div>
        ) : (
          <Routes>
            {/* Public Overview & Landing */}
            <Route path="/" element={<LandingHero onGetStarted={handleGetStarted} />} />
            
            {/* Authentication & Access Control Routes */}
            <Route path="/login" element={<AuthPortal />} />
            <Route path="/login/citizen" element={<CitizenLogin />} />
            <Route path="/login/officer" element={<OfficerLogin />} />
            <Route path="/login/admin" element={<AdminLogin />} />
            <Route path="/register" element={<CitizenRegister />} />
            <Route path="/access-denied" element={<AccessDenied />} />

            {/* Protected Citizen Routes */}
            <Route
              path="/citizen"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenDashboard complaints={complaints} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/report"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenDashboard complaints={complaints} onRefresh={loadData} initialTab="report" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/complaints"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenDashboard complaints={complaints} onRefresh={loadData} initialTab="track" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/complaints/:id"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenDashboard complaints={complaints} onRefresh={loadData} initialTab="track" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/profile"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenDashboard complaints={complaints} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />

            {/* Protected Municipal Officer Routes */}
            <Route
              path="/officer"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer/complaints"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer/complaints/:id"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer/map"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer/verification"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer/escalations"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerDashboard complaints={complaints} stats={stats} onRefresh={loadData} />
                </ProtectedRoute>
              }
            />

            {/* Protected Executive Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/map"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/escalations"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    complaints={complaints}
                    stats={stats}
                    onRefresh={loadData}
                    onSelectComplaint={handleInspectFromMap}
                  />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}

      </main>

      {/* Civic Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="text-white font-bold">{t('appName')}</span>
            <span>— {t('footer.platform')}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>{t('footer.version')}</span>
            <span>•</span>
            <span>{t('footer.cvReady')}</span>
            <span>•</span>
            <span>{t('footer.map')}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
