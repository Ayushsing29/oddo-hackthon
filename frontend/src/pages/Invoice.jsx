import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { api } from '../api';

const TAX_RATE = 0.05;

export default function Invoice() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get(`/trips/${id}`).then(setTrip);
    api.get(`/trips/${id}/budget`).then(setItems);
  }, [id]);

  if (!trip) return <div className="spinner" />;

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const tax = subtotal * TAX_RATE;
  const discount = 0;
  const grandTotal = subtotal + tax - discount;
  const budget = trip.total_budget || 0;
  const remaining = budget - grandTotal;

  const pieData = [
    { name: 'Spent', value: Math.min(grandTotal, budget || grandTotal) },
    { name: 'Remaining', value: Math.max(0, remaining) },
  ];

  return (
    <div className="wf-page">
      <button className="wf-view-btn" onClick={() => nav(`/trips/${id}`)} style={{ marginBottom: '1rem' }}>
        ← back to My Trips
      </button>

      <div className="wf-inv-layout">
        {/* Left: Invoice */}
        <div className="wf-inv-main">
          {/* Invoice header */}
          <div className="wf-inv-header">
            <div className="wf-inv-trip-info">
              <div className="wf-inv-trip-icon">🏔️</div>
              <div>
                <div className="wf-inv-trip-name">{trip.name}</div>
                <div className="text-muted text-sm">{trip.description}</div>
                <div className="text-muted text-sm">Traveler Details: {trip.name}</div>
              </div>
            </div>
            <div className="wf-inv-meta">
              <div><span className="text-muted">Invoice Id:</span> INV-{trip.id?.slice(0, 8)}</div>
              <div><span className="text-muted">Generated date:</span> {new Date().toLocaleDateString()}</div>
              <div><span className="text-muted">Payment status:</span> <span className="tag">pending</span></div>
            </div>
          </div>

          {/* Line items table */}
          <table className="wf-inv-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category</th>
                <th>Description / Details</th>
                <th>Qty/Details</th>
                <th>Unit Cost</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: '1.5rem' }}>No expenses added yet</td></tr>
              ) : items.map((item, i) => (
                <tr key={item.id}>
                  <td>{i + 1}</td>
                  <td>{item.category}</td>
                  <td>{item.label}</td>
                  <td>1</td>
                  <td>${item.amount.toFixed(0)}</td>
                  <td>${item.amount.toFixed(0)}</td>
                </tr>
              ))}
              {/* Empty rows */}
              {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, i) => (
                <tr key={'empty' + i}><td colSpan={6}>&nbsp;</td></tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="wf-inv-totals">
            <div className="wf-inv-total-row"><span>Subtotal</span><span>$ {subtotal.toFixed(0)}</span></div>
            <div className="wf-inv-total-row"><span>Tax ({(TAX_RATE * 100).toFixed(0)}%)</span><span>$ {tax.toFixed(0)}</span></div>
            <div className="wf-inv-total-row"><span>Discount</span><span>$ {discount}</span></div>
            <div className="wf-inv-total-row wf-inv-grand"><span>Grand Total</span><span>$ {grandTotal.toFixed(0)}</span></div>
          </div>

          {/* Actions */}
          <div className="wf-inv-actions">
            <button className="wf-view-btn">Download Invoice</button>
            <button className="wf-view-btn">Export as PDF</button>
          </div>
        </div>

        {/* Right: Budget Insights */}
        <div className="wf-inv-sidebar">
          <div className="wf-inv-sidebar-title">Budget Insights</div>
          <div className="wf-inv-pie">
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                  <Cell fill="var(--primary)" />
                  <Cell fill="var(--border)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="wf-inv-insight-row"><span>Total Budget:</span><span>${budget.toLocaleString()}</span></div>
          <div className="wf-inv-insight-row"><span>Total spent:</span><span>${grandTotal.toFixed(0)}</span></div>
          <div className="wf-inv-insight-row" style={{ color: remaining < 0 ? 'var(--danger)' : 'var(--success)' }}>
            <span>Remaining:</span><span>{remaining < 0 ? '-' : ''}${Math.abs(remaining).toFixed(0)}</span>
          </div>
          <button className="wf-fab-inline" style={{ width: '100%', marginTop: '1rem', textAlign: 'center' }}
            onClick={() => nav(`/trips/${id}/budget`)}>
            View Full Budget
          </button>
        </div>
      </div>
    </div>
  );
}
