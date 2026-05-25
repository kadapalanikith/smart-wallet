import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionAPI } from '../../api/services.js';

export const fetchTransactions = createAsyncThunk('transactions/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await transactionAPI.getAll(params);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch transactions');
  }
});

export const createTransaction = createAsyncThunk('transactions/create', async (txData, { rejectWithValue }) => {
  try {
    const { data } = await transactionAPI.create(txData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create transaction');
  }
});

export const updateTransaction = createAsyncThunk('transactions/update', async ({ id, ...txData }, { rejectWithValue }) => {
  try {
    const { data } = await transactionAPI.update(id, txData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update transaction');
  }
});

export const deleteTransaction = createAsyncThunk('transactions/delete', async (id, { rejectWithValue }) => {
  try {
    await transactionAPI.remove(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete transaction');
  }
});

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    list:       [],
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    loading:    false,
    error:      null
  },
  reducers: {
    clearError(state) { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading    = false;
        state.list       = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTransactions.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createTransaction.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.pagination.total += 1;
      })
      .addCase(createTransaction.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(updateTransaction.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.list.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateTransaction.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(deleteTransaction.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.list    = state.list.filter((t) => t._id !== action.payload);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      .addCase(deleteTransaction.rejected,  (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { clearError } = transactionSlice.actions;
export default transactionSlice.reducer;
