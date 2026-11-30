import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { Activity, LayoutDashboard, Users, Receipt, LogOut, Bell, ChevronDown } from 'lucide-react';

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(s => s.auth.user);
  const signOut = () => { dispatch(logout()); navigate('/login'); };
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Activity size={21}/></span><span>medinova<small>CARE OPERATIONS</small></span></div>
      <div className="side-caption">WORKSPACE</div>
      <div className="nav-links">
        <NavLink to="/"><LayoutDashboard size={18}/> Overview</NavLink>
        <NavLink to="/patients"><Users size={18}/> Patient directory</NavLink>
        <NavLink to="/billing"><Receipt size={18}/> Billing & payments</NavLink>
      </div>
      <div className="sidebar-note"><span className="note-icon"><Activity size={16}/></span><b>Care, connected.</b><small>Your clinic workspace in one place.</small></div>
      <div className="side-bottom">
        <div className="user-mini"><div className="avatar">{user?.name?.[0] || 'U'}</div><div><b>{user?.name || 'Staff user'}</b><small>{user?.email || 'Signed in'}</small></div></div>
        <button className="logout-btn" onClick={signOut}><LogOut size={17}/> Sign out</button>
      </div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="top-kicker">MEDINOVA / WORKSPACE</span><b>Clinical operations</b></div><div className="top-actions"><span className="status-dot">● All systems operational</span><span className="top-divider"/><button className="top-icon" aria-label="Notifications"><Bell size={17}/></button><div className="top-user"><span className="avatar">{user?.name?.[0] || 'U'}</span><ChevronDown size={14}/></div></div></header><div className="page-content"><Outlet/></div></main>
  </div>;
}
