import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import {
  CheckCircleIcon,
  KeyIcon,
  LogoutIcon,
  RefreshIcon,
  ShieldIcon,
  UserIcon,
} from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const formatRemaining = (expiresIso, nowMs) => {
  if (!expiresIso) return '—';
  const diffMs = new Date(expiresIso).getTime() - nowMs;
  if (diffMs <= 0) return 'Expired';
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
};

const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

export default function Dashboard() {
  const { user, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [profileUser, setProfileUser] = useState(user);
  const [isFetching, setIsFetching] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadDashboard = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsFetching(true);
      }
      setError('');

      try {
        const [profileRes, dashboardRes] = await Promise.all([
          refreshProfile(),
          authService.getDashboard(),
        ]);
        setProfileUser(profileRes || dashboardRes.user);
        setDashboardData(dashboardRes);
      } catch (err) {
        if (err.status !== 401) {
          setError(err.message || 'Unable to load dashboard data right now.');
        }
      } finally {
        setIsFetching(false);
        setIsRefreshing(false);
      }
    },
    [refreshProfile]
  );

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  useEffect(() => {
    if (!dashboardData?.dashboard?.sessionExpiresAt) return undefined;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [dashboardData?.dashboard?.sessionExpiresAt]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const activeUser = profileUser || user;
  const meta = dashboardData?.dashboard;
  const remaining = formatRemaining(meta?.sessionExpiresAt, nowMs);

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <span className="brand-icon-wrap brand-icon-wrap-sm">
              <ShieldIcon />
            </span>
            <span className="brand-name-dark">AuthVault</span>
          </div>

          <div className="topbar-actions">
            <div className="user-pill">
              <span className="avatar-sm" aria-hidden="true">
                {getInitials(activeUser?.name)}
              </span>
              <span className="user-pill-name">{activeUser?.name}</span>
            </div>

            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogoutIcon />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-banner">
          <div className="welcome-copy">
            <span className="status-badge status-badge-live">
              <span className="status-dot" />
              Authenticated Session
            </span>
            <h1>{dashboardData?.message || `Welcome back, ${activeUser?.name || 'User'}!`}</h1>
            <p>
              This protected page loaded your profile and dashboard metrics after verifying your
              JSON Web Token on the backend.
            </p>
          </div>

          <div className="welcome-actions">
            <button
              type="button"
              className="btn btn-surface btn-sm"
              onClick={() => loadDashboard(true)}
              disabled={isRefreshing || isFetching}
            >
              <RefreshIcon className={isRefreshing ? 'spin' : ''} />
              <span>{isRefreshing ? 'Verifying…' : 'Refresh Data'}</span>
            </button>
          </div>
        </section>

        {error && <Alert type="error">{error}</Alert>}

        {isFetching ? (
          <div className="dashboard-skeleton" role="status" aria-live="polite">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        ) : (
          <>
            <section className="dashboard-grid">
              <article className="panel">
                <div className="panel-header">
                  <div className="panel-title-wrap">
                    <span className="panel-icon">
                      <UserIcon />
                    </span>
                    <div>
                      <h2>Account Profile</h2>
                      <p>Fetched from GET /api/auth/profile</p>
                    </div>
                  </div>
                  <span className="pill pill-success">
                    {meta?.accountStatus || 'Active'}
                  </span>
                </div>

                <dl className="detail-list">
                  <div className="detail-row">
                    <dt>Full Name</dt>
                    <dd>{activeUser?.name || '—'}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Email Address</dt>
                    <dd>{activeUser?.email || '—'}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Member Since</dt>
                    <dd>{formatDateTime(activeUser?.createdAt)}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Last Login</dt>
                    <dd>{formatDateTime(activeUser?.lastLoginAt)}</dd>
                  </div>
                </dl>
              </article>

              <article className="panel">
                <div className="panel-header">
                  <div className="panel-title-wrap">
                    <span className="panel-icon panel-icon-teal">
                      <KeyIcon />
                    </span>
                    <div>
                      <h2>Active JWT Session</h2>
                      <p>Verified via Authorization Bearer header</p>
                    </div>
                  </div>
                  <span className={`pill ${remaining === 'Expired' ? 'pill-danger' : 'pill-info'}`}>
                    {remaining === 'Expired' ? 'Expired' : 'Valid'}
                  </span>
                </div>

                <dl className="detail-list">
                  <div className="detail-row">
                    <dt>Authentication Method</dt>
                    <dd>{meta?.authMethod || 'JWT (Bearer Token)'}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Issued At</dt>
                    <dd>{formatDateTime(meta?.sessionIssuedAt)}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Expires At</dt>
                    <dd>{formatDateTime(meta?.sessionExpiresAt)}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Time Remaining</dt>
                    <dd className="mono">{remaining}</dd>
                  </div>
                </dl>
              </article>
            </section>

            {meta?.securityHighlights?.length > 0 && (
              <section className="panel">
                <div className="panel-header">
                  <div className="panel-title-wrap">
                    <span className="panel-icon">
                      <ShieldIcon />
                    </span>
                    <div>
                      <h2>Security Status</h2>
                      <p>Returned by GET /api/dashboard for the authenticated user</p>
                    </div>
                  </div>
                </div>

                <div className="security-grid">
                  {meta.securityHighlights.map((item) => (
                    <div key={item.id} className="security-item">
                      <div className="security-item-head">
                        <CheckCircleIcon />
                        <strong>{item.label}</strong>
                        <span className="security-tag">{item.status}</span>
                      </div>
                      <p>{item.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
