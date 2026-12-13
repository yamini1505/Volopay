import { Inbox } from 'lucide-react';
export default function EmptyState({ title = 'No records found', text = 'Try changing your filters or add a new record.' }) {
  return <div className="empty-state"><Inbox size={28} /><h3>{title}</h3><p>{text}</p></div>;
}
