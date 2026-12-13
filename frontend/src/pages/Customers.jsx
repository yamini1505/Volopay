import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/Navbar';
import CustomerTable from '../components/CustomerTable';
import CustomerModal from '../components/CustomerModal';
import EmptyState from '../components/EmptyState';
import { customerApi, apiError } from '../services/api';

export default function Customers({ onMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);

  async function load() {
    setLoading(true); setError('');
    try {
      const response = await customerApi.list({ search, status, sort, limit: 500 });
      setCustomers(response.data.customers);
    } catch (err) { setError(apiError(err)); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [status, sort]);

  async function save(form) {
    try {
      if (editing) await customerApi.update(editing._id, form); else await customerApi.create(form);
      await load();
    } catch (err) { alert(apiError(err)); throw err; }
  }
  async function remove(customer) {
    if (!window.confirm(`Delete ${customer.name}? This action cannot be undone.`)) return;
    try { await customerApi.remove(customer._id); await load(); } catch (err) { alert(apiError(err)); }
  }
  useEffect(() => {
    if (loading || !location.state) return;
    const customer = customers.find((item) => item._id === location.state.viewId || item._id === location.state.deleteId);
    if (location.state.viewId) setViewing(customer || null);
    if (location.state.deleteId && customer) void remove(customer);
    navigate(location.pathname, { replace: true, state: null });
  }, [customers, loading, location.pathname, location.state, navigate]);

  return (
    <><Navbar title="Customers" onMenu={onMenu} /><main className="content">
      <div className="page-heading"><div><p className="eyebrow">Directory</p><h2>Customers</h2></div><button className="button primary" onClick={()=>navigate('/customers/new')}><Plus size={17} />Add customer</button></div>
      {error && <div className="alert error">{error}</div>}
      <section className="panel customer-panel">
        <div className="customer-toolbar">
          <form className="search-box" onSubmit={(event)=>{event.preventDefault();load()}}><Search size={17} /><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search customers..." /></form>
          <div className="filter-group"><SlidersHorizontal size={16} /><select value={status} onChange={(e)=>setStatus(e.target.value)}><option value="">All statuses</option><option>New</option><option>Contacted</option><option>Converted</option><option>Lost</option></select><select value={sort} onChange={(e)=>setSort(e.target.value)}><option value="-createdAt">Newest first</option><option value="name">Name A-Z</option><option value="-name">Name Z-A</option><option value="nextFollowUp">Next follow-up</option></select></div>
        </div>
        {loading ? <div className="loading">Loading customers...</div> : customers.length ? <CustomerTable customers={customers} onView={(c)=>setViewing(c)} onEdit={(c)=>{setEditing(c);setModalOpen(true)}} onDelete={remove} /> : <EmptyState title="No customers found" text="Add your first customer to start managing relationships." />}
      </section>
      <CustomerModal open={modalOpen} customer={editing} onClose={()=>{setModalOpen(false);setEditing(null)}} onSave={save} />
      {viewing && <div className="modal-backdrop" onClick={()=>setViewing(null)}><article className="modal detail-modal" onClick={(e)=>e.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">Customer details</p><h2>{viewing.name}</h2></div><button className="icon-button" onClick={()=>setViewing(null)}>×</button></div><dl className="detail-grid"><div><dt>Email</dt><dd>{viewing.email}</dd></div><div><dt>Phone</dt><dd>{viewing.phone || '-'}</dd></div><div><dt>Company</dt><dd>{viewing.company || '-'}</dd></div><div><dt>Interest</dt><dd>{viewing.interest || '-'}</dd></div><div><dt>Status</dt><dd>{viewing.status}</dd></div><div><dt>Notes</dt><dd>{viewing.notes || '-'}</dd></div></dl></article></div>}
    </main></>
  );
}
