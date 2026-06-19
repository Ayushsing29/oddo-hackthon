import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Notes() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const [notes, setNotes] = useState([]);
  const [stops, setStops] = useState([]);
  const [tab, setTab] = useState('all');
  const [content, setContent] = useState('');
  const [stopId, setStopId] = useState('');
  const [editing, setEditing] = useState(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    api.get(`/trips/${id}`).then(t => { setTrip(t); setStops(t.stops || []); });
    api.get(`/trips/${id}/notes`).then(setNotes);
  }, [id]);

  async function addNote(e) {
    e.preventDefault();
    if (!content.trim()) return;
    const note = await api.post(`/trips/${id}/notes`, { content, stop_id: stopId || null });
    setNotes(prev => [note, ...prev]);
    setContent(''); setStopId('');
  }

  async function saveEdit(note) {
    const updated = await api.put(`/notes/${note.id}`, { content: editContent });
    setNotes(prev => prev.map(n => n.id === note.id ? updated : n));
    setEditing(null);
  }

  async function deleteNote(noteId) {
    await api.delete(`/notes/${noteId}`);
    setNotes(prev => prev.filter(n => n.id !== noteId));
  }

  const filtered = tab === 'all' ? notes
    : tab === 'day' ? notes.filter(n => n.created_at)
    : notes.filter(n => n.stop_id);

  if (!trip) return <div className="spinner" />;

  return (
    <div className="wf-page" style={{ maxWidth: 860 }}>
      <div className="wf-notes-header">
        <button className="wf-view-btn" onClick={() => nav(`/trips/${id}`)}>← Back</button>
        <h1>Trip notes</h1>
        <button className="wf-fab-inline" onClick={() => setContent(' ')}>+ Add note</button>
      </div>

      {/* Trip selector + tabs */}
      <div className="wf-notes-controls">
        <select className="wf-input" style={{ width: 220 }} value={id} onChange={e => nav(`/trips/${e.target.value}/notes`)}>
          <option value={id}>{trip.name}</option>
        </select>
        <div className="wf-notes-tabs">
          {[['all', 'All'], ['day', 'By Day'], ['stop', 'By Stop']].map(([val, label]) => (
            <button key={val} className={`wf-notes-tab ${tab === val ? 'active' : ''}`}
              onClick={() => setTab(val)}>{label}</button>
          ))}
        </div>
      </div>

      {/* Add note form */}
      <form onSubmit={addNote} className="wf-notes-add-form">
        <select className="wf-input" value={stopId} onChange={e => setStopId(e.target.value)} style={{ width: 'auto' }}>
          <option value="">General note</option>
          {stops.map(s => <option key={s.id} value={s.id}>📍 {s.city}</option>)}
        </select>
        <input className="wf-input" placeholder="Write a note…" value={content}
          onChange={e => setContent(e.target.value)} style={{ flex: 1 }} />
        <button className="wf-fab-inline" type="submit">Add</button>
      </form>

      {/* Note cards */}
      {filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">📓</div><p>No notes yet.</p></div>
      ) : filtered.map(note => {
        const stop = stops.find(s => s.id === note.stop_id);
        return (
          <div key={note.id} className="wf-note-card">
            <div className="wf-note-card-header">
              <div className="wf-note-card-meta">
                {stop && <span className="tag">📍 {stop.city}</span>}
                <span className="text-xs text-muted">{note.created_at?.slice(0, 10)}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="wf-view-btn" onClick={() => { setEditing(note.id); setEditContent(note.content); }}>✏️</button>
                <button className="wf-view-btn" style={{ color: 'var(--danger)' }} onClick={() => deleteNote(note.id)}>🗑</button>
              </div>
            </div>
            {editing === note.id ? (
              <div>
                <textarea className="wf-input wf-textarea" rows={3} value={editContent}
                  onChange={e => setEditContent(e.target.value)} style={{ marginBottom: '0.5rem' }} />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="wf-fab-inline" onClick={() => saveEdit(note)}>Save</button>
                  <button className="wf-view-btn" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <p className="wf-note-card-text">{note.content}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
