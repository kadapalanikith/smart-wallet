import api from './axios.js';

export const authAPI = {
  login:          (data) => api.post('/auth/login', data),
  signup:         (data) => api.post('/auth/signup', data),
  getMe:          ()     => api.get('/auth/me'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  getStats:       ()     => api.get('/auth/stats')
};

export const transactionAPI = {
  getAll:  (params) => api.get('/transactions', { params }),
  create:  (data)   => api.post('/transactions', data),
  update:  (id, data) => api.put(`/transactions/${id}`, data),
  remove:  (id)     => api.delete(`/transactions/${id}`)
};

export const budgetAPI = {
  get:    ()     => api.get('/budget'),
  set:    (data) => api.post('/budget', data),
  update: (data) => api.put('/budget', data)
};

export const dashboardAPI = {
  getSummary: () => api.get('/dashboard')
};

export const aiAPI = {
  getInsights: () => api.get('/ai/insights'),
  predict:     () => api.get('/ai/predict')
};

export const reportAPI = {
  monthly: (params) => api.get('/reports/monthly', { params })
};
