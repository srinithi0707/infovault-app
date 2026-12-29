import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { adminApi, setStoredAdminToken } from '../api/adminApi';
import { AdminUser } from '../types/admin';

interface AdminLoginPageProps {
  onLoginSuccess: (admin: AdminUser) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter both username and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await adminApi.login(username.trim(), password);
      setStoredAdminToken(res.token);
      onLoginSuccess(res.admin);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand">
          <img
            src="/storemate-logo.jpg"
            alt="InfoVault Logo"
            className="login-logo"
          />
          <h1 className="login-title">
            <span style={{ color: '#FF6900' }}>Info</span>Vault Admin
          </h1>
          <p className="login-subtitle">
            Authorized Administrator Sign In
          </p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="form-group">
          <label className="form-label" htmlFor="admin-username">
            Username
          </label>
          <input
            id="admin-username"
            type="text"
            className="form-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin username"
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="admin-password">
            Password
          </label>
          <div className="input-wrap">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              style={{ paddingRight: 40 }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          <Lock size={16} />
          {loading ? 'Signing in...' : 'Login to Dashboard'}
        </button>
      </form>
    </div>
  );
};
