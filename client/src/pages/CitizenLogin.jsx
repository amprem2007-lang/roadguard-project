import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, ArrowRight, AlertCircle, ArrowLeft, Shield } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSelector } from '../components/LanguageSelector';

export function CitizenLogin() {
  const { t } = useTranslation();
  const { loginCitizen } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(t('auth.fieldRequired'));
      return;
    }
    if (!password) {
      setError(t('auth.fieldRequired'));
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await loginCitizen(identifier.trim(), password);
      // Navigate to intended destination or /citizen
      const target = location.state?.from?.pathname || '/citizen';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Top Header */}
      <div className="max-w-md mx-auto w-full flex items-center justify-between mb-6 pb-3 border-b border-slate-800">
        <Link to="/login" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('auth.backToPortal')}</span>
        </Link>
        <LanguageSelector />
      </div>

      {/* Main Form Card */}
      <div className="max-w-md mx-auto w-full rounded-2xl bg-slate-900/95 border border-slate-800 p-8 space-y-6 shadow-2xl">
        
        {/* Card Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/40 mx-auto flex items-center justify-center text-blue-400 shadow-md">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white font-mono">
            {t('auth.citizenLoginTitle')}
          </h2>
          <p className="text-xs text-slate-400">
            {t('auth.citizenLoginSubtitle')}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-3 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Forgot Password Toast */}
        {forgotNotice && (
          <div className="p-3 bg-blue-950/80 border border-blue-800 text-blue-300 text-xs rounded-xl flex items-center justify-between animate-fade-in">
            <span>{t('auth.forgotPasswordNotice')}</span>
            <button onClick={() => setForgotNotice(false)} className="text-slate-400 hover:text-white text-xs font-bold px-1">✕</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Mobile / Email Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              {t('auth.identifierCitizen')}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder={t('auth.identifierCitizenPlaceholder')}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Password Field with Visibility Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 block">
                {t('auth.password')}
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice(true)}
                className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
              >
                {t('auth.forgotPassword')}
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t('auth.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-2"
          >
            {isLoading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t('auth.signingIn')}</span>
              </>
            ) : (
              <>
                <span>{t('auth.login')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>

        </form>

        {/* Create Citizen Account Link */}
        <div className="pt-4 border-t border-slate-800/80 text-center space-y-2">
          <p className="text-xs text-slate-400">
            {t('auth.noAccount')}
          </p>
          <Link
            to="/register"
            className="inline-block w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-cyan-300 transition-colors"
          >
            {t('auth.createAccount')}
          </Link>
        </div>

      </div>

    </div>
  );
}
