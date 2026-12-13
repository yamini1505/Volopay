import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarClock, UserPlus } from 'lucide-react';

export default function Sidebar({ open, onClose }) {
  const links = [
    ['/', 'Dashboard', LayoutDashboard],
    ['/customers', 'Customers', Users],
    ['/customers/new', 'Add Customer', UserPlus],
    ['/follow-ups', 'Follow-ups', CalendarClock]
  ];
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">S</div><span>SmartFollow</span></div>
        <nav className="nav-list">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={onClose}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><div className="avatar">SF</div><div><strong>Workspace</strong><small>Active account</small></div></div>
      </aside>
    </>
  );
}
