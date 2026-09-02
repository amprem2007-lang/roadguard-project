import React, { useState } from 'react';
import { Database, Copy, AlertOctagon, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { seedDemoData, simulateDuplicate, simulateOverdue } from '../services/api';

export function DemoBar({ onRefresh, complaints = [] }) {
  const [loadingAction, setLoadingAction] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleSeed = async () => {
    try {
      setLoadingAction('seed');
      await seedDemoData();
      showToast('✅ Demo dataset reloaded! 15 realistic complaints with images & SLA active.');
      if (onRefresh) onRefresh();
    } catch (err) {
      showToast('❌ Error loading demo data: ' + err.message);
    } finally {
      setLoadingAction('');
    }
  };

  const handleSimulateDuplicate = async () => {
    try {
      setLoadingAction('duplicate');
      const res = await simulateDuplicate();
      showToast(`🎯 Duplicate Simulated! Created nearby complaint within 15m (${res.data?.id}).`);
      if (onRefresh) onRefresh();
    } catch (err) {
      showToast('❌ Duplicate simulation failed: ' + err.message);
    } finally {
      setLoadingAction('');
    }
  };

  const handleSimulateOverdue = async () => {
    try {
      setLoadingAction('overdue');
      // Pick first non-resolved, non-escalated complaint, or the first complaint
      const target = complaints.find(c => c.status !== 'Resolved' && !c.escalated) || complaints[0];
      if (!target) {
        showToast('No active complaints available to expire.');
        return;
      }
      await simulateOverdue(target.id);
      showToast(`🚨 SLA Breached! ${target.id} deadline expired → Marked ESCALATED!`);
      if (onRefresh) onRefresh();
    } catch (err) {
      showToast('❌ SLA simulation failed: ' + err.message);
    } finally {
      setLoadingAction('');
    }
  };

  return (
    <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/70 border-b border-amber-600/30 px-4 py-2 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Left: Hackathon Badge */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-400 bg-amber-950/90 px-2 py-0.5 rounded border border-amber-700/50">
            <Sparkles className="w-3.5 h-3.5" />
            HACKATHON 5-MIN DEMO SUITE
          </span>
          <span className="text-slate-400 hidden lg:inline">
            Fast triggers to demonstrate complete AI lifecycle without waiting:
          </span>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSeed}
            disabled={loadingAction === 'seed'}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-blue-600/90 hover:bg-blue-600 text-white font-medium transition-all shadow-sm disabled:opacity-50"
            title="Reset & populate database with 15 rich realistic complaints"
          >
            <Database className="w-3.5 h-3.5" />
            {loadingAction === 'seed' ? 'Loading...' : 'Load Demo Data (15 Items)'}
          </button>

          <button
            onClick={handleSimulateDuplicate}
            disabled={loadingAction === 'duplicate'}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 border border-indigo-700/60 font-medium transition-all disabled:opacity-50"
            title="Submit a complaint near an existing one to trigger geospatial proximity duplicate warning"
          >
            <Copy className="w-3.5 h-3.5 text-indigo-300" />
            {loadingAction === 'duplicate' ? 'Simulating...' : 'Simulate Duplicate'}
          </button>

          <button
            onClick={handleSimulateOverdue}
            disabled={loadingAction === 'overdue'}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/90 hover:bg-red-900 text-red-200 border border-red-700/70 font-bold transition-all shadow-sm disabled:opacity-50 animate-pulse"
            title="Fast-forward an active complaint's deadline to trigger automated SLA Escalation"
          >
            <AlertOctagon className="w-3.5 h-3.5 text-red-400" />
            {loadingAction === 'overdue' ? 'Triggering...' : 'Simulate SLA Expiry (Escalate)'}
          </button>

          {/* Toast Notification */}
          {toastMessage && (
            <div className="bg-slate-900 border border-emerald-500 text-emerald-300 px-2.5 py-1 rounded shadow-lg text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
