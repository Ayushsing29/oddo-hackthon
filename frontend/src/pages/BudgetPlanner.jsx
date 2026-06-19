import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const TABS = [
  { key: 'transport',    label: '✈️ Transport',      color: '#6366f1' },
  { key: 'local',        label: '🚌 Local Travel',   color: '#0ea5e9' },
  { key: 'daily',        label: '🍜 Daily Expenses', color: '#22c55e' },
  { key: 'activities',   label: '🎯 Activity Costs', color: '#f59e0b' },
  { key: 'stay',         label: '🏨 Stay Costs',     color: '#ec4899' },
];

const TYPES = {
  transport:  ['Flight', 'Train', 'Bus', 'Ferry', 'Taxi', 'Car Rental', 'Other'],
  local:      ['Metro', 'Bus', 'Tuk-tuk', 'Rickshaw', 'Uber/Ola', 'Bike Rental', 'Other'],
  daily:      ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Groceries', 'Coffee', 'Other'],
  activities: ['Museum', 'Tour', 'Adventure', 'Show/Event', 'Theme Park', 'Spa', 'Other'],
  stay:       ['Hotel', 'Hostel', 'Airbnb', 'Resort', 'Guesthouse', 'Camping', 'Other'],
};

const CURRENCIES = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'INR', symbol: '₹', rate: 83.5 },
  { code: 'EUR', symbol: '€', rate: 0.92 },
  { code: 'GBP', symbol: '£', rate: 0.79 },
  { code: 'JPY', symbol: '¥', rate: 149 },
  { code: 'AED', symbol: 'د.إ', rate: 3.67 },
];

function blank(tab) {
  return { id: null, type: TYPES[tab][0], description: '', amount: '', from: '', to: '', date: '', nights: '', persons: '1' };
}

