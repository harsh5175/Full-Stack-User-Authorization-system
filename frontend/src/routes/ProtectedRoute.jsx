import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, authNotice } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="page-loader" role="status" aria-live="polite">
        <div className="spinner spinner-lg" />
        <p>Verifying your session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice: authNotice || undefined,
        }}
      />
    );
  }

  return children;
}
