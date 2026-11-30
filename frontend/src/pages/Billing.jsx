import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBills, createBill, removeBill, createOrder, verifyPayment, fetchPaymentHistory } from '../redux/slices/billingSlice';
import { fetchPatients } from '../redux/slices/patientSlice';
import { Plus, CreditCard, Trash2, X, History } from 'lucide-react';
import api from '../services/api';

const fmt=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(Number(n||0));
const empty={patientId:'',description:'Consultation fee',amount:'',tax:'0'};
export default function Billing(){
  const dispatch=useDispatch();const {bills,loading,error,paymentLoading,history}=useSelector(s=>s.billing);const {list:patients}=useSelector(s=>s.patients);
  const [show,setShow]=useState(false),[form,setForm]=useState(empty);
  useEffect(()=>{dispatch(fetchBills());dispatch(fetchPatients());dispatch(fetchPaymentHistory())},[dispatch]);
  const submit=async e=>{e.preventDefault();const r=await dispatch(createBill({...form,patientId:Number(form.patientId),amount:Number(form.amount),tax:Number(form.tax||0)}));if(r.meta.requestStatus==='fulfilled'){setShow(false);setForm(empty);dispatch(fetchBills())}};
  const pay=async bill=>{
    try{
      const result=await dispatch(createOrder(bill.id));
      if(result.meta.requestStatus!=='fulfilled')return alert(result.payload);
      const order=result.payload;
      if(!window.Razorpay)return alert('Razorpay checkout script did not load. Check internet connection.');
      const checkout=new window.Razorpay({
        key:order.keyId,amount:order.amount,currency:order.currency,name:'MediCare Clinic',
        description:`Payment for bill #${bill.id}`,order_id:order.orderId,
        handler:async response=>{
          const verified=await dispatch(verifyPayment(response));
          if(verified.meta.requestStatus==='fulfilled'){alert('Payment verified successfully');dispatch(fetchBills());dispatch(fetchPaymentHistory())}
          else alert(verified.payload||'Payment verification failed');
        },
        modal:{ondismiss:()=>console.log('Checkout closed')},
        theme:{color:'#247b75'}
      });
      checkout.on('payment.failed',()=>alert('Payment failed. You can retry from the bill.'));
      checkout.open();
    }catch(e){alert('Unable to start payment');}
  };
  const del=async id=>{if(confirm('Delete this bill?')){const r=await dispatch(removeBill(id));if(r.meta.requestStatus==='fulfilled')dispatch(fetchBills());else alert(r.payload)}};
  return <><div className="page-heading"><div><span className="eyebrow">FINANCE</span><h1>Billing</h1><p>Create patient bills and track payments.</p></div><button className="primary" onClick={()=>setShow(true)}><Plus size={17}/> Create bill</button></div>
    {error&&<div className="alert error-alert">{error}</div>}
    <section className="panel table-panel"><div className="panel-head"><div><h3>Patient bills</h3><p>Invoices and payment status</p></div></div>
      {loading?<div className="empty-state">Loading bills...</div>:<div className="table-scroll"><table><thead><tr><th>Bill ID</th><th>Patient</th><th>Description</th><th>Amount</th><th>Tax</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {bills.map(b=><tr key={b.id}><td>BL-{String(b.id).padStart(4,'0')}</td><td>{b.patient?.name}</td><td>{b.description}</td><td>{fmt(b.amount)}</td><td>{fmt(b.tax)}</td><td><b>{fmt(b.totalAmount)}</b></td><td><span className={`pill ${b.paymentStatus.toLowerCase()}`}>{b.paymentStatus}</span></td><td><div className="action-row">{b.paymentStatus==='Pending'&&<button className="pay-btn" disabled={paymentLoading} onClick={()=>pay(b)}><CreditCard size={14}/> Pay</button>}<button className="icon-btn danger-icon" onClick={()=>del(b.id)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}
      {!bills.length&&<tr><td colSpan="8" className="empty-cell">No bills created yet.</td></tr>}
      </tbody></table></div>}
    </section>
    <section className="panel table-panel history-panel"><div className="panel-head"><div><h3><History size={17}/> Payment history</h3><p>Payment orders and verification status</p></div></div>
      <div className="table-scroll"><table><thead><tr><th>Payment</th><th>Bill</th><th>Patient</th><th>Amount</th><th>Payment status</th><th>Date</th></tr></thead><tbody>{history.map(p=><tr key={p.id}><td>PAY-{p.id}</td><td>BL-{p.bill?.id}</td><td>{p.bill?.patient?.name||'—'}</td><td>{fmt(p.amount)}</td><td><span className={`pill ${p.paymentStatus.toLowerCase()}`}>{p.paymentStatus}</span></td><td>{new Date(p.createdAt).toLocaleDateString()}</td></tr>)}{!history.length&&<tr><td colSpan="6" className="empty-cell">No payment history yet.</td></tr>}</tbody></table></div>
    </section>
    {show&&<div className="modal-backdrop"><form className="modal-card" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">NEW INVOICE</span><h2>Create patient bill</h2></div><button type="button" className="icon-btn" onClick={()=>setShow(false)}><X/></button></div>
      <div className="form-grid"><label className="span-two">Patient *<select required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})}><option value="">Select patient</option>{patients.map(p=><option value={p.id} key={p.id}>{p.name} · PT-{p.id}</option>)}</select></label><label className="span-two">Service / description *<input required value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>Amount (₹) *<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Tax (₹)<input type="number" min="0" step="0.01" value={form.tax} onChange={e=>setForm({...form,tax:e.target.value})}/></label></div>
      <div className="bill-total">Total amount <b>{fmt(Number(form.amount||0)+Number(form.tax||0))}</b><small>Payment status will start as Pending.</small></div>
      <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setShow(false)}>Cancel</button><button className="primary">Create bill</button></div>
    </form></div>}
  </>;
}