export default function BudgetPlanner() {
  const { id } = useParams();
  const nav = useNavigate();

  const [activeTab, setActiveTab] = useState('transport');
  const [currency, setCurrency] = useState('INR');
  const [budgetCap, setBudgetCap] = useState('');
  const [data, setData] = useState({ transport: [], local: [], daily: [], activities: [], stay: [] });
  const [form, setForm] = useState(blank('transport'));
  const [editId, setEditId] = useState(null);

  const cur = CURRENCIES.find(c => c.code === currency);

  function fmt(usd) { return `${cur.symbol}${(usd * cur.rate).toFixed(0)}`; }

  function tabTotal(key) { return data[key].reduce((s, e) => s + (e.amount || 0), 0); }
  const grandTotal = useMemo(() => Object.keys(data).reduce((s, k) => s + tabTotal(k), 0), [data]);
  const cap = parseFloat(budgetCap) || 0;
  const capUSD = cap / cur.rate;
  const overBudget = cap > 0 && grandTotal > capUSD;
  const pct = cap > 0 ? Math.min(100, (grandTotal / capUSD) * 100) : 0;

  function changeTab(key) { setActiveTab(key); setForm(blank(key)); setEditId(null); }

  function submit(e) {
    e.preventDefault();
    if (!form.amount) return;
    const entry = {
      ...form,
      id: editId || Date.now(),
      amount: parseFloat(form.amount) / cur.rate, // store in USD
    };
    setData(d => ({
      ...d,
      [activeTab]: editId
        ? d[activeTab].map(x => x.id === editId ? entry : x)
        : [...d[activeTab], entry],
    }));
    setForm(blank(activeTab));
    setEditId(null);
  }

  function startEdit(entry) {
    setEditId(entry.id);
    setForm({ ...entry, amount: (entry.amount * cur.rate).toFixed(2) });
  }

  function remove(key, id) { setData(d => ({ ...d, [key]: d[key].filter(e => e.id !== id) })); }

  function clearAll() { if (confirm('Clear all entries?')) setData({ transport: [], local: [], daily: [], activities: [], stay: [] }); }

  function exportCSV() {
    const rows = [['Tab', 'Type', 'Description', 'From', 'To', 'Nights', 'Persons', 'Date', `Amount (${currency})`]];
    TABS.forEach(t => data[t.key].forEach(e => rows.push([
      t.label, e.type, e.description, e.from || '', e.to || '',
      e.nights || '', e.persons || '', e.date || '',
      (e.amount * cur.rate).toFixed(2),
    ])));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'budget-plan.csv';
    a.click();
  }

  const entries = data[activeTab];
  const tabColor = TABS.find(t => t.key === activeTab)?.color;

  // Chart data
  const pieData = TABS.map(t => ({ name: t.label, value: tabTotal(t.key), color: t.color })).filter(d => d.value > 0);
  const barData = useMemo(() => {
    const all = Object.values(data).flat();
    const byDate = {};
    all.filter(e => e.date).forEach(e => { byDate[e.date] = (byDate[e.date] || 0) + e.amount; });
    return Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({ date: date.slice(5), amount: parseFloat((amount * cur.rate).toFixed(0)) }));
  }, [data, currency]);

  return (
    <div className="page">

      {/* ── Header ── */}
      <div className="bp-header">
        {id && <button className="btn btn-outline btn-sm" onClick={() => nav(`/trips/${id}/budget`)}>← Back</button>}
        <div style={{ flex: 1 }}>
          <h1>📊 Budget Planner</h1>
          <p className="text-muted">Plan & estimate your full trip budget</p>
        </div>

        {/* Currency selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 110 }}>
          <label className="text-xs text-muted">Currency</label>
          <select value={currency} onChange={e => setCurrency(e.target.value)} style={{ width: 'auto' }}>
            {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>)}
          </select>
        </div>

        {/* Budget cap */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 140 }}>
          <label className="text-xs text-muted">Budget Cap ({cur.symbol})</label>
          <input type="number" placeholder="e.g. 50000" value={budgetCap}
            onChange={e => setBudgetCap(e.target.value)} style={{ width: '100%' }} />
        </div>

        <div className="bp-grand-total">
          <span className="text-muted text-xs">Grand Total</span>
          <span className="bp-grand-val" style={{ color: overBudget ? 'var(--danger)' : 'var(--primary)' }}>
            {fmt(grandTotal)}
          </span>
        </div>
      </div>

      {/* ── Budget progress bar ── */}
      {cap > 0 && (
        <div className="card" style={{ marginBottom: '1rem', padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span className="text-sm">{overBudget ? '⚠️ Over budget!' : `Budget used — ${pct.toFixed(0)}%`}</span>
            <span className="text-muted text-sm">{fmt(grandTotal)} / {cur.symbol}{budgetCap}</span>
          </div>
          <div style={{ background: 'var(--border)', borderRadius: 4, height: 8 }}>
            <div style={{
              width: pct + '%', height: '100%', borderRadius: 4,
              background: pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--accent)' : 'var(--primary)',
              transition: 'width .3s'
            }} />
          </div>
        </div>
      )}

      {/* ── Summary cards ── */}
      <div className="bp-summary-bar">
        {TABS.map(t => (
          <div key={t.key} className="bp-summary-item" onClick={() => changeTab(t.key)}
            style={{ cursor: 'pointer', borderColor: activeTab === t.key ? t.color : undefined }}>
            <span style={{ color: t.color, fontSize: 12 }}>{t.label}</span>
            <strong style={{ color: t.color }}>{fmt(tabTotal(t.key))}</strong>
            <span className="text-xs text-muted">{data[t.key].length} item{data[t.key].length !== 1 ? 's' : ''}</span>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      {grandTotal > 0 && (
        <div className="budget-charts" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '0.75rem' }}>Spending by Category</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                    outerRadius={80} innerRadius={36}
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map(d => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={v => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="budget-legend">
              {pieData.map(d => (
                <div key={d.name} className="budget-legend-item">
                  <span className="budget-legend-dot" style={{ background: d.color }} />
                  <span>{d.name}</span>
                  <span className="budget-legend-val">{fmt(d.value)}</span>
                </div>
              ))}
            </div>
          </div>

          {barData.length > 1 && (
            <div className="card">
              <h3 style={{ marginBottom: '0.75rem' }}>Daily Spending</h3>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `${cur.symbol}${v}`} />
                    <Bar dataKey="amount" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="bp-tabs">
        {TABS.map(t => (
          <button key={t.key}
            className={`bp-tab${activeTab === t.key ? ' bp-tab-active' : ''}`}
            style={activeTab === t.key ? { borderBottomColor: t.color, color: t.color } : {}}
            onClick={() => changeTab(t.key)}>
            {t.label}
            {data[t.key].length > 0 && (
              <span className="bp-tab-badge" style={{ background: t.color }}>{data[t.key].length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <div className="card bp-tab-content">
        <div className="bp-tab-header">
          <h3 style={{ color: tabColor }}>{TABS.find(t => t.key === activeTab)?.label}</h3>
          <span className="bp-tab-total" style={{ color: tabColor }}>{fmt(tabTotal(activeTab))}</span>
        </div>

        {/* Add / Edit form */}
        <form onSubmit={submit} className="bp-form">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {TYPES[activeTab].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Description</label>
            <input placeholder="e.g. Delhi → Mumbai" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>

          {(activeTab === 'transport' || activeTab === 'local') && (<>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>From</label>
              <input placeholder="Origin" value={form.from}
                onChange={e => setForm(f => ({ ...f, from: e.target.value }))} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>To</label>
              <input placeholder="Destination" value={form.to}
                onChange={e => setForm(f => ({ ...f, to: e.target.value }))} />
            </div>
          </>)}

          {activeTab === 'stay' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Nights</label>
              <input type="number" min="1" placeholder="Nights" value={form.nights}
                onChange={e => setForm(f => ({ ...f, nights: e.target.value }))} />
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Persons</label>
            <input type="number" min="1" placeholder="1" value={form.persons}
              onChange={e => setForm(f => ({ ...f, persons: e.target.value }))} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount ({cur.symbol}) *</label>
            <input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
            <button className="btn btn-primary" style={{ flex: 1, background: tabColor, borderColor: tabColor }}>
              {editId ? '✓ Update' : '+ Add'}
            </button>
            {editId && (
              <button type="button" className="btn btn-outline" onClick={() => { setEditId(null); setForm(blank(activeTab)); }}>
                ✕
              </button>
            )}
          </div>
        </form>

        {/* Entries */}
        {entries.length === 0 ? (
          <div className="empty-state" style={{ padding: '1.5rem 0' }}>
            <p>No entries yet. Add your first one above.</p>
          </div>
        ) : (
          <div className="bp-entries">
            {entries.map(entry => (
              <div key={entry.id} className="bp-entry-row">
                <span className="bp-entry-type" style={{ color: tabColor }}>{entry.type}</span>
                <span>{entry.description || '—'}</span>
                {(activeTab === 'transport' || activeTab === 'local') && (
                  <span className="text-muted text-sm">{entry.from && entry.to ? `${entry.from} → ${entry.to}` : '—'}</span>
                )}
                {activeTab === 'stay' && <span className="text-muted text-sm">{entry.nights ? `${entry.nights} nights` : '—'}</span>}
                {(activeTab === 'daily' || activeTab === 'activities') && <span />}
                <span className="text-muted text-sm">{entry.persons > 1 ? `👥 ${entry.persons}` : ''}</span>
                <span className="text-muted text-sm">{entry.date || '—'}</span>
                <span className="bp-entry-amount" style={{ color: tabColor }}>{fmt(entry.amount)}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => startEdit(entry)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(activeTab, entry.id)}>✕</button>
                </div>
              </div>
            ))}
            <div className="bp-entries-total">
              <span>Subtotal ({entries.length} items)</span>
              <span style={{ color: tabColor }}>{fmt(tabTotal(activeTab))}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Actions ── */}
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <button className="btn btn-outline" onClick={exportCSV}>⬇️ Export CSV</button>
        <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={clearAll}>
          🗑️ Clear All
        </button>
        {grandTotal > 0 && (
          <div className="card" style={{ flex: 1, padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-muted text-sm">Grand Total</span>
            <strong style={{ fontSize: 18, color: overBudget ? 'var(--danger)' : 'var(--primary)' }}>{fmt(grandTotal)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
