import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Billing from './pages/Billing';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

export default function App(){
  const token=useSelector(s=>s.auth.token);
  return <Routes>
    <Route path="/login" element={token?<Navigate to="/" replace/>:<Login/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<Layout/>}>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/patients" element={<Patients/>}/>
      <Route path="/billing" element={<Billing/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to={token?'/':'/login'} replace/>}/>
  </Routes>;
}
