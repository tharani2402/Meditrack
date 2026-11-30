import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPatients, savePatient, deletePatient } from '../redux/slices/patientSlice';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';

const blank={name:'',age:'',gender:'Male',phone:'',email:'',address:''};
export default function Patients(){
  const dispatch=useDispatch(); const {list,loading,error,saving}=useSelector(s=>s.patients);
  const [form,setForm]=useState(blank),[editing,setEditing]=useState(null),[show,setShow]=useState(false),[search,setSearch]=useState(''),[gender,setGender]=useState('');
  useEffect(()=>{const t=setTimeout(()=>dispatch(fetchPatients({search,gender})),250);return()=>clearTimeout(t)},[dispatch,search,gender]);
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();const r=await dispatch(savePatient({id:editing,form:{...form,age:Number(form.age)}}));if(r.meta.requestStatus==='fulfilled'){setShow(false);setEditing(null);setForm(blank);dispatch(fetchPatients({search,gender}));}};
  const edit=p=>{setEditing(p.id);setForm({name:p.name,age:p.age,gender:p.gender,phone:p.phone,email:p.email||'',address:p.address||''});setShow(true)};
  const remove=async id=>{if(window.confirm('Delete this patient record?')){const r=await dispatch(deletePatient(id));if(r.meta.requestStatus==='fulfilled')dispatch(fetchPatients({search,gender}));}};
  return <><div className="page-heading"><div><span className="eyebrow">RECORDS</span><h1>Patients</h1><p>Manage patient information and records.</p></div><button className="primary" onClick={()=>{setEditing(null);setForm(blank);setShow(true)}}><Plus size={17}/> Add patient</button></div>
    <div className="toolbar"><div className="search-box"><Search size={18}/><input placeholder="Search by patient name..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={gender} onChange={e=>setGender(e.target.value)}><option value="">All genders</option><option>Male</option><option>Female</option><option>Other</option></select></div>
    {error&&<div className="alert error-alert">{Array.isArray(error)?error.join(', '):error}</div>}
    <section className="panel table-panel"><div className="panel-head"><div><h3>Patient directory</h3><p>{list.length} records found</p></div></div>
      {loading?<div className="empty-state">Loading patient records...</div>:<div className="table-scroll"><table><thead><tr><th>Patient</th><th>Patient ID</th><th>Age / Gender</th><th>Phone</th><th>Email</th><th>Added</th><th>Actions</th></tr></thead><tbody>
        {list.map(p=><tr key={p.id}><td><b>{p.name}</b></td><td>PT-{String(p.id).padStart(4,'0')}</td><td>{p.age} / {p.gender}</td><td>{p.phone}</td><td>{p.email||'—'}</td><td>{new Date(p.createdAt).toLocaleDateString()}</td><td><div className="action-row"><button className="icon-btn" title="Edit" onClick={()=>edit(p)}><Pencil size={16}/></button><button className="icon-btn danger-icon" title="Delete" onClick={()=>remove(p.id)}><Trash2 size={16}/></button></div></td></tr>)}
        {!list.length&&<tr><td colSpan="7" className="empty-cell">No matching patients. Add a patient to begin.</td></tr>}
      </tbody></table></div>}
    </section>
    {show&&<div className="modal-backdrop"><form className="modal-card" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">{editing?'UPDATE RECORD':'NEW RECORD'}</span><h2>{editing?'Edit patient':'Add patient'}</h2></div><button type="button" className="icon-btn" onClick={()=>setShow(false)}><X/></button></div>
      <div className="form-grid"><label>Patient name *<input name="name" required minLength="2" value={form.name} onChange={change}/></label><label>Age *<input name="age" type="number" min="1" max="120" required value={form.age} onChange={change}/></label><label>Gender *<select name="gender" value={form.gender} onChange={change}><option>Male</option><option>Female</option><option>Other</option></select></label><label>Phone *<input name="phone" required pattern="[0-9]{10}" title="Enter 10 digit phone number" value={form.phone} onChange={change}/></label><label>Email<input name="email" type="email" value={form.email} onChange={change}/></label><label className="span-two">Address<textarea name="address" rows="2" value={form.address} onChange={change}/></label></div>
      <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setShow(false)}>Cancel</button><button className="primary" disabled={saving}>{saving?'Saving...':editing?'Save changes':'Create patient'}</button></div>
    </form></div>}
  </>;
}
