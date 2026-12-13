import { Menu, Search, Bell } from 'lucide-react';

export default function Navbar({ title, onMenu }) {
  return (
    <header className="topbar">
      <div className="topbar-left"><button className="icon-button menu-button" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button><h1>{title}</h1></div>
      <div className="topbar-actions">
        <div className="search-trigger"><Search size={17} /><span>Quick search</span></div>
        <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
        <div className="avatar small">SF</div>
      </div>
    </header>
  );
}
