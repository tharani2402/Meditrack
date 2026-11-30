import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBills = createAsyncThunk('billing/fetch', async (_, { rejectWithValue }) => {
  try { return (await api.get('/bills')).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not load bills'); }
});
export const createBill = createAsyncThunk('billing/create', async (form, { rejectWithValue }) => {
  try { return (await api.post('/bills', form)).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not create bill'); }
});
export const removeBill = createAsyncThunk('billing/delete', async (id, { rejectWithValue }) => {
  try { await api.delete(`/bills/${id}`); return id; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not delete bill'); }
});
export const fetchSummary = createAsyncThunk('billing/summary', async (_, { rejectWithValue }) => {
  try { return (await api.get('/dashboard/summary')).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not load summary'); }
});
export const createOrder = createAsyncThunk('billing/order', async (billId, { rejectWithValue }) => {
  try { return (await api.post('/payments/order', { billId })).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not create payment order'); }
});
export const verifyPayment = createAsyncThunk('billing/verify', async (payload, { rejectWithValue }) => {
  try { return (await api.post('/payments/verify', payload)).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Payment verification failed'); }
});
export const fetchPaymentHistory = createAsyncThunk('billing/history', async (_, { rejectWithValue }) => {
  try { return (await api.get('/payments/history')).data; } catch(e) { return rejectWithValue(e.response?.data?.message || 'Could not load payment history'); }
});
const slice = createSlice({
  name: 'billing',
  initialState: { bills: [], summary: null, history: [], loading: false, paymentLoading: false, error: null },
  reducers: {},
  extraReducers: b => {
    b.addCase(fetchBills.pending, s=>{s.loading=true;s.error=null;}).addCase(fetchBills.fulfilled,(s,a)=>{s.loading=false;s.bills=a.payload;}).addCase(fetchBills.rejected,(s,a)=>{s.loading=false;s.error=a.payload;})
      .addCase(createBill.fulfilled,(s,a)=>{s.bills.unshift(a.payload);})
      .addCase(removeBill.fulfilled,(s,a)=>{s.bills=s.bills.filter(x=>x.id!==a.payload);})
      .addCase(fetchSummary.fulfilled,(s,a)=>{s.summary=a.payload;})
      .addCase(createOrder.pending,s=>{s.paymentLoading=true;s.error=null;}).addCase(createOrder.fulfilled,s=>{s.paymentLoading=false;}).addCase(createOrder.rejected,(s,a)=>{s.paymentLoading=false;s.error=a.payload;})
      .addCase(verifyPayment.pending,s=>{s.paymentLoading=true;}).addCase(verifyPayment.fulfilled,s=>{s.paymentLoading=false;}).addCase(verifyPayment.rejected,(s,a)=>{s.paymentLoading=false;s.error=a.payload;})
      .addCase(fetchPaymentHistory.fulfilled,(s,a)=>{s.history=a.payload;});
  },
});
export default slice.reducer;
