import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../api/services.js';

// ── Persist helpers ───────────────────────────────────────
const getStoredAuth = () => {
  try {
    const token = localStorage.getItem('ft_token');
    const user  = JSON.parse(localStorage.getItem('ft_user') || 'null');
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
};

const { token: storedToken, user: storedUser } = getStoredAuth();

// ── Thunks ───────────────────────────────────────────────
export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('ft_token', data.token);
    localStorage.setItem('ft_user',  JSON.stringify(data.user));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const signupUser = createAsyncThunk('auth/signup', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.signup(userData);
    localStorage.setItem('ft_token', data.token);
    localStorage.setItem('ft_user',  JSON.stringify(data.user));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Signup failed');
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.getMe();
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch user');
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (profileData, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.updateProfile(profileData);
    const user = data.user || data.data;
    localStorage.setItem('ft_user', JSON.stringify(user));
    return user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

// ── Slice ────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:    storedUser,
    token:   storedToken,
    loading: false,
    error:   null,
    isAuthenticated: !!storedToken
  },
  reducers: {
    logout(state) {
      state.user            = null;
      state.token           = null;
      state.isAuthenticated = false;
      state.error           = null;
      localStorage.removeItem('ft_token');
      localStorage.removeItem('ft_user');
    },
    clearError(state) { state.error = null; }
  },
  extraReducers: (builder) => {
    const pending   = (state)        => { state.loading = true;  state.error = null; };
    const rejected  = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(loginUser.pending,   pending)
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading         = false;
        state.user            = action.payload.user;
        state.token           = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected,  rejected)

      .addCase(signupUser.pending,   pending)
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading         = false;
        state.user            = action.payload.user;
        state.token           = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(signupUser.rejected,  rejected)

      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        localStorage.setItem('ft_user', JSON.stringify(action.payload.user));
      })

      .addCase(updateProfile.pending,   pending)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
      })
      .addCase(updateProfile.rejected,  rejected);
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
