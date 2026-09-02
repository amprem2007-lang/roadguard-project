import React from 'react';
import { AlertTriangle, AlertOctagon, Info, AlertCircle } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export function SeverityBadge({ severity, showIcon = true, size = 'md' }) {
  const { t } = useTranslation();
  const sev = (severity || 'Medium').toLowerCase();

  const configs = {
    critical: {
      labelKey: 'severity.critical',
      bg: 'bg-red-950/80 text-red-300 border-red-700/60 shadow-red-950/40',
      icon: AlertOctagon,
      dot: 'bg-red-500 animate-ping'
    },
    high: {
      labelKey: 'severity.high',
      bg: 'bg-orange-950/80 text-orange-300 border-orange-700/60 shadow-orange-950/40',
      icon: AlertTriangle,
      dot: 'bg-orange-500'
    },
    medium: {
      labelKey: 'severity.medium',
      bg: 'bg-amber-950/80 text-amber-300 border-amber-700/60 shadow-amber-950/40',
      icon: AlertCircle,
      dot: 'bg-amber-500'
    },
    low: {
      labelKey: 'severity.low',
      bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 shadow-emerald-950/40',
      icon: Info,
      dot: 'bg-emerald-500'
    }
  };

  const conf = configs[sev] || configs.medium;
  const Icon = conf.icon;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';
  const label = t(conf.labelKey);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-sm ${conf.bg} ${sizeClasses} tracking-wider font-mono uppercase`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      {label}
    </span>
  );
}

export function RiskScoreBar({ score = 50, compact = false }) {
  const { t } = useTranslation();
  let color = 'bg-emerald-500';
  let textColor = 'text-emerald-400';
  if (score >= 80) {
    color = 'bg-red-500';
    textColor = 'text-red-400';
  } else if (score >= 60) {
    color = 'bg-orange-500';
    textColor = 'text-orange-400';
  } else if (score >= 40) {
    color = 'bg-amber-500';
    textColor = 'text-amber-400';
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div className={`h-full ${color}`} style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
        </div>
        <span className={`text-xs font-mono font-bold ${textColor}`}>{score}/100</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-400">{t('aiAnalysis.riskScore')}</span>
        <span className={`font-mono font-bold ${textColor}`}>{score}/100</span>
      </div>
      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
        <div
          className={`h-full ${color} transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}
