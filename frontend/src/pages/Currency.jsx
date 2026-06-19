import { useState } from 'react';

// Rates relative to USD (approximate)
const RATES = {
  USD: 1, INR: 83.5, EUR: 0.92, GBP: 0.79, JPY: 149, AED: 3.67,
  SGD: 1.34, THB: 35.5, AUD: 1.53, CAD: 1.36, CHF: 0.9, CNY: 7.24,
  MYR: 4.7, IDR: 15800, NZD: 1.63, SAR: 3.75, QAR: 3.64, KWD: 0.31,
  BDT: 110, NPR: 133, LKR: 305, PKR: 278,
};

const CURRENCY_NAMES = {
  USD: 'US Dollar', INR: 'Indian Rupee', EUR: 'Euro', GBP: 'British Pound',
  JPY: 'Japanese Yen', AED: 'UAE Dirham', SGD: 'Singapore Dollar',
  THB: 'Thai Baht', AUD: 'Australian Dollar', CAD: 'Canadian Dollar',
  CHF: 'Swiss Franc', CNY: 'Chinese Yuan', MYR: 'Malaysian Ringgit',
  IDR: 'Indonesian Rupiah', NZD: 'New Zealand Dollar', SAR: 'Saudi Riyal',
  QAR: 'Qatari Riyal', KWD: 'Kuwaiti Dinar', BDT: 'Bangladeshi Taka',
  NPR: 'Nepalese Rupee', LKR: 'Sri Lankan Rupee', PKR: 'Pakistani Rupee',
};

const TRAVEL_PAIRS = [
  { from: 'INR', to: 'USD' }, { from: 'INR', to: 'EUR' }, { from: 'INR', to: 'GBP' },
  { from: 'INR', to: 'AED' }, { from: 'INR', to: 'SGD' }, { from: 'INR', to: 'THB' },
  { from: 'INR', to: 'JPY' }, { from: 'INR', to: 'AUD' },
];

export default function Currency() {
  const [amount, setAmount] = useState('1000');
  const [from, setFrom] = useState('INR');
  const [to, setTo] = useState('USD');

  const codes = Object.keys(RATES);

  function convert(amt, f, t) {
    const usd = parseFloat(amt) / RATES[f];
    return (usd * RATES[t]).toFixed(2);
  }

  function swap() { const tmp = from; setFrom(to); setTo(tmp); }

  const result = amount ? convert(amount, from, to) : '0.00';
  const rate = convert(1, from, to);

  return (
    <div className="page">
      <h1 style={{ marginBottom: '0.25rem' }}>💱 Currency Converter</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Convert currencies for your trip</p>

      {/* Converter card */}
      <div className="card" style={{ marginBottom: '1.5rem', maxWidth: 520 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Amount</label>
            <input type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} style={{ fontSize: 20, fontWeight: 700 }} />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <label>From</label>
              <select value={from} onChange={e => setFrom(e.target.value)}>
                {codes.map(c => <option key={c} value={c}>{c} — {CURRENCY_NAMES[c]}</option>)}
              </select>
            </div>
            <button className="btn btn-outline" style={{ marginTop: 18, flexShrink: 0 }} onClick={swap}>⇄</button>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <label>To</label>
              <select value={to} onChange={e => setTo(e.target.value)}>
                {codes.map(c => <option key={c} value={c}>{c} — {CURRENCY_NAMES[c]}</option>)}
              </select>
            </div>
          </div>

          {/* Result */}
          <div className="currency-result">
            <div className="currency-result-from">{parseFloat(amount || 0).toLocaleString()} {from}</div>
            <div className="currency-result-eq">=</div>
            <div className="currency-result-to">{parseFloat(result).toLocaleString()} {to}</div>
            <div className="text-xs text-muted" style={{ marginTop: 6 }}>
              1 {from} = {rate} {to}
            </div>
          </div>
        </div>
      </div>

      {/* Travel quick reference — INR to popular */}
      <div className="wf-section-label">🌍 INR Travel Quick Reference</div>
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {TRAVEL_PAIRS.map(p => (
          <div key={p.to} className="card currency-pair-card" onClick={() => { setFrom(p.from); setTo(p.to); }}>
            <div className="currency-pair-codes">{p.from} → {p.to}</div>
            <div className="currency-pair-name">{CURRENCY_NAMES[p.to]}</div>
            <div className="currency-pair-rate">1 {p.from} = {convert(1, p.from, p.to)} {p.to}</div>
          </div>
        ))}
      </div>

      {/* All rates table */}
      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>📋 All Rates vs {from}</h3>
        <div className="currency-table">
          {codes.filter(c => c !== from).map(c => (
            <div key={c} className="currency-table-row" onClick={() => setTo(c)}>
              <span className="currency-code">{c}</span>
              <span className="text-muted text-sm">{CURRENCY_NAMES[c]}</span>
              <span className="currency-rate">{convert(1, from, c)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
