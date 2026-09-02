import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  HardHat,
  Building2,
  User,
  Flame,
  Layers,
  LogOut,
  ChevronDown,
  Settings,
  LogIn,
  BadgeCheck
} from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { useTranslation } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';

export function Navbar({ activeTab, setActiveTab, stats }) {
  const { t } = useTranslation();
  const { user, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  const overdueCount = stats?.summary?.overdue || 0;
  const escalatedCount = stats?.summary?.escalated || 0;

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    await logout();
    navigate('/login');
  };

  const getRoleIcon = () => {
    if (role === 'officer') return <HardHat className="w-3.5 h-3.5 text-indigo-400" />;
    if (role === 'admin') return <Building2 className="w-3.5 h-3.5 text-purple-400" />;
    return <User className="w-3.5 h-3.5 text-cyan-400" />;
  };

  const getRoleBadgeColor = () => {
    if (role === 'officer') return 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60';
    if (role === 'admin') return 'bg-purple-950/80 text-purple-300 border-purple-700/60';
    return 'bg-blue-950/80 text-cyan-300 border-blue-700/60';
  };

  const getRoleLabel = () => {
    if (role === 'officer') return t('nav.loginAsOfficer');
    if (role === 'admin') return t('nav.loginAsAdmin');
    return t('nav.loginAsCitizen');
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-wider text-white font-mono">
                  ROAD GUARD <span className="text-cyan-400">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 px-1.5 py-0.5 rounded">
                  {t('civicPortalBadge')}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Quick Tab Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
            <Link
              to="/citizen"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'citizen'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              {t('nav.citizenPortal')}
            </Link>

            <Link
              to="/officer"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'officer'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              {t('nav.officerDashboard')}
            </Link>

            <Link
              to="/admin"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'admin'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              {t('nav.adminCommand')}
            </Link>

            <Link
              to="/"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'overview'
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {t('nav.workflow')}
            </Link>
          </nav>

          {/* Right Area: Alerts, User Profile or Sign In, Language */}
          <div className="flex items-center gap-3">
            
            {/* Escalation Alerts Counter for Officers and Admins */}
            {(escalatedCount > 0 || overdueCount > 0) && (
              <Link
                to="/admin"
                className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs font-semibold animate-pulse"
                title="Active SLA Escalations Requiring Immediate Action"
              >
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>{t('nav.escalatedAlert', { count: escalatedCount })}</span>
                {overdueCount > 0 && <span className="text-slate-400">| {t('nav.overdueAlert', { count: overdueCount })}</span>}
              </Link>
            )}

            {/* Authenticated User Profile Dropdown or Sign In Button */}
            {isAuthenticated && user ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-xs font-medium text-white transition-all shadow-sm"
                  aria-expanded={isProfileOpen}
                >
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    {getRoleIcon()}
                  </div>
                  <div className="text-left hidden sm:block">
                    <span className="font-semibold block leading-tight truncate max-w-[120px]">{user.name}</span>
                    <span className="text-[10px] text-slate-400 block leading-tight font-mono capitalize">{getRoleLabel()}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Popover Menu */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl z-50 p-2 space-y-2 animate-fade-in">
                    
                    {/* User Summary Box */}
                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-xs truncate">{user.name}</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                      
                      {/* Department / Badge Details */}
                      {user.department && (
                        <div className="text-[10px] font-mono text-indigo-300 pt-1 border-t border-slate-800/80">
                          {user.department}
                        </div>
                      )}
                      {user.badgeNumber && (
                        <div className="text-[10px] font-mono text-cyan-400">
                          Badge: {user.badgeNumber}
                        </div>
                      )}
                      {user.mobile && (
                        <div className="text-[10px] font-mono text-slate-400">
                          Mobile: {user.mobile}
                        </div>
                      )}

                      <div className="pt-1.5 flex items-center gap-1">
                        <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${getRoleBadgeColor()}`}>
                          {user.role}
                        </span>
                      </div>
                    </div>

                    {/* Navigation Actions */}
                    <div className="space-y-0.5 text-xs">
                      {role === 'citizen' && (
                        <Link
                          to="/citizen"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{t('nav.citizenPortal')}</span>
                        </Link>
                      )}

                      {role === 'officer' && (
                        <Link
                          to="/officer"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                          <HardHat className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{t('nav.officerDashboard')}</span>
                        </Link>
                      )}

                      {role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5 text-purple-400" />
                          <span>{t('nav.adminCommand')}</span>
                        </Link>
                      )}

                      {/* Logout Action */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors text-left font-medium border-t border-slate-800 mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t('auth.logout')}</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('auth.signIn')}</span>
              </Link>
            )}

            {/* Language Selector Dropdown */}
            <LanguageSelector />
          </div>

        </div>
      </div>
    </header>
  );
}
