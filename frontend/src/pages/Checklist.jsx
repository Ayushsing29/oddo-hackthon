import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

const CATEGORIES = ['documents', 'clothing', 'electronics', 'toiletries', 'medicine', 'general'];
const CAT_EMOJI  = { documents: '📄', clothing: '👕', electronics: '💻', toiletries: '🧴', medicine: '💊', general: '📦' };
const CAT_COLOR  = { documents: '#6366f1', clothing: '#ec4899', electronics: '#3b82f6', toiletries: '#06b6d4', medicine: '#22c55e', general: '#94a3b8' };

const TEMPLATES = {
  documents: ['Passport', 'Visa', 'Travel insurance', 'Flight tickets', 'Hotel booking', 'ID card'],
  clothing:  ['T-shirts', 'Pants/Jeans', 'Underwear', 'Socks', 'Jacket', 'Swimwear', 'Comfortable shoes', 'Formal outfit'],
  electronics: ['Phone charger', 'Power bank', 'Laptop', 'Camera', 'Universal adapter', 'Earphones'],
  toiletries: ['Toothbrush', 'Toothpaste', 'Shampoo', 'Sunscreen', 'Deodorant', 'Razor'],
  medicine:  ['Painkillers', 'Antidiarrheal', 'Antihistamine', 'Prescription meds', 'First aid kit'],
  general:   ['Snacks', 'Water bottle', 'Travel pillow', 'Eye mask', 'Umbrella', 'Locks'],
};

