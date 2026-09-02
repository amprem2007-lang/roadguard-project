import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';

export function AccessDenied() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleReturn = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role === 'officer') {
      navigate('/officer');
    } else if (user?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/citizen');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-red-900/60 p-8 text-center space-y-6 shadow-2xl shadow-red-950/40">
        
        <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-700/60 mx-auto flex items-center justify-center text-red-400 shadow-lg">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 bg-red-950 px-2.5 py-1 rounded-full border border-red-800">
            HTTP 403 • Restricted
          </span>
          <h2 className="text-2xl font-bold text-white font-mono mt-2">
            {t('auth.accessDeniedTitle')}
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            {t('auth.accessDeniedMessage')}
          </p>
        </div>

        {isAuthenticated && user && (
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
            <span className="text-slate-500 block text-[10px] uppercase">Authenticated Identity:</span>
            <span className="font-bold text-white">{user.name}</span> ({user.role?.toUpperCase()})
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={handleReturn}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            <Home className="w-4 h-4" />
            {t('auth.returnToAuthorized')}
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Overview
          </button>
        </div>

      </div>
    </div>
  );
}
