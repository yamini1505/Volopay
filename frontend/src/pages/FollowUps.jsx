import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import FollowUpCard from '../components/FollowUpCard';
import CustomerModal from '../components/CustomerModal';
import EmptyState from '../components/EmptyState';
import { customerApi, apiError } from '../services/api';

export default function FollowUps({ onMenu }) {
  const [data, setData] = useState({ today: [], overdue: [], upcoming: [], completed: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  async function load() {
    setLoading(true); setError('');
    try { const res=await customerApi.followUps(); setData(res.data); } catch(e){setError(apiError(e));} finally{setLoading(false);}
  }
  useEffect(()=>{load()},[]);
  async function save(form) { try { await customerApi.update(editing._id, form); await load(); } catch(e){alert(apiError(e));throw e;} }
  const sections=[
    ['Today', data.today],
    ['Overdue', data.overdue],
    ['Upcoming', data.upcoming],
    ['Completed / Converted', data.completed]
  ];
  return (
    <><Navbar title="Follow-ups" onMenu={onMenu} /><main className="content"><div className="page-heading"><div><p className="eyebrow">Schedule</p><h2>Follow-ups</h2></div></div>{error&&<div className="alert error">{error}</div>}
    {loading?<div className="loading">Loading follow-ups...</div>:<div className="followup-columns">{sections.map(([title,list])=><section className="panel followup-section" key={title}><div className="panel-header"><h3>{title}</h3><span className="count-pill">{list.length}</span></div>{list.length?<div className="followup-list">{list.map(c=><FollowUpCard key={c._id} customer={c} onEdit={(c)=>{setEditing(c);setOpen(true)}} />)}</div>:<EmptyState title={`No ${title.toLowerCase()} follow-ups`} text="Nothing requires attention in this section." />}</section>)}</div>}
    <CustomerModal open={open} customer={editing} onClose={()=>{setOpen(false);setEditing(null)}} onSave={save} /></main></>
  );
}
