import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiLogOut } from 'react-icons/fi';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Login = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sz_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem('sz_user');
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload =
      mode === 'login'
        ? { email: form.email, password: form.password }
        : form;

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }
      localStorage.setItem('sz_token', data.token);
      localStorage.setItem('sz_user', JSON.stringify(data.user));
      setUser(data.user);
    } catch {
      setError('Unable to reach server. Please try again.');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('sz_token');
    localStorage.removeItem('sz_user');
    setUser(null);
    setForm({ name: '', email: '', mobile: '', password: '' });
  };

  if (user) {
    return (
      <main className="login-page">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <FiCheckCircle style={{ fontSize: 44, color: '#16a34a', marginBottom: 12 }} />
          <h2>Welcome, {user.name}!</h2>
          <p className="login-subtitle">{user.email} • +91 {user.mobile}</p>
          <button
            className="btn-black login-submit-btn"
            onClick={() => navigate('/shop')}
          >
            Start Shopping
          </button>
          <button
            className="btn-outline"
            style={{ width: '100%', marginTop: 10 }}
            onClick={() => navigate('/track-order')}
          >
            Track My Orders
          </button>
          <button
            className="btn-outline"
            style={{ width: '100%', marginTop: 10, color: '#ef4444', borderColor: '#fecaca' }}
            onClick={handleLogout}
          >
            <FiLogOut style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Logout
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="login-subtitle">
          {mode === 'login'
            ? 'Sign in with your email and password'
            : 'Register to save your orders & track deliveries'}
        </p>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label className="login-label">Full Name</label>
              <div className="login-input-group">
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <label className="login-label">Mobile Number</label>
              <div className="login-input-group">
                <span className="login-prefix">+91</span>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={form.mobile}
                  onChange={(e) =>
                    setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })
                  }
                  maxLength={10}
                  required
                />
              </div>
            </>
          )}

          <label className="login-label">Email Address</label>
          <div className="login-input-group">
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <label className="login-label">Password</label>
          <div className="login-input-group">
            <input
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={6}
              required
            />
          </div>

          {error && <p className="login-error-msg">{error}</p>}

          <button type="submit" className="btn-black login-submit-btn" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="login-terms">By continuing you agree to terms &amp; conditions</p>
      </div>
    </main>
  );
};

export default Login;
