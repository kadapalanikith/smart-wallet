import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from '../store/slices/transactionSlice.js';
import Modal from '../components/ui/Modal.jsx';
import { LoadingOverlay, Spinner } from '../components/ui/Loaders.jsx';
import { useToastContext } from '../components/ui/ToastContext.jsx';
import {
  formatCurrency, formatDate, toInputDate,
  getCategoryIcon, EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_LABELS
} from '../utils/helpers.js';

/* ── Transaction Form ────────────────────────────────── */
const EMPTY_FORM = {
  type: 'expense', title: '', amount: '', category: '',
  paymentMethod: 'card', description: '', transactionDate: toInputDate(new Date())
};

const TransactionForm = ({ initial = EMPTY_FORM, onSubmit, loading }) => {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initial });

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Reset category if type changes
  const setType = (e) => {
    const t = e.target.value;
    setForm((prev) => ({ ...prev, type: t, category: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, amount: Number(form.amount) });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid form-grid-2" style={{ marginBottom: 16 }}>
        {/* Type */}
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-select" value={form.type} onChange={setType} required>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        {/* Date */}
        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            type="date"
            className="form-input"
            value={form.transactionDate}
            onChange={set('transactionDate')}
            required
          />
        </div>
      </div>

      {/* Title */}
      <div className="form-group" style={{ marginBottom: 16 }}>
        <label className="form-label">Title</label>
        <input
          type="text"
          className="form-input"
          placeholder="e.g. Monthly groceries"
          value={form.title}
          onChange={set('title')}
          required
          maxLength={100}
        />
      </div>

      <div className="form-grid form-grid-2" style={{ marginBottom: 16 }}>
        {/* Amount */}
        <div className="form-group">
          <label className="form-label">Amount (₹)</label>
          <input
            type="number"
            className="form-input"
            placeholder="0"
            value={form.amount}
            onChange={set('amount')}
            min="1"
            step="1"
            required
          />
        </div>
        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-select" value={form.category} onChange={set('category')} required>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c} value={c.toLowerCase()}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Payment Method */}
      <div className="form-group" style={{ marginBottom: 16 }}>
        <label className="form-label">Payment Method</label>
        <select className="form-select" value={form.paymentMethod} onChange={set('paymentMethod')}>
          {Object.entries(PAYMENT_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label">Note (optional)</label>
        <textarea
          className="form-textarea"
          placeholder="Any additional details…"
          value={form.description}
          onChange={set('description')}
          maxLength={300}
        />
      </div>

      <button
        type="submit"
        className={`btn btn-full btn-lg ${form.type === 'income' ? 'btn-success' : 'btn-primary'}`}
        disabled={loading}
      >
        {loading ? <><Spinner /> Saving…</> : `Save ${form.type === 'income' ? 'Income' : 'Expense'}`}
      </button>
    </form>
  );
};

/* ── Main Transactions Page ──────────────────────────── */
const TransactionsPage = () => {
  const dispatch = useDispatch();
  const toast    = useToastContext();
  const { list, pagination, loading } = useSelector((s) => s.transactions);

  const [filters, setFilters] = useState({ search: '', type: '', category: '', sort: 'latest', page: 1 });
  const [showAdd,    setShowAdd]    = useState(false);
  const [editTx,     setEditTx]     = useState(null);
  const [deleteTxId, setDeleteTxId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const loadTransactions = useCallback(() => {
    dispatch(fetchTransactions({
      page:     filters.page,
      limit:    10,
      search:   filters.search   || undefined,
      type:     filters.type     || undefined,
      category: filters.category || undefined,
      sort:     filters.sort
    }));
  }, [dispatch, filters]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  /* Debounce search */
  useEffect(() => {
    const t = setTimeout(() => {
      if (filters.page !== 1) setFilters((f) => ({ ...f, page: 1 }));
      else loadTransactions();
    }, 350);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const setFilter = (key) => (e) =>
    setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));

  /* ── CRUD handlers ─────────────────────────────────── */
  const handleCreate = async (formData) => {
    if (!formData.title || !formData.amount || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }
    setFormLoading(true);
    const result = await dispatch(createTransaction(formData));
    setFormLoading(false);
    if (createTransaction.fulfilled.match(result)) {
      toast.success('Transaction added ✅');
      setShowAdd(false);
      loadTransactions();
    } else {
      toast.error(result.payload || 'Failed to add transaction');
    }
  };

  const handleUpdate = async (formData) => {
    if (!editTx) return;
    setFormLoading(true);
    const result = await dispatch(updateTransaction({ id: editTx._id, ...formData }));
    setFormLoading(false);
    if (updateTransaction.fulfilled.match(result)) {
      toast.success('Transaction updated ✅');
      setEditTx(null);
      loadTransactions();
    } else {
      toast.error(result.payload || 'Failed to update');
    }
  };

  const handleDelete = async () => {
    if (!deleteTxId) return;
    const result = await dispatch(deleteTransaction(deleteTxId));
    setDeleteTxId(null);
    if (deleteTransaction.fulfilled.match(result)) {
      toast.success('Transaction deleted');
      loadTransactions();
    } else {
      toast.error('Failed to delete');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header flex-between">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">{pagination.total} total records</p>
        </div>
        <button
          className="btn btn-primary btn-md"
          onClick={() => setShowAdd(true)}
          id="add-transaction-btn"
        >
          + Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="card card-body mb-lg">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div className="search-wrapper" style={{ flex: '1 1 200px', minWidth: 180 }}>
            <span className="material-symbols-outlined search-icon" style={{ fontSize: '18px', color: 'var(--text-muted)' }}>search</span>
            <input
              type="search"
              className="form-input"
              placeholder="Search transactions…"
              value={filters.search}
              onChange={setFilter('search')}
              id="tx-search-input"
            />
          </div>
          {/* Type */}
          <select
            className="form-select"
            style={{ width: 140 }}
            value={filters.type}
            onChange={setFilter('type')}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          {/* Sort */}
          <select
            className="form-select"
            style={{ width: 160 }}
            value={filters.sort}
            onChange={setFilter('sort')}
          >
            <option value="latest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="amount_asc">Lowest amount</option>
          </select>
          {/* Reset */}
          {(filters.search || filters.type || filters.sort !== 'latest') && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setFilters({ search: '', type: '', category: '', sort: 'latest', page: 1 })}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card table-card">
        {loading ? (
          <LoadingOverlay text="Fetching transactions…" />
        ) : list.length === 0 ? (
          <div className="table-empty">
            <span className="material-symbols-outlined text-[48px] text-muted mb-sm">credit_card</span>
            <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No transactions found</p>
            <p>Try adding one or adjust your filters</p>
            <button className="btn btn-primary btn-md mt-md" onClick={() => setShowAdd(true)}>
              + Add Transaction
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Method</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((tx) => (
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
                        {tx.description && <div className="tx-desc">{tx.description}</div>}
                      </div>
                    </div>
                  </td>
                  <td data-label="Category">
                    <span className={`badge badge-${tx.type}`}>{tx.category}</span>
                  </td>
                  <td data-label="Method" className="text-sm text-muted">
                    {PAYMENT_LABELS[tx.paymentMethod] || tx.paymentMethod}
                  </td>
                  <td data-label="Date" className="text-sm text-muted">
                    {formatDate(tx.transactionDate)}
                  </td>
                  <td data-label="Amount">
                    <span className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => setEditTx(tx)}
                        title="Edit"
                        aria-label={`Edit ${tx.title}`}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
                      </button>
                      <button
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => setDeleteTxId(tx._id)}
                        title="Delete"
                        aria-label={`Delete ${tx.title}`}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {(filters.page - 1) * 10 + 1}–{Math.min(filters.page * 10, pagination.total)} of {pagination.total}
            </div>
            <div className="pagination-controls">
              <button
                className="page-btn"
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                aria-label="Previous page"
              >←</button>
              {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    className={`page-btn${filters.page === p ? ' active' : ''}`}
                    onClick={() => setFilters((f) => ({ ...f, page: p }))}
                  >{p}</button>
                );
              })}
              <button
                className="page-btn"
                disabled={filters.page >= pagination.pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                aria-label="Next page"
              >→</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Transaction"
      >
        <TransactionForm onSubmit={handleCreate} loading={formLoading} />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editTx}
        onClose={() => setEditTx(null)}
        title="Edit Transaction"
      >
        {editTx && (
          <TransactionForm
            initial={{
              ...editTx,
              transactionDate: toInputDate(editTx.transactionDate),
              amount: String(editTx.amount)
            }}
            onSubmit={handleUpdate}
            loading={formLoading}
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal
        isOpen={!!deleteTxId}
        onClose={() => setDeleteTxId(null)}
        title="Delete Transaction"
        footer={
          <>
            <button className="btn btn-secondary btn-md" onClick={() => setDeleteTxId(null)}>Cancel</button>
            <button className="btn btn-danger btn-md" onClick={handleDelete} id="confirm-delete-btn">
              Delete
            </button>
          </>
        }
      >
        <p>Are you sure you want to delete this transaction? This action cannot be undone.</p>
      </Modal>
    </div>
  );
};

export default TransactionsPage;
