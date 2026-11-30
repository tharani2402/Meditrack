import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, register } from '../redux/slices/authSlice';
import { Activity, ShieldCheck } from 'lucide-react';

export default function Login() {
  const [mode,setMode]=useState('login');
  const [form,setForm]=useState({name:'',email:'',password:''});
  const dispatch=useDispatch(), navigate=useNavigate();
  const {loading,error}=useSelector(s=>s.auth);
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{
    e.preventDefault();
    const result=await dispatch(mode==='login'?login({email:form.email,password:form.password}):register(form));
    if(result.meta.requestStatus==='fulfilled') navigate('/');
  };
  return <div className="auth-page">
    <div className="auth-visual"><div className="auth-brand"><Activity size={30}/> MediCare</div><div><span className="eyebrow">CARE • CLARITY • CONNECTION</span><h1>Better care starts with better coordination.</h1><p>A simple workspace for patient records, billing and clinical administration.</p></div><div className="auth-foot"><ShieldCheck size={17}/> Secure staff access</div></div>
    <div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}>
      <span className="eyebrow">WELCOME</span><h2>{mode==='login'?'Sign in to MediCare':'Create staff account'}</h2><p className="muted">Use your staff credentials to continue.</p>
      {mode==='register'&&<label>Full name<input name="name" value={form.name} onChange={change} required minLength="2" placeholder="Your name"/></label>}
      <label>Email address<input name="email" type="email" value={form.email} onChange={change} required placeholder="name@example.com"/></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={change} required minLength="8" placeholder="At least 8 characters"/></label>
      {error&&<div className="alert error-alert">{Array.isArray(error)?error.join(', '):error}</div>}
      <button className="primary full" disabled={loading}>{loading?'Please wait...':mode==='login'?'Sign in':'Create account'}</button>
      <p className="switch-auth">{mode==='login'?'New to MediCare?':'Already registered?'} <button type="button" className="text-button" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button></p>
      <p className="tiny-note">Demo application only. Do not enter real patient information.</p>
    </form></div>
  </div>;
}
