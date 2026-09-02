import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  Building2,
  RefreshCw,
  Flame,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

import { SeverityBadge } from './SeverityBadge';
import { StatusBadge, SlaCountdownBadge } from './StatusBadge';
import { getPinIconBySeverity } from '../utils/mapIcons';
import { useTranslation } from '../i18n/LanguageContext';
import { TextToSpeechButton } from './TextToSpeechButton';

export function AdminDashboard({ complaints = [], stats, onRefresh, onSelectComplaint }) {
  const { t } = useTranslation();
  const [activeChartTab, setActiveChartTab] = useState('issueType'); // 'issueType' | 'severity' | 'status'

  const centerPosition = [12.9716, 77.5946];

  const summary = stats?.summary || {
    total: complaints.length,
    highRisk: complaints.filter(c => c.riskScore >= 70).length,
    pending: complaints.filter(c => c.status === 'Submitted' || c.status === 'Assigned').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    escalated: complaints.filter(c => c.escalated || c.status === 'Escalated').length,
    overdue: complaints.filter(c => c.isOverdue && c.status !== 'Resolved').length
  };

  const escalatedList = complaints.filter(c => c.escalated || c.status === 'Escalated' || (c.isOverdue && c.status !== 'Resolved'));

  // Aggregated Chart Data
  const chartData = {
    byIssueType: [
      { name: t('issueTypes.pothole'), count: complaints.filter(c => c.issueType === 'Pothole').length },
      { name: t('issueTypes.damagedRoad'), count: complaints.filter(c => c.issueType === 'Damaged Road').length },
      { name: t('issueTypes.waterlogging'), count: complaints.filter(c => c.issueType === 'Waterlogging').length },
      { name: t('issueTypes.obstruction'), count: complaints.filter(c => c.issueType === 'Road Obstruction').length }
    ],
    bySeverity: [
      { name: t('severity.critical'), count: complaints.filter(c => c.severity === 'Critical').length },
      { name: t('severity.high'), count: complaints.filter(c => c.severity === 'High').length },
      { name: t('severity.medium'), count: complaints.filter(c => c.severity === 'Medium').length },
      { name: t('severity.low'), count: complaints.filter(c => c.severity === 'Low').length }
    ],
    byStatus: [
      { name: t('status.submitted'), count: complaints.filter(c => c.status === 'Submitted').length },
      { name: t('status.assigned'), count: complaints.filter(c => c.status === 'Assigned').length },
      { name: t('status.inProgress'), count: complaints.filter(c => c.status === 'In Progress').length },
      { name: t('status.resolved'), count: complaints.filter(c => c.status === 'Resolved').length },
      { name: t('status.escalated'), count: complaints.filter(c => c.status === 'Escalated').length }
    ]
  };

  const getChartItems = () => {
    if (activeChartTab === 'issueType') return chartData.byIssueType;
    if (activeChartTab === 'severity') return chartData.bySeverity;
    return chartData.byStatus;
  };

  const currentChartItems = getChartItems();
  const maxChartCount = Math.max(...currentChartItems.map(d => d.count || 0), 1);

  return (
    <div className="space-y-8 py-4">
      
      {/* Executive Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
              <Building2 className="w-6 h-6 text-purple-400" />
              {t('admin.title')}
            </h2>
            <span className="text-xs bg-purple-950 text-purple-300 border border-purple-700/60 px-2 py-0.5 rounded font-mono">
              {t('admin.badge')}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {t('admin.subtitle')}
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          {t('admin.refreshTelemetry')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('admin.totalDefects')}</span>
          <div className="text-2xl font-bold text-white font-mono">{summary.total}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.highRisk')}</span>
          <div className="text-2xl font-bold text-orange-400 font-mono">{summary.highRisk}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('admin.pendingTriage')}</span>
          <div className="text-2xl font-bold text-blue-400 font-mono">{summary.pending}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('admin.resolved')}</span>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{summary.resolved}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.overdueCases')}</span>
          <div className="text-2xl font-bold text-amber-400 font-mono">{summary.overdue}</div>
        </div>

        {/* War Room Breach Card */}
        <div className="p-4 rounded-xl bg-red-950/80 border border-red-700 shadow-red-950/50 shadow-md space-y-1 animate-pulse">
          <span className="text-xs font-mono text-red-300 uppercase font-bold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-red-400" />
            {t('admin.escalatedWarRoom')}
          </span>
          <div className="text-2xl font-bold text-red-200 font-mono">{summary.escalated}</div>
        </div>
      </div>

      {/* FULL LEAFLET GIS HEATMAP & DEFECT PINS */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
              {t('admin.mapTitle')}
            </h3>
            <p className="text-xs text-slate-400">
              {t('admin.mapSubtitle')}
            </p>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-600 shadow-sm shadow-red-500/50" />
              <span className="text-slate-300">{t('severity.critical')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
              <span className="text-slate-300">{t('severity.high')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
              <span className="text-slate-300">{t('severity.medium')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className="text-slate-300">{t('severity.low')}</span>
            </span>
          </div>
        </div>

        {/* The Map Component */}
        <div className="h-[420px] rounded-xl overflow-hidden border border-slate-700 shadow-inner relative z-0">
          <MapContainer
            center={centerPosition}
            zoom={13}
            scrollWheelZoom={true}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {complaints.map((c) => {
              const icon = getPinIconBySeverity(c.severity, c.escalated || c.isOverdue);
              return (
                <Marker
                  key={c.id}
                  position={[c.latitude, c.longitude]}
                  icon={icon}
                >
                  <Popup className="roadguard-popup">
                    <div className="p-1 space-y-2 text-xs font-sans text-slate-900 min-w-[200px]">
                      <div className="flex items-center justify-between font-mono">
                        <strong className="text-blue-700">{c.id}</strong>
                        <span className="font-bold text-[10px] uppercase text-red-600">
                          {c.severity}
                        </span>
                      </div>
                      <div className="font-semibold">{c.aiDetectedIssue || c.issueType}</div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{c.description}</p>
                      <div className="text-[10px] text-slate-500 border-t pt-1">
                        <div>{c.address}</div>
                        <div>Dept: <strong>{c.department}</strong></div>
                      </div>
                      {onSelectComplaint && (
                        <button
                          onClick={() => onSelectComplaint(c)}
                          className="w-full mt-1 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] transition-colors"
                        >
                          View In Officer Worklist
                        </button>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>

      {/* TWO COLUMN: ANALYTICS CHARTS & SLA ESCALATION WAR ROOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Interactive Analytics Distribution */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white font-mono">
              {t('admin.analyticsTitle')}
            </h3>

            {/* Chart Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setActiveChartTab('issueType')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeChartTab === 'issueType' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('admin.byIssueType')}
              </button>
              <button
                onClick={() => setActiveChartTab('severity')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeChartTab === 'severity' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('admin.bySeverity')}
              </button>
              <button
                onClick={() => setActiveChartTab('status')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeChartTab === 'status' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('admin.byStatus')}
              </button>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="space-y-4">
            {currentChartItems.map((item) => {
              const pct = Math.round((item.count / maxChartCount) * 100);
              let barColor = 'from-blue-600 to-cyan-500';
              if (item.name === 'Critical' || item.name === 'Escalated' || item.name === t('severity.critical') || item.name === t('status.escalated')) barColor = 'from-red-600 to-rose-500';
              else if (item.name === 'High' || item.name === t('severity.high')) barColor = 'from-orange-600 to-amber-500';
              else if (item.name === 'Resolved' || item.name === t('status.resolved')) barColor = 'from-emerald-600 to-teal-500';

              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">{item.name}</span>
                    <span className="font-mono text-cyan-400 font-bold">{item.count} reports</span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full bg-gradient-to-r ${barColor} transition-all duration-700 rounded-full`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Department Workload Summary */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase">
              {t('admin.deptDistribution')}
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(stats?.charts?.byDepartment || [
                { name: t('departments.pwd'), count: 8 },
                { name: t('departments.drainage'), count: 3 },
                { name: t('departments.roads'), count: 2 },
                { name: t('departments.enforcement'), count: 2 }
              ]).map((dept) => (
                <div key={dept.name} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs">
                  <span className="text-slate-400 truncate block text-[11px]">{dept.name}</span>
                  <span className="text-lg font-bold text-white font-mono">{dept.count} cases</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right: Escalation War Room Table */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                <h3 className="text-base font-bold text-white font-mono">
                  {t('admin.warRoomTitle')}
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-red-400 bg-red-950/80 px-2 py-0.5 rounded border border-red-700">
                {t('admin.activeBreaches', { count: escalatedList.length })}
              </span>
            </div>

            <p className="text-xs text-slate-400">
              {t('admin.warRoomSubtitle')}
            </p>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {escalatedList.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs font-mono">
                  {t('admin.noBreaches')}
                </div>
              ) : (
                escalatedList.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-red-950/30 border border-red-800/80 hover:border-red-600 transition-colors space-y-2.5 shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-red-300 text-sm">{c.id}</span>
                        <SeverityBadge severity={c.severity} size="sm" />
                      </div>
                      <div className="flex items-center gap-2">
                        <SlaCountdownBadge
                          deadline={c.deadline}
                          status={c.status}
                          isOverdue={true}
                          timeRemaining={c.timeRemaining || t('status.overdue')}
                        />
                        <TextToSpeechButton
                          text={`SLA Escalation Alert: Complaint ${c.id} is overdue. ${c.issueType} on ${c.address}. Immediate commissioner oversight required.`}
                          size="sm"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <img src={c.imageUrl} alt={c.issueType} className="w-12 h-12 rounded-lg object-cover border border-red-900" />
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold text-white line-clamp-1">{c.aiDetectedIssue || c.issueType}</div>
                        <div className="text-slate-400 text-[11px] line-clamp-1">{c.address}</div>
                        <div className="text-red-400 font-mono text-[10px] font-semibold">
                          {c.escalationReason || 'Overdue past 12h critical resolution window.'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-red-900/50 text-[11px] font-mono">
                      <span className="text-slate-400">Dept: <strong>{c.department}</strong></span>
                      {onSelectComplaint && (
                        <button
                          onClick={() => onSelectComplaint(c)}
                          className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                        >
                          {t('admin.viewActionFile')}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 font-mono flex items-center justify-between mt-2">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              {t('admin.escalationRule')}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
