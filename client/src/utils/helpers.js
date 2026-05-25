/**
 * Format a number as Indian Rupee currency
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style:    'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
};

/**
 * Format a date string to a readable form
 */
export const formatDate = (dateStr, opts = {}) => {
  const date = new Date(dateStr);
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('en-IN', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
    ...opts
  });
};

/**
 * Format a date to YYYY-MM-DD for inputs
 */
export const toInputDate = (dateStr) => {
  const d = new Date(dateStr);
  if (isNaN(d)) return '';
  return d.toISOString().split('T')[0];
};

/**
 * Return initials from a name
 */
export const getInitials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

/**
 * Clamp a number between min and max
 */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Calculate percentage
 */
export const pct = (part, total) => (total > 0 ? clamp(Math.round((part / total) * 100), 0, 100) : 0);

/**
 * Category colour palette (deterministic by index)
 */
export const CATEGORY_COLORS = [
  '#7c3aed', '#10b981', '#f59e0b', '#3b82f6',
  '#ef4444', '#8b5cf6', '#06b6d4', '#f97316',
  '#84cc16', '#ec4899', '#14b8a6', '#a855f7'
];

export const getCategoryColor = (index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length];

/**
 * Category Material Symbol icon map
 */
export const CATEGORY_ICONS = {
  food:          'restaurant',
  groceries:     'local_grocery_store',
  transport:     'directions_car',
  travel:        'flight',
  entertainment: 'theaters',
  utilities:     'bolt',
  health:        'medical_services',
  education:     'school',
  shopping:      'shopping_bag',
  rent:          'home',
  salary:        'payments',
  freelance:     'laptop_mac',
  investment:    'show_chart',
  other:         'category'
};

export const getCategoryIcon = (category = '') => {
  const key = category.toLowerCase().trim();
  return CATEGORY_ICONS[key] || 'category';
};

/**
 * Payment method labels
 */
export const PAYMENT_LABELS = {
  cash:          'Cash',
  card:          'Card',
  bank_transfer: 'Bank Transfer',
  upi:           'UPI',
  wallet:        'Wallet',
  other:         'Other'
};

/**
 * Expense categories
 */
export const EXPENSE_CATEGORIES = [
  'Food', 'Groceries', 'Transport', 'Travel', 'Entertainment',
  'Utilities', 'Health', 'Education', 'Shopping', 'Rent', 'Other'
];

/**
 * Income categories
 */
export const INCOME_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other'
];
