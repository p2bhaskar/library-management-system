// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { toast } from '../components/Toast';
import { BookOpen, Eye, EyeOff, Loader } from 'lucide-react';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ prn: '', password: '' });
  const [regForm, setRegForm] = useState({
    prn: '', name: '', email: '', phone: '',
    department: '', year: '', password: '', confirm: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.prn || !loginForm.password) return toast.error('Fill all fields');
    setLoading(true);
    try {
      const res = await api.login(loginForm.prn, loginForm.password);
      if (res.success) {
        login(res.user);
        toast.success(`Welcome back, ${res.user.name}!`);
        navigate(res.user.status === 'admin' ? '/admin' : '/dashboard');
      } else {
        toast.error(res.error || 'Login failed');
      }
    } catch {
      toast.error('Connection error. Check API URL in config.js');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (regForm.password !== regForm.confirm) return toast.error('Passwords do not match');
    if (regForm.password.length < 6) return toast.error('Password must be at least 6 characters');
    const required = ['prn', 'name', 'email', 'department', 'year', 'password'];
    if (required.some(k => !regForm[k])) return toast.error('Fill all required fields');
    setLoading(true);
    try {
      const res = await api.register(regForm);
      if (res.success) {
        toast.success('Registration submitted! Await admin approval.');
        setMode('login');
      } else {
        toast.error(res.error || 'Registration failed');
      }
    } catch {
      toast.error('Connection error. Check API URL in config.js');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
      background: 'radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.07) 0%, transparent 60%), var(--bg)'
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 12
          }}>
            <BookOpen size={24} color="#0d1117" />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: 'var(--text)' }}>
            LibraryOS
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Seat Management System
          </p>
        </div>

        <div className="card">
          {/* Tabs */}
          <div className="tabs" style={{ marginBottom: 24 }}>
            <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>
              Sign In
            </button>
            <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">PRN / Admin ID</label>
                <input
                  className="form-input"
                  placeholder="Enter your PRN"
                  value={loginForm.prn}
                  onChange={e => setLoginForm(p => ({ ...p, prn: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="form-input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={loginForm.password}
                    onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                    style={{ paddingRight: 40 }}
                  />
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                {loading ? <Loader size={14} className="spin" /> : 'Sign In'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                Admin: PRN = <code>demo_admin</code>, Password = <code>demo_admin</code>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">PRN *</label>
                  <input className="form-input" placeholder="PRN Number" value={regForm.prn} onChange={e => setRegForm(p => ({ ...p, prn: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Your name" value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="College email" value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Department *</label>
                  <select className="form-select" value={regForm.department} onChange={e => setRegForm(p => ({ ...p, department: e.target.value }))}>
                    <option value="">Select</option>
                    {['CS', 'IT', 'ENTC', 'Mechanical', 'Civil', 'Electrical', 'MBA', 'MCA', 'Other'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Year *</label>
                  <select className="form-select" value={regForm.year} onChange={e => setRegForm(p => ({ ...p, year: e.target.value }))}>
                    <option value="">Select</option>
                    {['FY', 'SY', 'TY', 'Final', 'PG1', 'PG2', 'PhD'].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="Mobile number" value={regForm.phone} onChange={e => setRegForm(p => ({ ...p, phone: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" placeholder="Min 6 chars" value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm *</label>
                  <input className="form-input" type="password" placeholder="Repeat" value={regForm.confirm} onChange={e => setRegForm(p => ({ ...p, confirm: e.target.value }))} />
                </div>
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                {loading ? <Loader size={14} className="spin" /> : 'Submit Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}