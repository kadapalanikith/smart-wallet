import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice.js';
import { getInitials } from '../../utils/helpers.js';

const NAV_ITEMS = [
  { to: '/dashboard',    icon: 'dashboard', label: 'Overview' },
  { to: '/transactions', icon: 'list_alt', label: 'Transactions' },
  { to: '/budget',       icon: 'account_balance_wallet', label: 'Budget' },
  { to: '/insights',     icon: 'psychology', label: 'AI Insights' },
  { to: '/reports',      icon: 'monitoring', label: 'Performance' }
];

const SETTINGS_ITEMS = [
  { to: '/profile', icon: 'settings', label: 'Settings' }
];

const Sidebar = ({ open, onClose }) => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${open ? ' visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon" aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
            <span className="material-symbols-outlined text-primary text-3xl">bubble_chart</span>
          </div>
          <div className="logo-text">Smart <span>Wallet</span></div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <span className="material-symbols-outlined nav-icon" aria-hidden="true" style={{ fontSize: '20px' }}>
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}

          <div className="nav-section-label" style={{ marginTop: 16 }}>Account</div>
          {SETTINGS_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <span className="material-symbols-outlined nav-icon" aria-hidden="true" style={{ fontSize: '20px' }}>
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}

          <button
            className="nav-item"
            onClick={handleLogout}
            style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', color: 'var(--red-light)' }}
          >
            <span className="material-symbols-outlined nav-icon" aria-hidden="true" style={{ fontSize: '20px' }}>
              logout
            </span>
            Sign Out
          </button>
        </nav>


        {/* User card */}
        <div className="sidebar-footer">
          <div className="user-card" onClick={() => navigate('/profile')}>
            <div className="user-avatar" aria-hidden="true">
              {getInitials(user?.name || 'U')}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-email">{user?.email || ''}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
