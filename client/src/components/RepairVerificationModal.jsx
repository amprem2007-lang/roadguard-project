import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  FileCheck2,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { verifyRepair } from '../services/api';
import { useTranslation } from '../i18n/LanguageContext';
import { TextToSpeechButton } from './TextToSpeechButton';

export function RepairVerificationModal({ complaint, isOpen, onClose, onVerified }) {
  const { t } = useTranslation();
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [forceFail, setForceFail] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !complaint) return null;

  const beforeImg = complaint.beforeImage || complaint.imageUrl;
  const afterImg = complaint.afterImage || 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80';

  const handleRunVerification = async () => {
    setIsVerifying(true);
    setErrorMsg('');
    try {
      const res = await verifyRepair(complaint.id, { forceFail });
      setVerificationResult(res.verification);
      
      if (res.verification.verified) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      if (onVerified) {
        onVerified(res.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const currentResult = verificationResult || (complaint.verificationStatus !== 'Pending' && complaint.verificationDetails ? {
    verified: complaint.verificationStatus === 'VERIFIED',
    verificationScore: complaint.verificationScore || 94,
    status: complaint.verificationStatus,
    reason: complaint.repairNotes || 'Defect crater verified and bitumen leveled flush with roadway.',
    details: complaint.verificationDetails
  } : null);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white font-mono">
                  {t('verification.title')}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {t('verification.caseId')} <span className="text-cyan-400 font-bold">{complaint.id}</span> • {complaint.issueType}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>

        {/* Side-by-Side BEFORE & AFTER Imagery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* BEFORE Image Card */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
                {t('verification.beforeTitle')}
              </span>
              <span className="text-[10px] font-mono text-slate-500">{t('verification.beforeSubtitle')}</span>
            </div>
            <div className="relative h-60 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner group">
              <img src={beforeImg} alt="Before repair" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-rose-950/90 text-rose-300 border border-rose-700 text-xs font-mono px-2.5 py-1 rounded-md shadow font-bold">
                {t('officer.beforeImage')}
              </div>
            </div>
          </div>

          {/* AFTER Image Card */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                {t('verification.afterTitle')}
              </span>
              <span className="text-[10px] font-mono text-slate-500">{t('verification.afterSubtitle')}</span>
            </div>
            <div className="relative h-60 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner group">
              <img src={afterImg} alt="After repair" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-emerald-950/90 text-emerald-300 border border-emerald-700 text-xs font-mono px-2.5 py-1 rounded-md shadow font-bold">
                {t('status.resolved')}
              </div>
            </div>
          </div>

        </div>

        {/* Verification Controls Bar */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                {t('verification.engineTitle')}
              </span>
            </div>

            {/* Quality Audit scenario toggle */}
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer font-mono">
              <input
                type="checkbox"
                checked={forceFail}
                onChange={(e) => setForceFail(e.target.checked)}
                className="rounded border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <span>{t('verification.simRework')}</span>
            </label>
          </div>

          {/* Action Button */}
          {!currentResult && (
            <div className="flex justify-center py-2">
              <button
                onClick={handleRunVerification}
                disabled={isVerifying}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    {t('verification.runningVerification')}
                  </>
                ) : (
                  <>
                    <FileCheck2 className="w-4 h-4 text-cyan-200" />
                    {t('verification.runVerification')}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-950 text-red-300 rounded-lg text-xs font-mono">
              {errorMsg}
            </div>
          )}

          {/* Verification Results Panel */}
          {currentResult && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 font-mono">{t('officer.tableStatus')}:</span>
                  <div className="flex items-center gap-2">
                    {currentResult.status === 'VERIFIED' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold font-mono text-sm tracking-wider">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        {t('verification.verified')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950 text-red-300 border border-red-700 font-bold font-mono text-sm tracking-wider">
                        <AlertOctagon className="w-4 h-4 text-red-400" />
                        {t('verification.insufficient')}
                      </span>
                    )}
                    <span className="text-xs font-mono text-slate-400">
                      {t('verification.score')}: <strong className="text-white text-sm">{currentResult.verificationScore}%</strong>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono text-cyan-400 font-semibold">{t('verification.algorithm')}</span>
                </div>
              </div>

              {/* Structural Checklist Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    name: t('verification.surfaceLeveling'),
                    passed: currentResult.status === 'VERIFIED',
                    score: currentResult.details?.surfaceLeveling?.score || (currentResult.status === 'VERIFIED' ? 95 : 38)
                  },
                  {
                    name: t('verification.edgeSealing'),
                    passed: currentResult.status === 'VERIFIED',
                    score: currentResult.details?.edgeSealing?.score || (currentResult.status === 'VERIFIED' ? 92 : 40)
                  },
                  {
                    name: t('verification.debrisClearance'),
                    passed: true,
                    score: currentResult.details?.debrisClearance?.score || 98
                  },
                  {
                    name: t('verification.compaction'),
                    passed: currentResult.status === 'VERIFIED',
                    score: currentResult.details?.structuralCompaction?.score || (currentResult.status === 'VERIFIED' ? 94 : 45)
                  }
                ].map((item) => (
                  <div key={item.name} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium truncate">{item.name}</span>
                      <span className={`text-[10px] font-bold ${item.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                        {item.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.passed ? 'bg-emerald-500' : 'bg-red-500'}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Verification Remarks with Text-to-Speech */}
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono flex items-start justify-between gap-2">
                <div>
                  <strong>{t('verification.analysisVerdict')}</strong> {currentResult.reason}
                </div>
                <TextToSpeechButton text={currentResult.reason} size="sm" />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  {t('verification.closeAndUpdate')}
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
