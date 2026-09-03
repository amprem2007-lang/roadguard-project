import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AccessDenied } from '../pages/AccessDenied';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, isLoading, isInitializingAuth } = useAuth();
  const location = useLocation();

  // Guard: wait until auth initialization completes before deciding to redirect
  if (isInitializingAuth || isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-9 h-9 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono text-slate-400">Verifying municipal authorization...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Choose appropriate fallback login page based on target route
    let loginTarget = '/login';
    if (allowedRoles.length === 1) {
      if (allowedRoles.includes('officer')) loginTarget = '/login/officer';
      else if (allowedRoles.includes('admin')) loginTarget = '/login/admin';
      else if (allowedRoles.includes('citizen')) loginTarget = '/login/citizen';
    }

    return <Navigate to={loginTarget} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <AccessDenied />;
  }

  return children;
}
