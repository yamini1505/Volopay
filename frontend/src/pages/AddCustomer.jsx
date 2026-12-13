import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import { customerApi, apiError } from '../services/api';

const blank = { name:'', email:'', phone:'', company:'', interest:'', status:'New', nextFollowUp:'', notes:'' };

export default function AddCustomer({ onMenu }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true); setNotice('');
    try {
      await customerApi.create(form);
      setNotice('Customer saved successfully.');
      setTimeout(()=>navigate('/customers'), 500);
    } catch (err) { setNotice(apiError(err)); } finally { setSaving(false); }
  }
  return (
    <><Navbar title="Add customer" onMenu={onMenu} /><main className="content">
      <button className="back-button" onClick={()=>navigate(-1)}><ArrowLeft size={17}/>Back</button>
      <div className="page-heading"><div><p className="eyebrow">New relationship</p><h2>Add customer</h2></div></div>
      {notice && <div className={`alert ${notice.includes('successfully')?'success':'error'}`}>{notice}</div>}
      <form className="panel customer-form" onSubmit={submit}>
        <div className="form-section"><h3>Customer information</h3><p>Enter the primary contact and relationship details.</p></div>
        <div className="form-grid">
          <label>Full name *<input name="name" value={form.name} onChange={update} placeholder="Rahul Kumar" />{errors.name && <small className="field-error">{errors.name}</small>}</label>
          <label>Email *<input name="email" type="email" value={form.email} onChange={update} placeholder="rahul@company.com" />{errors.email && <small className="field-error">{errors.email}</small>}</label>
          <label>Phone number<input name="phone" value={form.phone} onChange={update} placeholder="+91 98765 43210" /></label>
          <label>Company<input name="company" value={form.company} onChange={update} placeholder="Company name" /></label>
          <label>Interest<input name="interest" value={form.interest} onChange={update} placeholder="Website development" /></label>
          <label>Status<select name="status" value={form.status} onChange={update}><option>New</option><option>Contacted</option><option>Converted</option><option>Lost</option></select></label>
          <label>Next follow-up date<input name="nextFollowUp" type="date" value={form.nextFollowUp} onChange={update} /></label>
          <label className="full">Notes<textarea name="notes" rows="5" value={form.notes} onChange={update} placeholder="Context, requirements, or follow-up notes..." /></label>
        </div>
        <div className="modal-footer"><button type="button" className="button secondary" onClick={()=>navigate('/customers')}>Cancel</button><button className="button primary" disabled={saving}>{saving?'Saving...':'Save customer'}</button></div>
      </form>
    </main></>
  );
}
