import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../api';

const CATEGORIES = ['transport', 'accommodation', 'food', 'activities', 'shopping', 'other'];
const CAT_COLORS  = { transport: '#6366f1', accommodation: '#f59e0b', food: '#22c55e', activities: '#3b82f6', shopping: '#ec4899', other: '#94a3b8' };
const CAT_EMOJI   = { transport: '🚌', accommodation: '🏨', food: '🍜', activities: '🎯', shopping: '🛍️', other: '📌' };

export default function Budget() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip]   = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm]   = useState({ category: 'transport', label: '', amount: '', date: '' });
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api.get(`/trips/${id}`).then(setTrip);
    api.get(`/trips/${id}/budget`).then(setItems);
  }, [id]);

  const activityCosts = trip?.stops?.flatMap(s =>
    s.activities.filter(a => a.cost > 0).map(a => ({
      id: 'act_' + a.id, category: 'activities', label: a.name,
      amount: a.cost, date: a.date, fromItinerary: true
    }))
  ) || [];

  const allItems   = [...items, ...activityCosts];
  const total      = allItems.reduce((s, i) => s + i.amount, 0);
  const budget     = trip?.total_budget || 0;
  const remaining  = budget - total;
  const overBudget = budget > 0 && total > budget;
  const pct        = budget > 0 ? Math.min(100, (total / budget) * 100) : 0;

  const byCategory = CATEGORIES.map(cat => ({
    name: cat,
    value: allItems.filter(i => i.category === cat).reduce((s, i) => s + i.amount, 0)
  })).filter(c => c.value > 0);

  const byDate = Object.entries(
    allItems.filter(i => i.date).reduce((acc, i) => {
      acc[i.date] = (acc[i.date] || 0) + i.amount; return acc;
    }, {})
  ).sort(([a], [b]) => a.localeCompare(b))
   .map(([date, amount]) => ({ date: date.slice(5), amount, full: date }));

  const avgPerDay = byDate.length > 0 ? (total / byDate.length) : 0;
  const maxDay    = byDate.reduce((m, d) => d.amount > m.amount ? d : m, { amount: 0 });

  async function addItem(e) {
    e.preventDefault();
    if (!form.label || !form.amount) return setError('Label and amount required');
    setAdding(true);
    try {
      const item = await api.post(`/trips/${id}/budget`, { ...form, amount: Number(form.amount) });
      setItems(prev => [...prev, item]);
      setForm(f => ({ ...f, label: '', amount: '', date: '' }));
      setError('');
    } finally { setAdding(false); }
  }

  async function deleteItem(itemId) {
    await api.delete(`/budget/${itemId}`);
    setItems(prev => prev.filter(i => i.id !== itemId));
  }

  if (!trip) return <div className="spinner" />;

  return (
    <div className="page">
      {/* Header */}
      <div className="budget-header">
        <button className="btn btn-outline btn-sm" onClick={() => nav(`/trips/${id}`)}>← Back</button>
        <div>
          <h1>💰 Budget</h1>
          <p className="text-muted">{trip.name}</p>
        </div>
        <button className="btn btn-accent btn-sm" onClick={() => nav(`/trips/${id}/planner`)}>
          📊 Budget Planner
        </button>
      </div>

      {/* Over-budget alert */}
      {overBudget && (
        <div className="budget-alert">
          <span>⚠️</span>
          <div>
            <strong>Over budget by ${(total - budget).toFixed(0)}</strong>
            <p>You've exceeded your ${budget.toLocaleString()} budget.</p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="budget-summary">
        <div className="budget-stat-card">
          <div className="budget-stat-icon" style={{ background: '#ede9fe', color: 'var(--primary)' }}>💸</div>
          <div className="budget-stat-val" style={{ color: overBudget ? 'var(--danger)' : 'var(--primary)' }}>
            ${total.toFixed(0)}
          </div>
          <div className="budget-stat-label">Total Spent</div>
        </div>
        <div className="budget-stat-card">
          <div className="budget-stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>🎯</div>
          <div className="budget-stat-val" style={{ color: '#d97706' }}>
            {budget > 0 ? `$${budget.toLocaleString()}` : '—'}
          </div>
          <div className="budget-stat-label">Trip Budget</div>
        </div>
        <div className="budget-stat-card">
          <div className="budget-stat-icon" style={{ background: remaining >= 0 ? '#dcfce7' : '#fef2f2', color: remaining >= 0 ? '#16a34a' : 'var(--danger)' }}>
            {remaining >= 0 ? '✅' : '❌'}
          </div>
          <div className="budget-stat-val" style={{ color: remaining >= 0 ? '#16a34a' : 'var(--danger)' }}>
            {budget > 0 ? `$${Math.abs(remaining).toFixed(0)}` : '—'}
          </div>
          <div className="budget-stat-label">{remaining >= 0 ? 'Remaining' : 'Over by'}</div>
        </div>
        <div className="budget-stat-card">
          <div className="budget-stat-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>📅</div>
          <div className="budget-stat-val" style={{ color: '#0284c7' }}>${avgPerDay.toFixed(0)}</div>
          <div className="budget-stat-label">Avg / Day</div>
        </div>
      </div>

      {/* Budget progress bar */}
      {budget > 0 && (
        <div className="card budget-progress-card">
          <div className="budget-progress-labels">
            <span>Budget used — <strong>{pct.toFixed(0)}%</strong></span>
            <span className="text-muted text-sm">${total.toFixed(0)} of ${budget.toLocaleString()}</span>
          </div>
          <div className="budget-progress-track">
            <div className="budget-progress-fill" style={{
              width: pct + '%',
              background: pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--accent)' : 'var(--primary)'
            }} />
          </div>
          {byDate.length > 0 && maxDay.amount > 0 && (
            <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
              📈 Highest spending day: <strong>{maxDay.full}</strong> — ${maxDay.amount.toFixed(0)}
            </p>
          )}
        </div>
      )}

      {/* Charts */}
      {byCategory.length > 0 && (
        <div className="budget-charts">
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Spending by Category</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} innerRadius={40}
                    label={({ name, percent }) => `${CAT_EMOJI[name]} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}>
                    {byCategory.map(e => <Cell key={e.name} fill={CAT_COLORS[e.name] || '#94a3b8'} />)}
                  </Pie>
                  <Tooltip formatter={v => `$${Number(v).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="budget-legend">
              {byCategory.map(c => (
                <div key={c.name} className="budget-legend-item">
                  <span className="budget-legend-dot" style={{ background: CAT_COLORS[c.name] }} />
                  <span>{CAT_EMOJI[c.name]} {c.name}</span>
                  <span className="budget-legend-val">${c.value.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>

          {byDate.length > 1 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Daily Spending</h3>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byDate} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `$${Number(v).toFixed(2)}`} labelFormatter={l => `Date: ${l}`} />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]}
                      fill="var(--primary)"
                      label={false}>
                      {byDate.map((d, i) => (
                        <Cell key={i} fill={d.amount === maxDay.amount ? 'var(--accent)' : 'var(--primary)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
                🟡 Highlighted bar = highest spending day
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add expense form */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>➕ Add Expense</h3>
        <form onSubmit={addItem} className="budget-form">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Description *</label>
            <input placeholder="e.g. Flight to Paris" value={form.label}
              onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount ($) *</label>
            <input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" disabled={adding} style={{ width: '100%' }}>
              {adding ? 'Adding…' : '+ Add'}
            </button>
          </div>
        </form>
        {error && <p className="error-msg" style={{ marginTop: '0.5rem' }}>{error}</p>}
      </div>

      {/* Expense list by category */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>All Expenses</h3>
        {allItems.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 0' }}>
            <div className="icon">💳</div>
            <p>No expenses yet. Add your first one above.</p>
          </div>
        ) : (
          <>
            {CATEGORIES.map(cat => {
              const catItems = allItems.filter(i => i.category === cat);
              if (!catItems.length) return null;
              const catTotal = catItems.reduce((s, i) => s + i.amount, 0);
              return (
                <div key={cat} className="budget-cat-group">
                  <div className="budget-cat-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="budget-cat-dot" style={{ background: CAT_COLORS[cat] }} />
                      {CAT_EMOJI[cat]} <strong>{cat}</strong>
                    </span>
                    <span style={{ color: CAT_COLORS[cat], fontWeight: 600 }}>${catTotal.toFixed(0)}</span>
                  </div>
                  {catItems.map(item => (
                    <div key={item.id} className="budget-item-row">
                      <div className="budget-item-info">
                        <span className="budget-item-label">{item.label}</span>
                        <div className="budget-item-meta">
                          {item.date && <span>📅 {item.date}</span>}
                          {item.fromItinerary && <span className="tag">from itinerary</span>}
                        </div>
                      </div>
                      <div className="budget-item-right">
                        <span className="budget-item-amount">${item.amount.toFixed(2)}</span>
                        {!item.fromItinerary && (
                          <button className="btn btn-danger btn-sm" onClick={() => deleteItem(item.id)}>✕</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
            <div className="budget-total-row">
              <span>Total</span>
              <span style={{ color: overBudget ? 'var(--danger)' : 'var(--text)' }}>${total.toFixed(2)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
