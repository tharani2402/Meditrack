import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchPatients = createAsyncThunk('patients/fetch', async (filters = {}, { rejectWithValue }) => {
  try { return (await api.get('/patients', { params: filters })).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not load patients'); }
});
export const savePatient = createAsyncThunk('patients/save', async ({ id, form }, { rejectWithValue }) => {
  try { return id ? (await api.put(`/patients/${id}`, form)).data : (await api.post('/patients', form)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not save patient'); }
});
export const deletePatient = createAsyncThunk('patients/delete', async (id, { rejectWithValue }) => {
  try { await api.delete(`/patients/${id}`); return id; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not delete patient'); }
});
const slice = createSlice({
  name: 'patients',
  initialState: { list: [], loading: false, saving: false, error: null },
  reducers: { clearPatientError(s) { s.error = null; } },
  extraReducers: b => {
    b.addCase(fetchPatients.pending, s => { s.loading = true; s.error = null; })
      .addCase(fetchPatients.fulfilled, (s,a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchPatients.rejected, (s,a) => { s.loading = false; s.error = a.payload; })
      .addCase(savePatient.pending, s => { s.saving = true; s.error = null; })
      .addCase(savePatient.fulfilled, (s,a) => { s.saving = false; const i=s.list.findIndex(p=>p.id===a.payload.id); if(i>=0)s.list[i]=a.payload; else s.list.unshift(a.payload); })
      .addCase(savePatient.rejected, (s,a) => { s.saving = false; s.error = a.payload; })
      .addCase(deletePatient.fulfilled, (s,a) => { s.list=s.list.filter(p=>p.id!==a.payload); })
      .addCase(deletePatient.rejected, (s,a) => { s.error=a.payload; });
  },
});
export const { clearPatientError } = slice.actions;
export default slice.reducer;
