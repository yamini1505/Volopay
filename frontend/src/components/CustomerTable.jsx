import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from './FollowUpCard';

export default function CustomerTable({ customers, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Customer name</th><th>Email</th><th>Phone</th><th>Company</th><th>Interest</th><th>Status</th><th>Next follow-up</th><th>Actions</th></tr></thead>
        <tbody>{customers.map((customer) => (
          <tr key={customer._id}>
            <td><div className="customer-cell"><div className="customer-avatar">{customer.name.charAt(0).toUpperCase()}</div><strong>{customer.name}</strong></div></td>
            <td>{customer.email}</td><td>{customer.phone || '-'}</td><td>{customer.company || '-'}</td><td>{customer.interest || '-'}</td>
            <td><StatusBadge status={customer.status} /></td><td>{formatDate(customer.nextFollowUp)}</td>
            <td><div className="row-actions"><button className="icon-button" onClick={() => onView(customer)} title="View"><Eye size={16} /></button><button className="icon-button" onClick={() => onEdit(customer)} title="Edit"><Pencil size={16} /></button><button className="icon-button danger" onClick={() => onDelete(customer)} title="Delete"><Trash2 size={16} /></button></div></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
