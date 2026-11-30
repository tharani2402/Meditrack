import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchSummary } from '../redux/slices/billingSlice';
import { Users, Receipt, Wallet, Clock, ArrowUpRight, Plus, ArrowRight, Activity } from 'lucide-react';

const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(n||0));
export default function Dashboard(){
  const dispatch=useDispatch(); const {summary}=useSelector(s=>s.billing); const user=useSelector(s=>s.auth.user);
  useEffect(()=>{dispatch(fetchSummary())},[dispatch]);
  const cards=[
    {label:'Registered patients',value:summary?.totalPatients??'—',icon:Users,tone:'violet',hint:'Patient records'},
    {label:'Invoices generated',value:summary?.totalBills??'—',icon:Receipt,tone:'blue',hint:'Billing activity'},
    {label:'Payments received',value:money(summary?.totalPaid),icon:Wallet,tone:'mint',hint:'Collected amount'},
    {label:'Outstanding balance',value:money(summary?.totalPending),icon:Clock,tone:'amber',hint:'Awaiting payment'}
  ];
  return <div className="dashboard-page">
    <section className="welcome-banner"><div className="welcome-copy"><span className="welcome-label"><Activity size={14}/> CLINIC SNAPSHOT</span><h1>Good to see you{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1><p>Your clinic overview, patient activity and billing at a glance.</p><Link to="/patients" className="welcome-cta"><Plus size={16}/> Register a patient</Link></div><div className="welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-cross">+</div><div className="art-circle"><Activity size={45}/></div><span className="art-tag">CARE IN MOTION</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">AT A GLANCE</span><h2>Clinic performance</h2></div><span className="live-label"><i/> LIVE SUMMARY</span></div>
    <div className="stats-grid">{cards.map((c,i)=><div className={`stat-card redesigned-stat stat-${c.tone}`} key={c.label}><div className="stat-top"><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><span className="stat-index">0{i+1}</span></div><span>{c.label}</span><strong>{c.value}</strong><small>{c.hint}</small></div>)}</div>
    <div className="dashboard-lower"><section className="panel activity-panel"><div className="panel-head"><div><span className="eyebrow">LATEST ACTIVITY</span><h3>Recently added patients</h3><p>Your newest patient records</p></div><Link to="/patients" className="subtle-link">All patients <ArrowUpRight size={15}/></Link></div>
      {summary?.recentPatients?.length?<div className="recent-list">{summary.recentPatients.map((p,i)=><div className="recent-row redesigned-row" key={p.id}><div className={`avatar patient-avatar avatar-${i%4}`}>{p.name?.[0]}</div><div className="recent-name"><b>{p.name}</b><small>{p.gender} · {p.age} years</small></div><span className="record-date">{new Date(p.createdAt).toLocaleDateString()}</span><ArrowRight className="row-arrow" size={16}/></div>)}</div>:<div className="empty-state">No patients yet. Add your first patient to get started.</div>}
    </section><section className="panel shortcuts-panel"><span className="eyebrow">SHORTCUTS</span><h3>What would you like to do?</h3><p>Jump straight into a common task.</p><Link to="/patients" className="shortcut-card"><span className="shortcut-icon purple-shortcut"><Users size={19}/></span><span><b>Patient directory</b><small>View and update records</small></span><ArrowUpRight size={17}/></Link><Link to="/billing" className="shortcut-card"><span className="shortcut-icon green-shortcut"><Receipt size={19}/></span><span><b>Create an invoice</b><small>Manage bills and payments</small></span><ArrowUpRight size={17}/></Link><div className="shortcut-foot"><Activity size={15}/> Keep your clinic moving smoothly</div></section></div>
  </div>;
}
