import React, { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';
import { EyeIcon, LockIcon, MailIcon, UserIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', level: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', level: 'weak' };
  if (score <= 3) return { score: 2, label: 'Moderate', level: 'medium' };
  return { score: 3, label: 'Strong', level: 'strong' };
};

export default function Register() {
  const { isAuthenticated, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(formData.password), [formData.password]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const errors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) {
      errors.name = 'Full name is required.';
    } else if (name.length < 2) {
      errors.name = 'Full name must be at least 2 characters long.';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authService.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      setSuccessMessage(
        response.message || 'Account created successfully. You can now log in.'
      );
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      setFieldErrors({});
    } catch (error) {
      setServerError(error.message || 'Registration failed. Please try again.');
      if (error.errors) {
        setFieldErrors(error.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordsMatch =
    formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register with your details to access the protected dashboard."
      footer={
        <p>
          Already have an account?{' '}
          <Link to="/login" className="text-link">
            Sign in
          </Link>
        </p>
      }
    >
      {successMessage && (
        <Alert
          type="success"
          title="Registration complete"
          action={
            <Link to="/login" className="btn btn-primary btn-sm">
              Go to Login
            </Link>
          }
        >
          {successMessage}
        </Alert>
      )}

      {serverError && <Alert type="error">{serverError}</Alert>}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="form-group">
          <label htmlFor="register-name">Full Name</label>
          <div className={`input-wrap ${fieldErrors.name ? 'input-error' : ''}`}>
            <UserIcon className="input-icon" />
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Aarav Sharma"
              value={formData.name}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {fieldErrors.name && (
            <span id="register-name-error" className="field-error">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="register-email">Email Address</label>
          <div className={`input-wrap ${fieldErrors.email ? 'input-error' : ''}`}>
            <MailIcon className="input-icon" />
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {fieldErrors.email && (
            <span id="register-email-error" className="field-error">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="register-password">Password</label>
          <div className={`input-wrap ${fieldErrors.password ? 'input-error' : ''}`}>
            <LockIcon className="input-icon" />
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
          {formData.password && (
            <div className="strength-meter" aria-live="polite">
              <div className="strength-bars">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`strength-bar ${
                      strength.score >= step ? `strength-${strength.level}` : ''
                    }`}
                  />
                ))}
              </div>
              <span className={`strength-label strength-text-${strength.level}`}>
                {strength.label} password
              </span>
            </div>
          )}
          {fieldErrors.password && (
            <span id="register-password-error" className="field-error">
              {fieldErrors.password}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="register-confirm-password">Confirm Password</label>
          <div className={`input-wrap ${fieldErrors.confirmPassword ? 'input-error' : ''}`}>
            <LockIcon className="input-icon" />
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? 'register-confirm-error' : undefined
              }
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              <EyeIcon off={showConfirmPassword} />
            </button>
          </div>
          {passwordsMatch && !fieldErrors.confirmPassword && (
            <span className="field-success">Passwords match</span>
          )}
          {fieldErrors.confirmPassword && (
            <span id="register-confirm-error" className="field-error">
              {fieldErrors.confirmPassword}
            </span>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner spinner-sm" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
