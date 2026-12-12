import React from 'react';
import {
  FaBoxOpen,
  FaBrain,
  FaChartPie,
  FaComments,
  FaHome,
  FaLayerGroup,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUsers,
} from 'react-icons/fa';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: FaTachometerAlt },
  { to: '/admin/products', label: 'Products', icon: FaBoxOpen },
  { to: '/admin/categories', label: 'Categories', icon: FaLayerGroup },
  { to: '/admin/users', label: 'Customers', icon: FaUsers },
  { to: '/admin/reviews', label: 'Reviews', icon: FaComments },
  { to: '/admin/sentiment-analytics', label: 'Sentiment Analytics', icon: FaChartPie },
  { to: '/admin/recommendation-analytics', label: 'Recommendations AI', icon: FaBrain },
];

export function AdminLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        <aside className="col-lg-3 col-xl-2 admin-sidebar p-3 d-flex flex-column">
          <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-secondary">
            <Link to="/admin/dashboard" className="text-white text-decoration-none fw-bold fs-5">
              SmartShop <span className="text-accent">Admin</span>
            </Link>
          </div>

          <nav className="nav flex-column gap-1 flex-grow-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-3 mt-4 border-top border-secondary d-flex flex-column gap-2">
            <div className="small text-white-50">
              Signed in as <strong className="text-white">{user?.firstName || 'Admin'}</strong>
            </div>
            <Link to="/" className="btn btn-outline-light btn-sm d-flex align-items-center justify-content-center gap-2">
              <FaHome /> Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-danger btn-sm d-flex align-items-center justify-content-center gap-2"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </aside>

        <main className="col-lg-9 col-xl-10 p-3 p-md-4 bg-light min-vh-100">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-3 border-bottom">
            <div>
              <h1 className="h3 fw-bold mb-1">{title}</h1>
              {subtitle && <p className="text-muted mb-0 small">{subtitle}</p>}
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
