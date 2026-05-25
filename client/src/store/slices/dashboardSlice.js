import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dashboardAPI } from '../../api/services.js';

export const fetchDashboard = createAsyncThunk('dashboard/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await dashboardAPI.getSummary();
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch dashboard');
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    totalIncome:       0,
    totalExpense:      0,
    savings:           0,
    budgetRemaining:   0,
    monthlyTrend:      [],
    categoryBreakdown: [],
    recentTransactions:[],
    loading:           false,
    error:             null,
    lastFetched:       null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        return { ...state, ...action.payload, loading: false, error: null, lastFetched: Date.now() };
      })
      .addCase(fetchDashboard.rejected,  (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export default dashboardSlice.reducer;
