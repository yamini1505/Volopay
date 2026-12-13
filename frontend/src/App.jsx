import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import AddCustomer from './pages/AddCustomer';
import FollowUps from './pages/FollowUps';
import NotFound from './pages/NotFound';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={()=>setMenuOpen(false)} />
      <div className="main-shell">
        <Routes>
          <Route path="/" element={<Dashboard onMenu={()=>setMenuOpen(true)} />} />
          <Route path="/customers" element={<Customers onMenu={()=>setMenuOpen(true)} />} />
          <Route path="/customers/new" element={<AddCustomer onMenu={()=>setMenuOpen(true)} />} />
          <Route path="/follow-ups" element={<FollowUps onMenu={()=>setMenuOpen(true)} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}
