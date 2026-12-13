import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, BadgeCheck, CalendarClock, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import CustomerTable from '../components/CustomerTable';
import FollowUpCard from '../components/FollowUpCard';
import EmptyState from '../components/EmptyState';
import CustomerModal from '../components/CustomerModal';
import { customerApi, apiError } from '../services/api';

export default function Dashboard({ onMenu }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalCustomers: 0, newCustomers: 0, convertedCustomers: 0, pendingFollowUps: 0 });
  const [customers, setCustomers] = useState([]);
  const [followUps, setFollowUps] = useState({ today: [], overdue: [], upcoming: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editCustomer, setEditCustomer] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try {
      const [statsRes, customersRes, followUpsRes] = await Promise.all([
        customerApi.stats(), customerApi.list({ limit: 5, sort: '-createdAt' }), customerApi.followUps()
      ]);
      setStats(statsRes.data); setCustomers(customersRes.data.customers); setFollowUps(followUpsRes.data);
    } catch (err) { setError(apiError(err)); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function saveCustomer(form) {
    try {
      if (editCustomer) await customerApi.update(editCustomer._id, form); else await customerApi.create(form);
      await load();
    } catch (err) { alert(apiError(err)); throw err; }
  }
  const upcoming = [...followUps.overdue, ...followUps.today, ...followUps.upcoming].slice(0, 5);
  return (
    <><Navbar title="Dashboard" onMenu={onMenu} /><main className="content">
      <div className="page-heading"><div><p className="eyebrow">Overview</p><h2>Good morning</h2></div><div className="heading-actions"><button className="icon-button" onClick={load} aria-label="Refresh"><RefreshCw size={18} /></button><button className="button primary" onClick={() => navigate('/customers/new')}><UserPlus size={17} />Quick add</button></div></div>
      {error && <div className="alert error">{error}</div>}
      {loading ? <div className="loading">Loading dashboard...</div> : <>
        <section className="stats-grid">
          <StatCard icon={Users} label="Total customers" value={stats.totalCustomers} tone="purple" />
          <StatCard icon={UserPlus} label="New customers" value={stats.newCustomers} tone="blue" />
          <StatCard icon={BadgeCheck} label="Converted" value={stats.convertedCustomers} tone="green" />
          <StatCard icon={CalendarClock} label="Pending follow-ups" value={stats.pendingFollowUps} tone="orange" />
        </section>
        <section className="dashboard-grid">
          <article className="panel recent-panel"><div className="panel-header"><div><p className="eyebrow">Latest activity</p><h3>Recent customers</h3></div><button className="text-button" onClick={() => navigate('/customers')}>View all</button></div>{customers.length ? <CustomerTable customers={customers} onView={(c)=>navigate('/customers', { state: { viewId: c._id } })} onEdit={(c)=>{setEditCustomer(c);setModalOpen(true)}} onDelete={(c)=>navigate('/customers', { state: { deleteId: c._id } })}/> : <EmptyState />}</article>
          <article className="panel status-panel"><div className="panel-header"><div><p className="eyebrow">Pipeline</p><h3>Status overview</h3></div></div><div className="status-bars">{[['New','new'],['Contacted','contacted'],['Converted','converted'],['Lost','lost']].map(([label,key])=>{const count=stats.statusCounts?.[label]||0;return <div className="status-row" key={label}><div><span>{label}</span><strong>{count}</strong></div><div className="progress"><i className={key} style={{width:`${stats.totalCustomers?count/stats.totalCustomers*100:0}%`}} /></div></div>})}</div></article>
        </section>
        <section className="panel followups-panel"><div className="panel-header"><div><p className="eyebrow">Stay on track</p><h3>Upcoming follow-ups</h3></div><button className="text-button" onClick={()=>navigate('/follow-ups')}>View schedule</button></div>{upcoming.length ? <div className="followup-list">{upcoming.map(c=><FollowUpCard key={c._id} customer={c} onEdit={(c)=>{setEditCustomer(c);setModalOpen(true)}} />)}</div>:<EmptyState title="No follow-ups scheduled" text="Add a follow-up date to your customers." />}</section>
      </>}
      <CustomerModal open={modalOpen} customer={editCustomer} onClose={()=>{setModalOpen(false);setEditCustomer(null)}} onSave={saveCustomer} />
    </main></>
  );
}
