import React from 'react';
import { AlertCircleIcon, CheckCircleIcon } from './Icons';

export default function Alert({ type = 'error', title, children, action }) {
  if (!children) return null;

  const isSuccess = type === 'success';

  return (
    <div
      className={`alert alert-${type}`}
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
    >
      <span className="alert-icon">
        {isSuccess ? <CheckCircleIcon /> : <AlertCircleIcon />}
      </span>
      <div className="alert-body">
        {title && <p className="alert-title">{title}</p>}
        <p className="alert-message">{children}</p>
        {action && <div className="alert-action">{action}</div>}
      </div>
    </div>
  );
}
