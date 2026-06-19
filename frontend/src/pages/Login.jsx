import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const fileRef = useRef();

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setError('Photo must be under 2 MB');
    const reader = new FileReader();
    reader.onload = ev => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.email || !form.password) return setError('All fields required');
    setError(''); setLoading(true);
    try {
      const data = await api.post('/auth/login', form);
      // Save token first so subsequent API calls are authenticated
      localStorage.setItem('token', data.token);
      if (photo) {
        await api.put('/profile', { name: data.user.name, avatar: photo, language: 'en' });
        data.user.avatar = photo;
      }
      login(data.token, data.user);
      nav('/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  function handleForgot(e) {
    e.preventDefault();
    if (!forgotEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail))
      return setError('Enter a valid email');
    setForgotSent(true);
  }

  return (
    <div className="wf-auth-page">
      <div className="wf-login-card">
        {/* Photo circle */}
        <div className="wf-photo-circle wf-photo-upload" onClick={() => fileRef.current.click()} title="Click to upload photo">
          {photo
            ? <img src={photo} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            : <span>📷 Photo</span>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />

        <form onSubmit={submit} className="wf-login-form">
          <input className="wf-input" placeholder="Username" type="email"
            value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} autoComplete="email" />
          <input className="wf-input" placeholder="Password" type="password"
            value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} autoComplete="current-password" />
          {error && <p className="wf-error">{error}</p>}
          <button className="wf-login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Login Button'}
          </button>
        </form>

        <button className="wf-forgot-link" onClick={() => { setShowForgot(true); setForgotSent(false); setForgotEmail(''); setError(''); }}>
          Forgot Password?
        </button>

        <p className="wf-auth-switch">Don't have an account? <Link to="/signup">Sign up</Link></p>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForgot(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Reset Password</h2>
              <button style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: 'var(--muted)' }} onClick={() => setShowForgot(false)}>✕</button>
            </div>
            {forgotSent ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
                <p className="text-muted">If an account exists for <strong>{forgotEmail}</strong>, a reset link has been sent.</p>
                <button className="btn btn-outline" style={{ marginTop: '1rem', width: '100%' }} onClick={() => setShowForgot(false)}>Back to Login</button>
              </div>
            ) : (
              <form onSubmit={handleForgot}>
                <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>Enter your email and we'll send a reset link.</p>
                <div className="form-group">
                  <label>Email address</label>
                  <input className="wf-input" type="email" placeholder="you@example.com"
                    value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} autoFocus />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>Send Reset Link</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
