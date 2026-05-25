import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { fetchDashboard } from '../store/slices/dashboardSlice.js';
import { fetchBudget } from '../store/slices/budgetSlice.js';
import { LoadingOverlay, SkeletonCard } from '../components/ui/Loaders.jsx';
import { formatCurrency, getCategoryColor, getCategoryIcon, formatDate, pct } from '../utils/helpers.js';

/* ── Custom Recharts Tooltip ─────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="tooltip-row">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color, display: 'inline-block' }} />
          {entry.name}: {formatCurrency(entry.value)}
        </div>
      ))}
    </div>
  );
};

/* ── Stat Card ───────────────────────────────────────── */
const StatCard = ({ icon, label, value, gradient, change, changeLabel }) => (
  <div className="card card-hover stat-card" style={{ '--card-gradient': gradient }}>
    <div className="stat-icon" style={{ background: gradient, opacity: 1 }}>
      {icon}
    </div>
    <div className="stat-value">{formatCurrency(value)}</div>
    <div className="stat-label">{label}</div>
    {change !== undefined && (
      <div className={`stat-change ${change >= 0 ? 'positive' : 'negative'}`}>
        {change >= 0 ? '↑' : '↓'} {changeLabel}
      </div>
    )}
  </div>
);

/* ── Main Dashboard ──────────────────────────────────── */
const DashboardPage = () => {
  const dispatch = useDispatch();
  const { totalIncome, totalExpense, savings, budgetRemaining, monthlyTrend, categoryBreakdown, recentTransactions, loading } = useSelector((s) => s.dashboard);
  const { monthlyBudget } = useSelector((s) => s.budget);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchBudget());
  }, [dispatch]);

  const budgetUsedPct = pct(totalExpense, monthlyBudget);
  const budgetBarClass = budgetUsedPct >= 100 ? 'budget-bar-over' : budgetUsedPct >= 80 ? 'budget-bar-warn' : 'budget-bar-safe';

  if (loading && !totalIncome) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title">Dashboard</h1></div>
        <div className="stats-grid">
          {[1,2,3,4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <LoadingOverlay text="Loading your financial data…" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your financial overview at a glance</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard
          icon={<span className="material-symbols-outlined text-2xl" style={{ color: 'var(--accent-light)' }}>payments</span>}
          label="Total Income"
          value={totalIncome}
          gradient="var(--grad-green)"
        />
        <StatCard
          icon={<span className="material-symbols-outlined text-2xl" style={{ color: 'var(--red-light)' }}>trending_down</span>}
          label="Total Expense"
          value={totalExpense}
          gradient="var(--grad-red)"
        />
        <StatCard
          icon={<span className="material-symbols-outlined text-2xl" style={{ color: 'var(--blue)' }}>account_balance_wallet</span>}
          label="Net Savings"
          value={savings}
          gradient={savings >= 0 ? 'var(--grad-accent)' : 'var(--grad-red)'}
        />
        <StatCard
          icon={<span className="material-symbols-outlined text-2xl" style={{ color: 'var(--amber-light)' }}>track_changes</span>}
          label="Budget Left"
          value={budgetRemaining}
          gradient="var(--grad-blue)"
        />
      </div>

      {/* Budget Progress Bar */}
      {monthlyBudget > 0 && (
        <div className="card card-body mb-lg">
          <div className="flex-between mb-md">
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>Monthly Budget Progress</div>
              <div className="text-sm text-muted">{formatCurrency(totalExpense)} spent of {formatCurrency(monthlyBudget)}</div>
            </div>
            <div style={{
              fontWeight: 700,
              fontSize: '1.25rem',
              color: budgetUsedPct >= 100 ? 'var(--red-light)' : budgetUsedPct >= 80 ? 'var(--amber-light)' : 'var(--green-light)'
            }}>
              {budgetUsedPct}%
            </div>
          </div>
          <div className="budget-bar">
            <div
              className={`budget-bar-fill ${budgetBarClass}`}
              style={{ width: `${Math.min(budgetUsedPct, 100)}%` }}
              role="progressbar"
              aria-valuenow={budgetUsedPct}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Monthly Trend Area Chart */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Income vs Expense Trend</div>
              <div className="chart-subtitle">Monthly comparison</div>
            </div>
          </div>
          {monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-muted)' }} />
                <Area type="monotone" dataKey="income"  name="Income"  stroke="#10b981" strokeWidth={2} fill="url(#gradIncome)"  />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={2} fill="url(#gradExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="table-empty">
              <span className="material-symbols-outlined text-[40px] text-muted mb-sm">trending_up</span>
              <p>Add transactions to see your trend</p>
            </div>
          )}
        </div>

        {/* Category Pie */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Spending by Category</div>
              <div className="chart-subtitle">All time breakdown</div>
            </div>
          </div>
          {categoryBreakdown.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {categoryBreakdown.map((entry, i) => (
                      <Cell key={entry.category} fill={getCategoryColor(i)} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="category-list" style={{ marginTop: 8 }}>
                {categoryBreakdown.slice(0, 5).map((item, i) => (
                  <div key={item.category} className="category-item">
                    <div className="cat-row">
                      <span className="cat-name" style={{ '--cat-color': getCategoryColor(i), display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: getCategoryColor(i) }}>
                          {getCategoryIcon(item.category)}
                        </span>
                        {item.category}
                      </span>
                      <span className="cat-amount">{formatCurrency(item.amount)}</span>
                    </div>
                    <div className="budget-bar" style={{ height: 4 }}>
                      <div
                        className="budget-bar-fill budget-bar-safe"
                        style={{ width: `${pct(item.amount, totalExpense)}%`, background: getCategoryColor(i) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="table-empty">
              <span className="material-symbols-outlined text-[40px] text-muted mb-sm">pie_chart</span>
              <p>No expense data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card table-card">
        <div className="table-header">
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Recent Transactions</div>
            <div className="text-sm text-muted">Last 5 transactions</div>
          </div>
        </div>
        {recentTransactions?.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.map((tx) => (
                <tr key={tx._id}>
                  <td data-label="Transaction">
                    <div className="transaction-info">
                      <div
                        className="transaction-icon"
                        style={{ 
                          background: tx.type === 'income' ? 'var(--green-glow)' : 'var(--red-glow)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '18px', color: tx.type === 'income' ? 'var(--accent-light)' : 'var(--red-light)' }}>
                          {getCategoryIcon(tx.category)}
                        </span>
                      </div>
                      <div>
                        <div className="tx-title">{tx.title}</div>
                        <div className="tx-desc">{tx.paymentMethod?.replace('_', ' ')}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Category">
                    <span className={`badge badge-${tx.type}`}>{tx.category}</span>
                  </td>
                  <td data-label="Date" className="text-muted text-sm">{formatDate(tx.transactionDate)}</td>
                  <td data-label="Amount">
                    <span className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="table-empty">
            <span className="material-symbols-outlined text-[40px] text-muted mb-sm">credit_card</span>
            <p>No transactions yet. Add your first one!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
