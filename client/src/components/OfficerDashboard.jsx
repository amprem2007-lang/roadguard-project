import React, { useState } from 'react';
import {
  HardHat,
  Search,
  AlertTriangle,
  Play,
  FileCheck2,
  Eye,
  Flame,
  Upload,
  Layers
} from 'lucide-react';

import { SeverityBadge, RiskScoreBar } from './SeverityBadge';
import { StatusBadge, SlaCountdownBadge } from './StatusBadge';
import { RepairVerificationModal } from './RepairVerificationModal';
import { startWork, submitRepair } from '../services/api';
import { SAMPLE_IMAGES } from '../constants/sampleImages';
import { useTranslation } from '../i18n/LanguageContext';
import { TextToSpeechButton } from './TextToSpeechButton';

export function OfficerDashboard({ complaints = [], stats, onRefresh }) {
  const { t } = useTranslation();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Selected complaint for modal details
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Repair Submission Modal
  const [isRepairModalOpen, setIsRepairModalOpen] = useState(false);
  const [repairingComplaint, setRepairingComplaint] = useState(null);
  const [afterImageFile, setAfterImageFile] = useState(null);
  const [afterImagePreview, setAfterImagePreview] = useState(SAMPLE_IMAGES[4].url);
  const [repairNotes, setRepairNotes] = useState('Hot-mix asphalt patch rolled flush with grade.');
  const [isSubmittingRepair, setIsSubmittingRepair] = useState(false);

  // Verification Studio Modal
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verifyingComplaint, setVerifyingComplaint] = useState(null);

  // Action: Start Work
  const handleStartWork = async (complaintId) => {
    try {
      await startWork(complaintId);
      if (onRefresh) onRefresh();
      if (selectedComplaint && selectedComplaint.id === complaintId) {
        setSelectedComplaint(prev => ({ ...prev, status: 'In Progress' }));
      }
    } catch (err) {
      alert('Error starting work: ' + err.message);
    }
  };

  // Open Repair Submission Modal
  const handleOpenRepairModal = (complaint) => {
    setRepairingComplaint(complaint);
    setAfterImageFile(null);
    setAfterImagePreview(SAMPLE_IMAGES[4].url);
    setIsRepairModalOpen(true);
  };

  // Submit Repair
  const handleSubmitRepair = async (e) => {
    e.preventDefault();
    if (!repairingComplaint) return;

    setIsSubmittingRepair(true);
    try {
      if (afterImageFile) {
        const formData = new FormData();
        formData.append('afterImage', afterImageFile);
        formData.append('repairNotes', repairNotes);
        await submitRepair(repairingComplaint.id, formData);
      } else {
        await submitRepair(repairingComplaint.id, {
          afterImageUrl: afterImagePreview,
          repairNotes
        });
      }

      setIsRepairModalOpen(false);
      if (onRefresh) onRefresh();

      // Open AI verification immediately for confirmation
      setVerifyingComplaint({
        ...repairingComplaint,
        afterImage: afterImagePreview,
        status: 'Verification Pending',
        repairNotes
      });
      setIsVerificationModalOpen(true);
    } catch (err) {
      alert('Error submitting repair: ' + err.message);
    } finally {
      setIsSubmittingRepair(false);
    }
  };

  // Open Verification Modal directly
  const handleOpenVerifyModal = (complaint) => {
    setVerifyingComplaint(complaint);
    setIsVerificationModalOpen(true);
  };

  // Filter complaints list
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch =
      !searchTerm ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.issueType?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Overdue' ? c.isOverdue && c.status !== 'Resolved' : c.status === statusFilter);

    const matchesSeverity = severityFilter === 'All' || c.severity === severityFilter;
    const matchesDepartment = departmentFilter === 'All' || c.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesSeverity && matchesDepartment;
  });

  const summary = stats?.summary || {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Submitted' || c.status === 'Assigned').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    highRisk: complaints.filter(c => c.riskScore >= 70).length,
    overdue: complaints.filter(c => c.isOverdue && c.status !== 'Resolved').length,
    escalated: complaints.filter(c => c.escalated || c.status === 'Escalated').length
  };

  return (
    <div className="space-y-8 py-4">
      
      {/* Officer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
              <HardHat className="w-6 h-6 text-indigo-400" />
              {t('officer.title')}
            </h2>
            <span className="text-xs bg-indigo-950 text-indigo-300 border border-indigo-700/60 px-2 py-0.5 rounded font-mono">
              {t('officer.badge')}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {t('officer.inspectorInfo')}
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.totalAssigned')}</span>
          <div className="text-2xl font-bold text-white font-mono">{summary.total}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.pending')}</span>
          <div className="text-2xl font-bold text-blue-400 font-mono">{summary.pending}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.inProgress')}</span>
          <div className="text-2xl font-bold text-indigo-400 font-mono">{summary.inProgress}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-slate-400 uppercase">{t('officer.highRisk')}</span>
          <div className="text-2xl font-bold text-orange-400 font-mono">{summary.highRisk}</div>
        </div>

        {/* Overdue Card with RED styling */}
        <div className={`p-4 rounded-xl shadow-md space-y-1 border ${
          summary.overdue > 0
            ? 'bg-red-950/80 border-red-700 shadow-red-950/50 animate-pulse'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <span className="text-xs font-mono text-red-300 uppercase font-bold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            {t('officer.overdueCases')}
          </span>
          <div className="text-2xl font-bold text-red-200 font-mono">{summary.overdue}</div>
        </div>

        {/* Escalated Card */}
        <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-800 shadow-md space-y-1">
          <span className="text-xs font-mono text-rose-300 uppercase font-bold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            {t('officer.escalated')}
          </span>
          <div className="text-2xl font-bold text-rose-200 font-mono">{summary.escalated}</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={t('officer.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">{t('officer.allStatuses')}</option>
            <option value="Assigned">{t('status.assigned')}</option>
            <option value="In Progress">{t('status.inProgress')}</option>
            <option value="Verification Pending">{t('status.verificationPending')}</option>
            <option value="Resolved">{t('status.resolved')}</option>
            <option value="Overdue">{t('status.overdue')}</option>
            <option value="Escalated">{t('status.escalated')}</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">{t('officer.allSeverities')}</option>
            <option value="Critical">{t('severity.critical')}</option>
            <option value="High">{t('severity.high')}</option>
            <option value="Medium">{t('severity.medium')}</option>
            <option value="Low">{t('severity.low')}</option>
          </select>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">{t('officer.allDepartments')}</option>
            <option value="PWD / Roads Department">{t('departments.pwd')}</option>
            <option value="Roads Department">{t('departments.roads')}</option>
            <option value="Stormwater / Drainage Department">{t('departments.drainage')}</option>
            <option value="Municipal Enforcement">{t('departments.enforcement')}</option>
          </select>
        </div>
      </div>

      {/* Complaints Worklist Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">{t('officer.tableId')}</th>
                <th className="px-4 py-3">{t('officer.tableLocation')}</th>
                <th className="px-4 py-3">{t('officer.tableSeverity')}</th>
                <th className="px-4 py-3">{t('officer.tableDept')}</th>
                <th className="px-4 py-3">{t('officer.tableStatus')}</th>
                <th className="px-4 py-3">{t('officer.tableSla')}</th>
                <th className="px-4 py-3 text-right">{t('officer.tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-slate-500 font-mono">
                    {t('officer.noComplaints')}
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => (
                  <tr
                    key={c.id}
                    className={`hover:bg-slate-800/50 transition-colors ${
                      c.isOverdue && c.status !== 'Resolved' ? 'bg-red-950/20' : ''
                    }`}
                  >
                    
                    {/* ID & Photo Preview */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.imageUrl}
                          alt={c.issueType}
                          className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-slate-800 shrink-0"
                        />
                        <div>
                          <span className="font-mono font-bold text-cyan-400 block">{c.id}</span>
                          <span className="font-medium text-white line-clamp-1">{c.issueType}</span>
                          {c.possibleDuplicate && (
                            <span className="inline-block mt-0.5 text-[9px] font-mono font-bold text-amber-300 bg-amber-950/80 px-1.5 py-0.2 rounded border border-amber-700/50">
                              {t('aiAnalysis.duplicateTitle')}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3.5 max-w-[180px]">
                      <span className="text-slate-300 line-clamp-1 block font-medium">{c.address}</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        ({c.latitude.toFixed(3)}, {c.longitude.toFixed(3)})
                      </span>
                    </td>

                    {/* Severity & Risk Bar */}
                    <td className="px-4 py-3.5 min-w-[140px]">
                      <div className="space-y-1">
                        <SeverityBadge severity={c.severity} size="sm" />
                        <RiskScoreBar score={c.riskScore} compact={true} />
                      </div>
                    </td>

                    {/* Department */}
                    <td className="px-4 py-3.5 max-w-[150px]">
                      <span className="text-slate-300 truncate block">{c.department}</span>
                      <span className="text-[10px] font-mono text-cyan-400">{c.priority}</span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={c.status} isEscalated={c.escalated} size="sm" />
                    </td>

                    {/* SLA / Deadline */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <SlaCountdownBadge
                        deadline={c.deadline}
                        status={c.status}
                        isOverdue={c.isOverdue}
                        timeRemaining={c.timeRemaining}
                      />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Inspect Details Drawer */}
                        <button
                          onClick={() => setSelectedComplaint(c)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          title={t('officer.inspect')}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Start Work Action */}
                        {(c.status === 'Assigned' || c.status === 'Submitted') && (
                          <button
                            onClick={() => handleStartWork(c.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors flex items-center gap-1 shadow-sm"
                            title={t('officer.startWork')}
                          >
                            <Play className="w-3 h-3" />
                            {t('officer.startWork')}
                          </button>
                        )}

                        {/* Complete Repair Action */}
                        {c.status === 'In Progress' && (
                          <button
                            onClick={() => handleOpenRepairModal(c)}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors flex items-center gap-1 shadow-sm"
                            title={t('officer.markRepaired')}
                          >
                            <Upload className="w-3 h-3" />
                            {t('officer.markRepaired')}
                          </button>
                        )}

                        {/* Verify Repair Studio */}
                        {(c.status === 'Verification Pending' || c.status === 'Repair Submitted' || c.status === 'Resolved') && (
                          <button
                            onClick={() => handleOpenVerifyModal(c)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors flex items-center gap-1 shadow-sm"
                            title={t('officer.verify')}
                          >
                            <FileCheck2 className="w-3 h-3" />
                            {t('officer.verify')}
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* COMPLAINT DETAILS MODAL */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in my-8">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-white font-mono">{selectedComplaint.id}</span>
                  <StatusBadge status={selectedComplaint.status} isEscalated={selectedComplaint.escalated} />
                  <SeverityBadge severity={selectedComplaint.severity} />
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  {t('officer.reportedBy')} <strong>{selectedComplaint.reportedBy || 'Citizen'}</strong> • {new Date(selectedComplaint.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-slate-400 hover:text-white text-lg font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Photo & Defect */}
              <div className="space-y-3">
                <div className="relative h-56 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                  <img src={selectedComplaint.imageUrl} alt={selectedComplaint.issueType} className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded text-xs font-mono text-cyan-300">
                    {selectedComplaint.aiDetectedIssue || selectedComplaint.issueType}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 block">{t('officer.citizenDesc')}</span>
                    <TextToSpeechButton text={selectedComplaint.description} size="sm" />
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{selectedComplaint.description}</p>
                </div>
              </div>

              {/* AI Vision & SLA Metrics */}
              <div className="space-y-4">
                
                {/* AI Analysis Box */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                      {t('aiAnalysis.title')}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      {t('aiAnalysis.confidence')} <strong>{selectedComplaint.aiConfidence || 92}%</strong>
                    </span>
                  </div>

                  <RiskScoreBar score={selectedComplaint.riskScore} />

                  <div className="text-xs text-slate-300">
                    <strong>{t('aiAnalysis.reasoning')}</strong> {selectedComplaint.aiReasoning || 'Identified active pavement defect.'}
                  </div>

                  {selectedComplaint.hazardFactors && selectedComplaint.hazardFactors.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <span className="text-[11px] font-mono text-slate-400 block">{t('aiAnalysis.hazardFactors')}</span>
                      <div className="flex flex-wrap gap-1">
                        {selectedComplaint.hazardFactors.map((f, i) => (
                          <span key={i} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded">
                            • {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* SLA Status Card */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-slate-400 block text-[10px]">{t('aiAnalysis.slaWindow')}:</span>
                    <span className="text-white font-bold">{selectedComplaint.priority}</span>
                  </div>
                  <SlaCountdownBadge
                    deadline={selectedComplaint.deadline}
                    status={selectedComplaint.status}
                    isOverdue={selectedComplaint.isOverdue}
                    timeRemaining={selectedComplaint.timeRemaining}
                  />
                </div>

                {/* Duplicate Notice */}
                {selectedComplaint.possibleDuplicate && (
                  <div className="p-3 bg-amber-950/60 border border-amber-600 rounded-xl text-xs text-amber-200">
                    <strong>{t('aiAnalysis.duplicateTitle')}:</strong> Located {selectedComplaint.duplicateDistance || 12}m from complaint {selectedComplaint.duplicateOf || 'RG-2026-0003'}.
                  </div>
                )}

              </div>

            </div>

            {/* Step-by-Step Visual Timeline */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase block">
                {t('officer.timelineTitle')}
              </span>
              <div className="space-y-2">
                {(selectedComplaint.timeline || []).map((tItem, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{tItem.stage} ({tItem.status})</span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {new Date(tItem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">{tItem.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Officer Action Bar inside modal */}
            <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-800">
              <span className="text-xs font-mono text-slate-400">
                {t('officer.tableDept')}: <strong>{selectedComplaint.department}</strong>
              </span>

              <div className="flex items-center gap-2">
                {(selectedComplaint.status === 'Assigned' || selectedComplaint.status === 'Submitted') && (
                  <button
                    onClick={() => handleStartWork(selectedComplaint.id)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {t('officer.startWork')}
                  </button>
                )}

                {selectedComplaint.status === 'In Progress' && (
                  <button
                    onClick={() => handleOpenRepairModal(selectedComplaint)}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {t('officer.markRepaired')}
                  </button>
                )}

                {(selectedComplaint.status === 'Verification Pending' || selectedComplaint.status === 'Resolved') && (
                  <button
                    onClick={() => handleOpenVerifyModal(selectedComplaint)}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {t('officer.verify')}
                  </button>
                )}

                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  {t('officer.close')}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* REPAIR COMPLETION MODAL */}
      {isRepairModalOpen && repairingComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl animate-fade-in">
            
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white font-mono">{t('officer.submitRepairTitle')}</h3>
                <p className="text-xs text-slate-400 font-mono">
                  {t('aiAnalysis.complaintId')} <span className="text-cyan-400 font-bold">{repairingComplaint.id}</span>
                </p>
              </div>
              <button
                onClick={() => setIsRepairModalOpen(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitRepair} className="space-y-4">
              
              {/* Compare Before Thumbnail */}
              <div className="flex items-center gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
                <img
                  src={repairingComplaint.beforeImage || repairingComplaint.imageUrl}
                  alt="Original defect"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-800 shrink-0"
                />
                <div className="text-xs">
                  <span className="font-mono text-rose-400 font-bold block">{t('officer.beforeImage')}</span>
                  <span className="text-slate-300 line-clamp-1">{repairingComplaint.issueType}</span>
                  <span className="text-[10px] text-slate-500 block">{repairingComplaint.address}</span>
                </div>
              </div>

              {/* After Image Upload & Sample Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  {t('officer.afterPhotoLabel')}
                </label>

                {/* Preloaded sample repaired photo button */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAfterImageFile(null);
                      setAfterImagePreview(SAMPLE_IMAGES[4].url);
                    }}
                    className="flex-1 px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-cyan-300 transition-colors text-center"
                  >
                    {t('officer.useSampleRepair')}
                  </button>
                </div>

                {/* Custom File Upload */}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f) {
                      setAfterImageFile(f);
                      setAfterImagePreview(URL.createObjectURL(f));
                    }
                  }}
                  className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500"
                />

                {afterImagePreview && (
                  <div className="h-36 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                    <img src={afterImagePreview} alt="After preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Repair Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 block">
                  {t('officer.repairNotesLabel')}
                </label>
                <textarea
                  rows={2}
                  value={repairNotes}
                  onChange={(e) => setRepairNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRepairModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  {t('officer.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRepair}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2"
                >
                  {isSubmittingRepair ? 'Submitting...' : t('officer.uploadAndProceed')}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* AI REPAIR VERIFICATION MODAL */}
      <RepairVerificationModal
        complaint={verifyingComplaint}
        isOpen={isVerificationModalOpen}
        onClose={() => {
          setIsVerificationModalOpen(false);
          setVerifyingComplaint(null);
        }}
        onVerified={(updated) => {
          if (onRefresh) onRefresh();
          setVerifyingComplaint(updated);
        }}
      />

    </div>
  );
}
