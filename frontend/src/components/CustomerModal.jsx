import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

const blank = { name: '', email: '', phone: '', company: '', interest: '', status: 'New', nextFollowUp: '', notes: '' };

export default function CustomerModal({ customer, open, onClose, onSave }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (customer) setForm({ ...customer, nextFollowUp: customer.nextFollowUp ? customer.nextFollowUp.slice(0, 10) : '' });
    else setForm(blank);
  }, [customer, open]);
  if (!open) return null;
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try { await onSave(form); onClose(); } finally { setSaving(false); }
  };
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal" onSubmit={submit}>
        <div className="modal-header"><div><p className="eyebrow">Customer details</p><h2>{customer ? 'Edit customer' : 'Add customer'}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={20} /></button></div>
        <div className="form-grid">
          <label>Full name *<input name="name" value={form.name} onChange={update} />{errors.name && <small className="field-error">{errors.name}</small>}</label>
          <label>Email *<input name="email" type="email" value={form.email} onChange={update} />{errors.email && <small className="field-error">{errors.email}</small>}</label>
          <label>Phone number<input name="phone" value={form.phone} onChange={update} /></label>
          <label>Company<input name="company" value={form.company} onChange={update} /></label>
          <label>Interest<input name="interest" value={form.interest} onChange={update} /></label>
          <label>Status<select name="status" value={form.status} onChange={update}><option>New</option><option>Contacted</option><option>Converted</option><option>Lost</option></select></label>
          <label>Next follow-up date<input name="nextFollowUp" type="date" value={form.nextFollowUp} onChange={update} /></label>
          <label className="full">Notes<textarea name="notes" rows="4" value={form.notes} onChange={update} /></label>
        </div>
        <div className="modal-footer"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary" disabled={saving}>{saving ? 'Saving...' : 'Save customer'}</button></div>
      </form>
    </div>
  );
}
