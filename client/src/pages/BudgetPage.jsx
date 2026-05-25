import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBudget, saveBudget } from '../store/slices/budgetSlice.js';
import { useToastContext } from '../components/ui/ToastContext.jsx';
import { Spinner, LoadingOverlay } from '../components/ui/Loaders.jsx';
import { formatCurrency, EXPENSE_CATEGORIES, pct } from '../utils/helpers.js';
import { fetchDashboard } from '../store/slices/dashboardSlice.js';

const BudgetPage = () => {
  const dispatch = useDispatch();
  const toast    = useToastContext();
  const { monthlyBudget, categoryBudgets, loading } = useSelector((s) => s.budget);
  const { totalExpense, categoryBreakdown }          = useSelector((s) => s.dashboard);

  const [monthly, setMonthly] = useState('');
  const [cats, setCats]       = useState([]);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    dispatch(fetchBudget());
    dispatch(fetchDashboard());
  }, [dispatch]);

  /* Sync form when store updates */
  useEffect(() => {
    setMonthly(monthlyBudget > 0 ? String(monthlyBudget) : '');
    setCats(categoryBudgets.length
      ? categoryBudgets
      : EXPENSE_CATEGORIES.slice(0, 6).map((c) => ({ category: c.toLowerCase(), limit: '' }))
    );
  }, [monthlyBudget, categoryBudgets]);

  const updateCatLimit = (index, value) => {
    setCats((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], limit: value };
      return next;
    });
  };

  const addCategory = () => {
    setCats((prev) => [...prev, { category: '', limit: '' }]);
  };

  const removeCategory = (index) => {
    setCats((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!monthly || Number(monthly) < 0) {
      toast.error('Please enter a valid monthly budget');
      return;
    }
    setSaving(true);
    const result = await dispatch(saveBudget({
      monthlyBudget: Number(monthly),
      categoryBudgets: cats
        .filter((c) => c.category && c.limit !== '' && Number(c.limit) >= 0)
        .map((c) => ({ category: c.category, limit: Number(c.limit) }))
    }));
    setSaving(false);
    if (saveBudget.fulfilled.match(result)) {
      toast.success('Budget saved successfully ✅');
      dispatch(fetchDashboard());
    } else {
      toast.error(result.payload || 'Failed to save budget');
    }
  };

  if (loading && !monthlyBudget) return <LoadingOverlay text="Loading budget…" />;

  const budgetUsedPct  = pct(totalExpense, Number(monthly) || monthlyBudget);
  const budgetBarClass = budgetUsedPct >= 100 ? 'budget-bar-over' : budgetUsedPct >= 80 ? 'budget-bar-warn' : 'budget-bar-safe';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Budget Planner</h1>
        <p className="page-subtitle">Set spending limits and track where your money goes</p>
      </div>

      {/* Overview card */}
      {monthlyBudget > 0 && (
        <div className="card card-body mb-lg">
          <div className="flex-between mb-md">
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Monthly Budget Status</div>
              <div className="text-sm text-muted">{formatCurrency(totalExpense)} spent of {formatCurrency(monthlyBudget)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontSize: '1.5rem', fontWeight: 700,
                color: budgetUsedPct >= 100 ? 'var(--red-light)' : budgetUsedPct >= 80 ? 'var(--amber-light)' : 'var(--green-light)'
              }}>
                {budgetUsedPct}%
              </div>
              <div className="text-sm text-muted">used</div>
            </div>
          </div>
          <div className="budget-bar">
            <div className={`budget-bar-fill ${budgetBarClass}`} style={{ width: `${Math.min(budgetUsedPct, 100)}%` }} />
          </div>
          <div className="flex-between mt-sm">
            <span className="text-xs text-muted">₹0</span>
            <span className="text-xs text-muted">{formatCurrency(monthlyBudget)}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="grid-2">
          {/* Monthly Budget */}
          <div className="card card-body">
            <h2 className="chart-title mb-md">Monthly Budget</h2>
            <div className="form-group">
              <label className="form-label">Total monthly spending limit (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 50000"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                min="0"
                step="500"
                required
                id="monthly-budget-input"
              />
            </div>
            <div className="mt-md" style={{ padding: '12px 16px', background: 'rgba(124,58,237,0.08)', borderRadius: 'var(--r-md)', border: '1px solid rgba(124,58,237,0.15)' }}>
              <div className="text-sm" style={{ color: 'var(--accent-light)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>lightbulb</span> Tip
              </div>
              <div className="text-sm text-muted mt-sm">A good rule of thumb is the 50/30/20 rule: 50% needs, 30% wants, 20% savings.</div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="card card-body" style={{ maxHeight: 500, overflowY: 'auto' }}>
            <div className="flex-between mb-md">
              <h2 className="chart-title">Category Limits</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addCategory}
              >+ Add</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cats.map((cat, i) => {
                const spent = categoryBreakdown.find((b) => b.category === cat.category)?.amount || 0;
                const usedPct = pct(spent, Number(cat.limit) || 0);
                const catBarClass = usedPct >= 100 ? 'budget-bar-over' : usedPct >= 80 ? 'budget-bar-warn' : 'budget-bar-safe';

                return (
                  <div key={i} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <select
                        className="form-select"
                        style={{ flex: 1 }}
                        value={cat.category}
                        onChange={(e) => {
                          const n = [...cats];
                          n[i] = { ...n[i], category: e.target.value };
                          setCats(n);
                        }}
                      >
                        <option value="">Select category</option>
                        {EXPENSE_CATEGORIES.map((c) => (
                          <option key={c} value={c.toLowerCase()}>{c}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        className="form-input"
                        style={{ width: 110 }}
                        placeholder="Limit ₹"
                        value={cat.limit}
                        onChange={(e) => updateCatLimit(i, e.target.value)}
                        min="0"
                      />
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => removeCategory(i)}
                        aria-label="Remove category"
                        style={{ color: 'var(--red-light)' }}
                      >✕</button>
                    </div>
                    {cat.limit && Number(cat.limit) > 0 && (
                      <div>
                        <div className="flex-between" style={{ marginBottom: 4 }}>
                          <span className="text-xs text-muted">{formatCurrency(spent)} spent</span>
                          <span className="text-xs" style={{ color: usedPct >= 100 ? 'var(--red-light)' : 'var(--text-muted)' }}>
                            {formatCurrency(Number(cat.limit))} limit
                          </span>
                        </div>
                        <div className="budget-bar" style={{ height: 4 }}>
                          <div className={`budget-bar-fill ${catBarClass}`} style={{ width: `${Math.min(usedPct, 100)}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={saving}
            id="save-budget-btn"
          >
            {saving ? <><Spinner /> Saving…</> : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>save</span>
                Save Budget
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BudgetPage;
