import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, HardHat, Building2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { LanguageSelector } from '../components/LanguageSelector';

export function AuthPortal() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Top Header with Language Selector */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between mb-8 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <span className="text-base font-bold font-mono text-white tracking-wider">
            ROAD GUARD <span className="text-cyan-400">AI</span>
          </span>
        </div>

        <LanguageSelector />
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto w-full space-y-10">
        
        {/* Title & Tagline */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/70 border border-blue-600/30 text-blue-300 text-xs font-mono font-semibold tracking-wider uppercase">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            {t('auth.portalTitle')}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-mono tracking-tight">
            ROAD GUARD <span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto font-light leading-relaxed">
            {t('tagline')}
          </p>
        </div>

        {/* 3 Clear Access Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Citizen Access */}
          <div
            onClick={() => navigate('/login/citizen')}
            className="group relative rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/70 p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-blue-950/50 cursor-pointer"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                <User className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest font-bold block">
                  Public Services
                </span>
                <h3 className="text-lg font-bold text-white font-mono group-hover:text-blue-300 transition-colors">
                  {t('auth.citizenCardTitle')}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t('auth.citizenCardDesc')}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/80 mt-6 flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:text-blue-300">
              <span>{t('auth.citizenCardBtn')}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 2: Municipal Officer Access */}
          <div
            onClick={() => navigate('/login/officer')}
            className="group relative rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/70 p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-950/50 cursor-pointer"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                <HardHat className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-bold block">
                  Field Operations
                </span>
                <h3 className="text-lg font-bold text-white font-mono group-hover:text-indigo-300 transition-colors">
                  {t('auth.officerCardTitle')}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t('auth.officerCardDesc')}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/80 mt-6 flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
              <span>{t('auth.officerCardBtn')}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: Executive Administrator Access */}
          <div
            onClick={() => navigate('/login/admin')}
            className="group relative rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/70 p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-purple-950/50 cursor-pointer"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-bold block">
                  Command & Oversight
                </span>
                <h3 className="text-lg font-bold text-white font-mono group-hover:text-purple-300 transition-colors">
                  {t('auth.adminCardTitle')}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t('auth.adminCardDesc')}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/80 mt-6 flex items-center justify-between text-xs font-semibold text-purple-400 group-hover:text-purple-300">
              <span>{t('auth.adminCardBtn')}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>

        {/* Footer Note */}
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors underline"
          >
            {t('nav.workflow')} & System Architecture Overview
          </button>
        </div>

      </div>

    </div>
  );
}
