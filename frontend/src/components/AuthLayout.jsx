import React from 'react';
import { CheckCircleIcon, ShieldIcon } from './Icons';

const FEATURES = [
  'Salted bcrypt password hashing on every account',
  'Signed JWT access tokens with automatic expiry checks',
  'Protected Express APIs and React Router guards',
  'Clean session teardown on logout or token rejection',
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-hidden="false">
        <div className="brand-content">
          <div className="brand-mark">
            <span className="brand-icon-wrap">
              <ShieldIcon />
            </span>
            <span className="brand-name">AuthVault</span>
          </div>

          <h2 className="brand-headline">
            Secure user identity from sign-up to protected session.
          </h2>
          <p className="brand-copy">
            A full-stack authentication system built with React, Express, MongoDB, Mongoose,
            bcrypt, and JSON Web Tokens.
          </p>

          <ul className="brand-features">
            {FEATURES.map((feature) => (
              <li key={feature}>
                <CheckCircleIcon />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="brand-footer">
          Practical Full Stack Assignment · React · Node · MongoDB
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-icon-wrap brand-icon-wrap-sm">
              <ShieldIcon />
            </span>
            <span className="brand-name-dark">AuthVault</span>
          </div>

          <header className="auth-card-header">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>

          {children}

          {footer && <div className="auth-card-footer">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
