import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('medicare_token', data.accessToken);
    return data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Login failed'); }
});

export const register = createAsyncThunk('auth/register', async (details, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', details);
    localStorage.setItem('medicare_token', data.accessToken);
    return data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Registration failed'); }
});

const token = localStorage.getItem('medicare_token');
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token, loading: false, error: null },
  reducers: {
    logout(state) { state.user = null; state.token = null; localStorage.removeItem('medicare_token'); },
    clearAuthError(state) { state.error = null; },
  },
  extraReducers: builder => {
    [login, register].forEach(thunk => {
      builder.addCase(thunk.pending, state => { state.loading = true; state.error = null; })
        .addCase(thunk.fulfilled, (state, action) => { state.loading = false; state.user = action.payload.user; state.token = action.payload.accessToken; })
        .addCase(thunk.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
    });
  },
});
export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
