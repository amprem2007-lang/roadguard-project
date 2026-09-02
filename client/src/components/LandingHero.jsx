import React, { useState } from 'react';
import {
  Camera,
  Cpu,
  BarChart3,
  GitFork,
  Clock,
  Flame,
  CheckCircle,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  FileCheck2
} from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export function LandingHero({ onGetStarted }) {
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(1);

  const workflowSteps = [
    {
      step: 1,
      id: 'REPORT',
      title: 'Report',
      icon: Camera,
      color: 'from-blue-600 to-cyan-500',
      tag: 'Citizen Mobile/Web',
      summary: 'Citizen captures road defect photo with GPS geolocation and description.',
      details: 'Instant coordinate capture via HTML5 Geolocation with interactive pin dropping on OpenStreetMap. Citizens can upload camera photos or choose preloaded defect test cases.'
    },
    {
      step: 2,
      id: 'AI VERIFY',
      title: 'AI Verify',
      icon: Cpu,
      color: 'from-cyan-500 to-teal-500',
      tag: 'RoadGuard Vision Engine',
      summary: 'AI analyzes image, classifies defect type, and assesses structural confidence.',
      details: 'Evaluates defect category (Pothole, Damaged Road, Waterlogging, Obstruction) and calculates classification confidence (85–98%). Modular design ready for YOLOv8/v9 integration.'
    },
    {
      step: 3,
      id: 'PRIORITIZE',
      title: 'Prioritize',
      icon: BarChart3,
      color: 'from-teal-500 to-amber-500',
      tag: '0–100 Risk Engine',
      summary: 'Calculates 0–100 Risk Score and assigns severity (Low, Medium, High, Critical).',
      details: 'Aggregates depth, lane blockage, vehicle speed zones, and pedestrian proximity to compute a dynamic Risk Score, mapping defects to severity levels and configurable SLA timers.'
    },
    {
      step: 4,
      id: 'ROUTE',
      title: 'Route',
      icon: GitFork,
      color: 'from-amber-500 to-orange-500',
      tag: 'Geospatial & Department Router',
      summary: 'Checks for duplicates (<50m proximity) and auto-assigns municipal department.',
      details: 'Haversine geospatial algorithm cross-checks nearby active complaints within 50 meters to prevent duplicate work. Auto-routes directly to PWD, Drainage, or Municipal Enforcement.'
    },
    {
      step: 5,
      id: 'TRACK',
      title: 'Track',
      icon: Clock,
      color: 'from-orange-500 to-purple-500',
      tag: 'Real-Time SLA Engine',
      summary: 'Officer receives assigned worklist with real-time countdown timer.',
      details: 'Provides field crews with live task priorities, defect photos, navigation coordinates, and dynamic countdown timers (12h for Critical, 24h for High, 48h for Medium).'
    },
    {
      step: 6,
      id: 'ESCALATE',
      title: 'Escalate',
      icon: Flame,
      color: 'from-purple-500 to-red-600',
      tag: 'Automated Breach Warning',
      summary: 'Unresolved defects past SLA deadline automatically escalate to Admin War Room.',
      details: 'Prevents citizen complaints from disappearing into municipal backlogs. Overdue defects turn glowing red, notifying the Municipal Commissioner for emergency reassignment.'
    },
    {
      step: 7,
      id: 'VERIFY REPAIR',
      title: 'Verify Repair',
      icon: FileCheck2,
      color: 'from-red-600 to-emerald-500',
      tag: 'Before/After Vision AI',
      summary: 'Officer submits after-repair photo; AI verifies surface leveling & quality.',
      details: 'Compares initial defect image with post-repair photo, checking asphalt surface flatness, perimeter bitumen edge sealing, compaction density, and construction debris clearance.'
    },
    {
      step: 8,
      id: 'RESOLVE',
      title: 'Resolve',
      icon: ShieldCheck,
      color: 'from-emerald-500 to-green-400',
      tag: 'Auditable Resolution',
      summary: 'Defect marked Resolved with digital verification score & certificate.',
      details: 'Citizen receives resolution confirmation with before & after image proof. Eliminates ghost repairs and establishes verifiable civic accountability.'
    }
  ];

  const currentWorkflow = workflowSteps.find(s => s.step === activeStep) || workflowSteps[0];
  const CurrentIcon = currentWorkflow.icon;

  return (
    <div className="space-y-10 py-6">
      
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.1),transparent_50%)]" />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-600/40 text-blue-300 text-xs font-mono font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            {t('hero.badge')}
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white font-mono">
            {t('hero.title')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">AI</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
            {t('hero.subtitle')}
          </p>

          {/* Quick Action CTA */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onGetStarted('citizen')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              {t('hero.reportBtn')}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onGetStarted('officer')}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm transition-all flex items-center gap-2"
            >
              {t('hero.officerBtn')}
            </button>

            <button
              onClick={() => onGetStarted('admin')}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm transition-all flex items-center gap-2"
            >
              {t('hero.adminBtn')}
            </button>
          </div>
        </div>
      </div>

      {/* Problem vs. Road Guard AI Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Legacy Complaints Flaws */}
        <div className="rounded-xl bg-red-950/20 border border-red-900/40 p-6 space-y-4">
          <div className="flex items-center gap-2 text-red-400 font-mono font-bold text-sm tracking-wider uppercase">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            {t('hero.problemTitle')}
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-bold">✕</span>
              <span>{t('hero.problemManual')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-bold">✕</span>
              <span>{t('hero.problemDuplicates')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-bold">✕</span>
              <span>{t('hero.problemDeadlines')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-bold">✕</span>
              <span>{t('hero.problemProof')}</span>
            </li>
          </ul>
        </div>

        {/* Road Guard AI Solution */}
        <div className="rounded-xl bg-emerald-950/20 border border-emerald-900/40 p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-sm tracking-wider uppercase">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            {t('hero.solutionTitle')}
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>{t('hero.solutionVision')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>{t('hero.solutionDeduplication')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>{t('hero.solutionEscalation')}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>{t('hero.solutionVerification')}</span>
            </li>
          </ul>
        </div>

      </div>

      {/* 8-Step Interactive Visual Workflow */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase text-cyan-400 tracking-wider">
              {t('hero.lifecycleSubtitle')}
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">
              {t('hero.lifecycleTitle')}
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {t('hero.lifecycleHint')}
          </span>
        </div>

        {/* Workflow Progression Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {workflowSteps.map((step) => {
            const Icon = step.icon;
            const isSelected = activeStep === step.step;
            return (
              <button
                key={step.step}
                onClick={() => setActiveStep(step.step)}
                className={`relative flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-blue-600/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 bg-gradient-to-tr ${step.color} text-white shadow-md`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono font-semibold">{step.id}</span>
                <span className="text-[9px] text-slate-500 font-mono mt-0.5">Step {step.step}</span>
              </button>
            );
          })}
        </div>

        {/* Detailed Inspection Card for Active Step */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-tr ${currentWorkflow.color} text-white shadow-xl`}
          >
            <CurrentIcon className="w-7 h-7" />
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-400">
                {t('hero.stage')} {currentWorkflow.step} {t('hero.of')} 8: {currentWorkflow.id}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                • {currentWorkflow.tag}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">{currentWorkflow.summary}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{currentWorkflow.details}</p>
          </div>

          <div className="shrink-0 flex sm:flex-col gap-2">
            <button
              onClick={() => setActiveStep(prev => (prev < 8 ? prev + 1 : 1))}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1"
            >
              {t('hero.nextStage')}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
