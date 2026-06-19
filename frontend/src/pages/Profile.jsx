import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const LANGUAGES = [
  { code: 'en', label: 'English' }, { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' }, { code: 'de', label: 'Deutsch' },
  { code: 'ja', label: '日本語' }, { code: 'hi', label: 'हिन्दी' },
];

export default function Profile() {
  const { user, login, logout } = useAuth();
  const nav = useNavigate();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', avatar: '', language: 'en' });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    api.get('/profile').then(p => {
      setProfile(p);
      setForm({ name: p.name, avatar: p.avatar || '', language: p.language || 'en' });
    });
  }, []);

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setError('Photo must be under 2 MB');
    const reader = new FileReader();
    reader.onload = ev => setForm(f => ({ ...f, avatar: ev.target.result }));
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setForm(f => ({ ...f, avatar: '' }));
  }

  async function saveProfile(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Name required');
    const updated = await api.put('/profile', form);
    setProfile(p => ({ ...p, ...updated }));
    login(localStorage.getItem('token'), { ...user, name: updated.name, avatar: updated.avatar });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function deleteAccount() {
    if (!confirm('Delete your account? All trips will be permanently deleted.')) return;
    await api.delete('/profile');
    logout(); nav('/login');
  }

  async function removeSaved(city) {
    await api.delete(`/profile/saved/${city}`);
    setProfile(p => ({ ...p, saved_destinations: p.saved_destinations.filter(d => d.city !== city) }));
  }

  if (!profile) return <div className="spinner" />;

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <h1 style={{ marginBottom: '1.5rem' }}>👤 Profile & Settings</h1>

      {/* Avatar header */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div
            style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#fff', overflow: 'hidden', cursor: 'pointer' }}
            onClick={() => fileRef.current.click()} title="Click to change photo"
          >
            {form.avatar
              ? <img src={form.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : profile.name[0].toUpperCase()}
          </div>
          {form.avatar && (
            <button onClick={removePhoto} title="Remove photo"
              style={{ position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: '50%', background: 'var(--danger)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              ✕
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
        <div>
          <h2>{profile.name}</h2>
          <p className="text-muted">{profile.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={() => fileRef.current.click()}>📷 Change Photo</button>
            {form.avatar && <button className="btn btn-danger btn-sm" onClick={removePhoto}>🗑 Remove Photo</button>}
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Edit Profile</h3>
        <form onSubmit={saveProfile}>
          <div className="form-group">
            <label>Full Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Language</label>
            <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} style={{ width: 'auto' }}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button className="btn btn-primary">{saved ? '✅ Saved!' : 'Save Changes'}</button>
        </form>
      </div>

      {/* Saved destinations */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>⭐ Saved Destinations</h3>
        {!profile.saved_destinations?.length ? (
          <p className="text-muted">No saved destinations.</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {profile.saved_destinations.map(d => (
              <div key={d.city} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.3rem 0.7rem' }}>
                <span className="text-sm">📍 {d.city}, {d.country}</span>
                <button style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.8rem' }} onClick={() => removeSaved(d.city)}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="card" style={{ border: '1px solid #fecaca' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '0.75rem' }}>⚠️ Danger Zone</h3>
        <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>Deleting your account is permanent and cannot be undone.</p>
        <button className="btn btn-danger" onClick={deleteAccount}>Delete Account</button>
      </div>
    </div>
  );
}
