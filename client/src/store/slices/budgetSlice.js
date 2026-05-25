import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { budgetAPI } from '../../api/services.js';

export const fetchBudget = createAsyncThunk('budget/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await budgetAPI.get();
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch budget');
  }
});

export const saveBudget = createAsyncThunk('budget/save', async (budgetData, { rejectWithValue }) => {
  try {
    const { data } = await budgetAPI.set(budgetData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to save budget');
  }
});

const budgetSlice = createSlice({
  name: 'budget',
  initialState: {
    monthlyBudget:  0,
    categoryBudgets:[],
    loading:        false,
    error:          null
  },
  reducers: {
    clearError(state) { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudget.pending,   (state) => { state.loading = true; })
      .addCase(fetchBudget.fulfilled, (state, action) => {
        state.loading        = false;
        state.monthlyBudget  = action.payload.monthlyBudget  ?? 0;
        state.categoryBudgets = action.payload.categoryBudgets ?? [];
      })
      .addCase(fetchBudget.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(saveBudget.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(saveBudget.fulfilled, (state, action) => {
        state.loading        = false;
        state.monthlyBudget  = action.payload.monthlyBudget;
        state.categoryBudgets = action.payload.categoryBudgets ?? [];
      })
      .addCase(saveBudget.rejected,  (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { clearError } = budgetSlice.actions;
export default budgetSlice.reducer;
