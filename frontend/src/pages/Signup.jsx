import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Signup() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    city: '', country: '', bio: '', password: ''
  });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const fileRef = useRef();

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));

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
    if (!form.firstName || !form.email || !form.password) return setError('First name, email and password required');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setError(''); setLoading(true);
    try {
      const name = `${form.firstName} ${form.lastName}`.trim();
      const data = await api.post('/auth/signup', { name, email: form.email, password: form.password });
      // Save token first so profile update is authenticated
      localStorage.setItem('token', data.token);
      if (photo) await api.put('/profile', { name, avatar: photo, language: 'en' });
      login(data.token, { ...data.user, avatar: photo || null });
      nav('/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="wf-auth-page">
      <div className="wf-signup-card">
        <div className="wf-photo-circle wf-photo-upload" onClick={() => fileRef.current.click()} title="Click to upload photo">
          {photo
            ? <img src={photo} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            : <span>📷 Photo</span>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />

        <form onSubmit={submit}>
          <div className="wf-signup-grid">
            <input className="wf-input" placeholder="First Name"      value={form.firstName} onChange={set('firstName')} />
            <input className="wf-input" placeholder="Last Name"       value={form.lastName}  onChange={set('lastName')} />
            <input className="wf-input" placeholder="Email Address"   type="email"    value={form.email}    onChange={set('email')} />
            <input className="wf-input" placeholder="Phone Number"    type="tel"      value={form.phone}    onChange={set('phone')} />
            <input className="wf-input" placeholder="City"            value={form.city}      onChange={set('city')} />
            <input className="wf-input" placeholder="Country"         value={form.country}   onChange={set('country')} />
            <input className="wf-input" placeholder="Password"        type="password" value={form.password} onChange={set('password')} />
            <input className="wf-input" placeholder="Confirm Password" type="password" />
          </div>
          <textarea className="wf-input wf-textarea" placeholder="Additional Information ...." value={form.bio} onChange={set('bio')} rows={4} />
          {error && <p className="wf-error">{error}</p>}
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button className="wf-register-btn" disabled={loading}>{loading ? 'Creating…' : 'Register Users'}</button>
          </div>
        </form>

        <p className="wf-auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
