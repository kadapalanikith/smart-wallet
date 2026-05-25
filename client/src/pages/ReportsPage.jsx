import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { reportAPI } from '../api/services.js';
import { Spinner } from '../components/ui/Loaders.jsx';
import { formatCurrency, getCategoryIcon } from '../utils/helpers.js';

const now = new Date();

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((e) => (
        <div key={e.name} className="tooltip-row">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: e.color, display: 'inline-block' }} />
          {e.name}: {formatCurrency(e.value)}
        </div>
      ))}
    </div>
  );
};

const ReportsPage = () => {
  const [year,    setYear]    = useState(now.getFullYear());
  const [month,   setMonth]   = useState(now.getMonth() + 1);
  const [report,  setReport]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const fetchReport = async (e) => {
    e?.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const { data } = await reportAPI.monthly({ year, month });
      setReport(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const token = localStorage.getItem('ft_token');
    const url   = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/reports/monthly?year=${year}&month=${month}&format=pdf`;
    const a     = document.createElement('a');
    a.href      = url;
    a.target    = '_blank';
    // Pass auth via URL for PDF downloads
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const blobUrl  = URL.createObjectURL(blob);
        a.href         = blobUrl;
        a.download     = `finance-report-${year}-${String(month).padStart(2, '0')}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      });
  };

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Monthly Reports</h1>
          <p className="page-subtitle">Generate detailed financial reports</p>
        </div>
        {report && (
          <button className="btn btn-secondary btn-md" onClick={downloadPDF} id="download-pdf-btn">
            📥 Download PDF
          </button>
        )}
      </div>

      {/* Report Selector */}
      <div className="card card-body mb-lg">
        <form onSubmit={fetchReport} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '0 0 140px' }}>
            <label className="form-label">Year</label>
            <select className="form-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex: '0 0 160px' }}>
            <label className="form-label">Month</label>
            <select className="form-select" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-md"
            disabled={loading}
            id="generate-report-btn"
          >
            {loading ? <><Spinner /> Generating…</> : '📊 Generate Report'}
          </button>
        </form>
      </div>

      {error && (
        <div className="card card-body" style={{ color: 'var(--red-light)', textAlign: 'center', marginBottom: 16 }}>
          ⚠️ {error}
        </div>
      )}

      {report && (
        <>
          {/* Summary Stats */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            {[
              { label: 'Income',          value: report.totalIncome,     icon: <span className="material-symbols-outlined text-2xl" style={{ color: 'var(--accent-light)' }}>payments</span>, color: 'var(--grad-green)' },
              { label: 'Expenses',        value: report.totalExpense,    icon: <span className="material-symbols-outlined text-2xl" style={{ color: 'var(--red-light)' }}>trending_down</span>, color: 'var(--grad-red)' },
              { label: 'Savings',         value: report.savings,         icon: <span className="material-symbols-outlined text-2xl" style={{ color: 'var(--blue)' }}>account_balance_wallet</span>, color: 'var(--grad-accent)' },
              { label: 'Budget Remaining',value: report.budgetRemaining, icon: <span className="material-symbols-outlined text-2xl" style={{ color: 'var(--amber-light)' }}>track_changes</span>, color: 'var(--grad-blue)' }
            ].map((stat) => (
              <div key={stat.label} className="card stat-card" style={{ '--card-gradient': stat.color }}>
                <div className="stat-icon" style={{ background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{stat.icon}</div>
                <div className="stat-value">{formatCurrency(stat.value)}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Bar Chart */}
          {report.monthlyTrend?.length > 0 && (
            <div className="card chart-card mb-lg">
              <div className="chart-header">
                <div className="chart-title">Monthly Breakdown</div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={report.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-muted)' }} />
                  <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4,4,0,0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category Breakdown */}
          {report.categoryBreakdown?.length > 0 && (
            <div className="card card-body mb-lg">
              <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>
                Category Breakdown
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {report.categoryBreakdown.map((cat, i) => (
                  <div key={cat.category} className="category-item">
                    <div className="cat-row">
                      <span className="cat-name" style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: ['#2dd4bf','#c0c1ff','#ffd1aa','#3131c0','#ffb4ab'][i % 5] }}>
                          {getCategoryIcon(cat.category)}
                        </span>
                        {cat.category}
                      </span>
                      <span className="cat-amount">{formatCurrency(cat.amount)}</span>
                    </div>
                    <div className="budget-bar" style={{ height: 5 }}>
                      <div
                        className="budget-bar-fill budget-bar-safe"
                        style={{
                          width: `${Math.round((cat.amount / report.totalExpense) * 100)}%`,
                          background: ['#7c3aed','#10b981','#f59e0b','#3b82f6','#ef4444'][i % 5]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transactions Table */}
          {report.transactions?.length > 0 && (
            <div className="card table-card">
              <div className="table-header">
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Transactions in {new Date(year, month - 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
                </div>
                <span className="badge badge-budget">{report.transactions.length} records</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.map((tx) => (
                      <tr key={tx._id}>
                        <td>{tx.title}</td>
                        <td><span className={`badge badge-${tx.type}`}>{tx.type}</span></td>
                        <td className="text-sm text-muted">{tx.category}</td>
                        <td className="text-sm text-muted">{new Date(tx.transactionDate).toLocaleDateString('en-IN')}</td>
                        <td>
                          <span className={`tx-amount ${tx.type}`}>
                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReportsPage;
