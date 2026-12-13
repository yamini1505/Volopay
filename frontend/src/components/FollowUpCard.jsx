import { CalendarClock, Phone, Pencil } from 'lucide-react';
import StatusBadge from './StatusBadge';

export function formatDate(value) {
  if (!value) return 'Not scheduled';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(value));
}

export default function FollowUpCard({ customer, onEdit }) {
  return (
    <article className="followup-card">
      <div className="followup-main"><div className="customer-avatar">{customer.name.charAt(0).toUpperCase()}</div><div><h3>{customer.name}</h3><p>{customer.company || 'Independent'}</p></div></div>
      <StatusBadge status={customer.status} />
      <div className="followup-meta"><span><CalendarClock size={16} />{formatDate(customer.nextFollowUp)}</span><span><Phone size={15} />{customer.phone || 'No phone'}</span></div>
      <button className="icon-button" onClick={() => onEdit(customer)} aria-label={`Edit ${customer.name}`}><Pencil size={16} /></button>
    </article>
  );
}
