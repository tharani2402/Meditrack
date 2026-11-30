import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import patients from './slices/patientSlice';
import billing from './slices/billingSlice';
export const store = configureStore({ reducer: { auth, patients, billing } });