export default function Checklist() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip]     = useState(null);
  const [items, setItems]   = useState([]);
  const [form, setForm]     = useState({ label: '', category: 'general' });
  const [filter, setFilter] = useState('all');
  const [openTpl, setOpenTpl] = useState(null);

  useEffect(() => {
    api.get(`/trips/${id}`).then(setTrip);
    api.get(`/trips/${id}/checklist`).then(setItems);
  }, [id]);

  async function addItem(e) {
    e?.preventDefault();
    if (!form.label.trim()) return;
    const item = await api.post(`/trips/${id}/checklist`, form);
    setItems(prev => [...prev, item]);
    setForm(f => ({ ...f, label: '' }));
  }

  async function addTemplate(label, category) {
    if (items.some(i => i.label === label && i.category === category)) return;
    const item = await api.post(`/trips/${id}/checklist`, { label, category });
    setItems(prev => [...prev, item]);
  }

  async function toggle(item) {
    const updated = await api.put(`/checklist/${item.id}`, { ...item, is_checked: item.is_checked ? 0 : 1 });
    setItems(prev => prev.map(i => i.id === item.id ? updated : i));
  }

  async function deleteItem(itemId) {
    await api.delete(`/checklist/${itemId}`);
    setItems(prev => prev.filter(i => i.id !== itemId));
  }

  async function resetAll() {
    if (!confirm('Uncheck all items?')) return;
    const updated = await Promise.all(items.map(i => api.put(`/checklist/${i.id}`, { ...i, is_checked: 0 })));
    setItems(updated);
  }

  const packed   = items.filter(i => i.is_checked).length;
  const total    = items.length;
  const pct      = total > 0 ? Math.round((packed / total) * 100) : 0;
  const allDone  = total > 0 && packed === total;

  const filtered = filter === 'packed'   ? items.filter(i => i.is_checked)
                 : filter === 'unpacked' ? items.filter(i => !i.is_checked)
                 : items;

  if (!trip) return <div className="spinner" />;

  return (
    <div className="page">
      {/* Header */}
      <div className="cl-header">
        <button className="btn btn-outline btn-sm" onClick={() => nav(`/trips/${id}`)}>← Back</button>
        <div className="cl-header-info">
          <h1>🎒 Packing Checklist</h1>
          <p className="text-muted">{trip.name}</p>
        </div>
        {total > 0 && (
          <button className="btn btn-outline btn-sm" onClick={resetAll}>↺ Reset</button>
        )}
      </div>

      {/* Progress */}
      <div className="card cl-progress-card">
        <div className="cl-progress-top">
          <div>
            <span className="cl-progress-pct" style={{ color: allDone ? 'var(--success)' : 'var(--primary)' }}>
              {allDone ? '🎉 All packed!' : `${pct}% packed`}
            </span>
            <span className="text-muted text-sm"> — {packed} of {total} items</span>
          </div>
          <span className="cl-progress-fraction">{packed}/{total}</span>
        </div>
        <div className="cl-progress-track">
          <div className="cl-progress-fill" style={{
            width: pct + '%',
            background: allDone ? 'var(--success)' : pct >= 75 ? '#3b82f6' : 'var(--primary)'
          }} />
        </div>
      </div>

      {/* Quick-add templates */}
      <div className="card cl-templates-card">
        <div className="cl-templates-head">
          <h3>⚡ Quick Add Templates</h3>
          <span className="text-muted text-sm">Click a category to expand</span>
        </div>
        <div className="cl-template-cats">
          {CATEGORIES.map(cat => (
            <button key={cat} className={`cl-tpl-cat-btn ${openTpl === cat ? 'active' : ''}`}
              style={{ '--cat-color': CAT_COLOR[cat] }}
              onClick={() => setOpenTpl(openTpl === cat ? null : cat)}>
              {CAT_EMOJI[cat]} {cat}
            </button>
          ))}
        </div>
        {openTpl && (
          <div className="cl-tpl-items">
            {TEMPLATES[openTpl].map(label => {
              const added = items.some(i => i.label === label && i.category === openTpl);
              return (
                <button key={label} className={`cl-tpl-item ${added ? 'added' : ''}`}
                  onClick={() => !added && addTemplate(label, openTpl)}
                  disabled={added}>
                  {added ? '✓ ' : '+ '}{label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Add custom item */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={addItem} className="cl-add-form">
          <input placeholder="Add custom item…" value={form.label}
            onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
          <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            style={{ width: 'auto' }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
          </select>
          <button className="btn btn-primary">+ Add</button>
        </form>
      </div>

      {/* Filter tabs */}
      <div className="cl-filter-tabs">
        {[['all', `All (${total})`], ['unpacked', `Unpacked (${total - packed})`], ['packed', `Packed (${packed})`]].map(([val, label]) => (
          <button key={val} className={`btn btn-sm ${filter === val ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(val)}>{label}</button>
        ))}
      </div>

      {/* Items by category */}
      {filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">🎒</div><p>No items here.</p></div>
      ) : (
        CATEGORIES.map(cat => {
          const catItems = filtered.filter(i => i.category === cat);
          if (!catItems.length) return null;
          const catPacked = catItems.filter(i => i.is_checked).length;
          return (
            <div key={cat} className="card cl-cat-card">
              <div className="cl-cat-header">
                <div className="cl-cat-title">
                  <span className="cl-cat-dot" style={{ background: CAT_COLOR[cat] }} />
                  <h3>{CAT_EMOJI[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}</h3>
                </div>
                <span className="cl-cat-count">{catPacked}/{catItems.length}</span>
              </div>
              {catItems.map(item => (
                <div key={item.id} className={`cl-item ${item.is_checked ? 'cl-item-done' : ''}`}>
                  <label className="cl-item-check">
                    <input type="checkbox" checked={!!item.is_checked} onChange={() => toggle(item)} />
                    <span className="cl-checkmark" />
                  </label>
                  <span className={`cl-item-label ${item.is_checked ? 'cl-item-label-done' : ''}`}>
                    {item.label}
                  </span>
                  <button className="cl-delete-btn" onClick={() => deleteItem(item.id)} aria-label="Delete">✕</button>
                </div>
              ))}
            </div>
          );
        })
      )}
    </div>
  );
}
