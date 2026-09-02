import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, Play, Sparkles, RefreshCw, Flame } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export function StatusBadge({ status, isEscalated = false, size = 'md' }) {
  const { t } = useTranslation();

  const configs = {
    Submitted: {
      labelKey: 'status.submitted',
      bg: 'bg-slate-800 text-slate-300 border-slate-700',
      icon: Clock
    },
    'AI Verified': {
      labelKey: 'status.aiVerified',
      bg: 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60',
      icon: Sparkles
    },
    Assigned: {
      labelKey: 'status.assigned',
      bg: 'bg-blue-950/80 text-blue-300 border-blue-700/60',
      icon: Clock
    },
    'In Progress': {
      labelKey: 'status.inProgress',
      bg: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60',
      icon: Play
    },
    'Repair Submitted': {
      labelKey: 'status.repairSubmitted',
      bg: 'bg-purple-950/80 text-purple-300 border-purple-700/60',
      icon: RefreshCw
    },
    'Verification Pending': {
      labelKey: 'status.verificationPending',
      bg: 'bg-yellow-950/80 text-yellow-300 border-yellow-700/60',
      icon: Sparkles
    },
    Resolved: {
      labelKey: 'status.resolved',
      bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60',
      icon: CheckCircle2
    },
    Escalated: {
      labelKey: 'status.escalated',
      bg: 'bg-rose-950/90 text-rose-200 border-rose-600 shadow-rose-950/50 animate-pulse',
      icon: Flame
    },
    'Rework Required': {
      labelKey: 'status.reworkRequired',
      bg: 'bg-red-950/80 text-red-300 border-red-700/60',
      icon: AlertTriangle
    }
  };

  const conf = isEscalated ? configs.Escalated : (configs[status] || configs.Submitted);
  const Icon = conf.icon;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';
  const label = t(conf.labelKey);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border shadow-sm ${conf.bg} ${sizeClasses} tracking-wide font-medium`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}

export function SlaCountdownBadge({ deadline, status, isOverdue, timeRemaining }) {
  const { t } = useTranslation();

  if (status === 'Resolved') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-800/40">
        <CheckCircle2 className="w-3 h-3" />
        {t('status.resolved')}
      </span>
    );
  }

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-red-300 bg-red-950/90 px-2 py-0.5 rounded border border-red-700 shadow-sm animate-pulse">
        <AlertTriangle className="w-3 h-3 text-red-400" />
        {timeRemaining || t('status.overdue')}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-300 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
      <Clock className="w-3 h-3 text-amber-400" />
      {timeRemaining || 'Active'}
    </span>
  );
}
