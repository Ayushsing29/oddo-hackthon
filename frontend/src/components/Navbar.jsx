import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useState, useRef, useEffect } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    const h = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) { nav(`/cities?q=${encodeURIComponent(search.trim())}`); setSearch(''); }
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <nav className="wf-navbar">
      <NavLink to="/" className="wf-brand">
        <img src="/logo.png" alt="Traveloop" style={{ height: 36, width: 'auto', display: 'block' }} />
      </NavLink>

      <form className="wf-search-bar" onSubmit={handleSearch}>
        <input className="wf-search-input" placeholder="Search bar ..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="wf-filter-group">
          <select className="wf-filter-select"><option>Group by</option><option>Date</option><option>Region</option></select>
          <button type="button" className="wf-filter-btn">Filter</button>
          <select className="wf-filter-select"><option>Sort by...</option><option>Name</option><option>Date</option></select>
        </div>
      </form>

      <div className="wf-nav-right">
        <NavLink to="/"          className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`} end>Home</NavLink>
        <NavLink to="/trips"     className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`}>Trips</NavLink>
        <NavLink to="/cities"    className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`}>Cities</NavLink>
        <NavLink to="/community" className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`}>Community</NavLink>
        <NavLink to="/services"  className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`}>Services</NavLink>
        <NavLink to="/planner"   className={({ isActive }) => `wf-nav-link${isActive ? ' active' : ''}`}>📊 Planner</NavLink>

        <div className="wf-profile-menu" ref={menuRef}>
          <button className="wf-avatar" onClick={() => setOpen(v => !v)}>
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              : initials}
          </button>
          {open && (
            <div className="wf-profile-dropdown">
              <NavLink to="/profile" className="wf-dropdown-item" onClick={() => setOpen(false)}>👤 Profile</NavLink>
              <button className="wf-dropdown-item" onClick={() => { setOpen(false); logout(); nav('/login'); }}>🚪 Logout</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
